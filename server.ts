import { spawn, type ChildProcess } from 'child_process';
import express from 'express';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const PYTHON_PORT = Number(process.env.PYTHON_ENGINE_PORT || 5050);

let pythonProc: ChildProcess | null = null;

function startPythonEngine(): void {
  const scriptPath = path.resolve(process.cwd(), 'python_app/bridge_server.py');
  pythonProc = spawn('python3', [scriptPath], {
    env: {
      ...process.env,
      PYTHON_ENGINE_PORT: String(PYTHON_PORT),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  pythonProc.stdout?.on('data', (chunk) => {
    process.stdout.write(`[python] ${chunk}`);
  });
  pythonProc.stderr?.on('data', (chunk) => {
    process.stderr.write(`[python] ${chunk}`);
  });
  pythonProc.on('exit', (code) => {
    console.error(`[python] engine exited with code ${code}`);
    pythonProc = null;
  });
}

async function waitForPythonReady(timeoutMs = 8000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const ok = await new Promise<boolean>((resolve) => {
        const req = http.get(`http://127.0.0.1:${PYTHON_PORT}/api/health`, (res) => {
          res.resume();
          resolve(res.statusCode === 200);
        });
        req.on('error', () => resolve(false));
        req.setTimeout(500, () => {
          req.destroy();
          resolve(false);
        });
      });
      if (ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Python engine failed to start within timeout');
}

function proxyToPython(req: express.Request, res: express.Response): void {
  const targetReq = http.request(
    {
      hostname: '127.0.0.1',
      port: PYTHON_PORT,
      path: req.originalUrl,
      method: req.method,
      headers: {
        ...req.headers,
        host: `127.0.0.1:${PYTHON_PORT}`,
      },
    },
    (targetRes) => {
      res.status(targetRes.statusCode || 500);
      for (const [key, val] of Object.entries(targetRes.headers)) {
        if (val !== undefined && key.toLowerCase() !== 'transfer-encoding') {
          res.setHeader(key, val);
        }
      }
      targetRes.pipe(res);
    }
  );

  targetReq.on('error', (err) => {
    if (!res.headersSent) {
      res.status(502).json({ error: `Python backend unavailable: ${err.message}` });
    }
  });

  req.pipe(targetReq);
}

async function startServer(): Promise<void> {
  startPythonEngine();
  await waitForPythonReady();

  const app = express();

  app.use('/api', (req, res) => {
    proxyToPython(req, res);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`ChanakyaConnect web server listening on http://localhost:${PORT}`);
  });

  const shutdown = () => {
    server.close();
    if (pythonProc) {
      pythonProc.kill('SIGTERM');
    }
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error(err);
  if (pythonProc) pythonProc.kill('SIGTERM');
  process.exit(1);
});
