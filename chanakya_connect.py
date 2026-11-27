"""Root launcher for ChanakyaConnect.

Allows running directly from the project root in VS Code or terminal:
    python chanakya_connect.py
"""

from __future__ import annotations

import os
import runpy
import sys

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
PYTHON_APP_DIR = os.path.join(ROOT_DIR, "python_app")

if PYTHON_APP_DIR not in sys.path:
    sys.path.insert(0, PYTHON_APP_DIR)

if __name__ == "__main__":
    runpy.run_path(os.path.join(PYTHON_APP_DIR, "app.py"), run_name="__main__")
