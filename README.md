# ChanakyaConnect — Chanakya University Student Network

A professional networking platform for Chanakya University students built with **Python**, **Flask**, **SQLite**, and **HTML / CSS / JavaScript**, backed by custom in-memory data structures and algorithms.

## How to Run in VS Code (3 Easy Ways)

1. **Press `F5`** (Run and Debug -> **Run ChanakyaConnect**) — launches the server and opens your browser automatically.
2. **Click the ▶ Run button** on `chanakya_connect.py` (at the project root) or `python_app/app.py`.
3. **Or run in the VS Code Terminal**:
   ```bash
   python chanakya_connect.py
   ```
   Then open **http://127.0.0.1:5000** in your browser.

> No manual package installation is required: if Flask is not installed in your Python environment, the launcher handles it automatically and starts right away.

## Sample Student Accounts
- **Username:** `aarav`, `diya`, `rohan`, or `ananya`
- **Password:** `Chanakya@123`

## Data Structures Implemented (`python_app/core/data_structures.py`)
- **Student connections:** Undirected Graph using Adjacency Lists (`AdjacencyGraph`)
- **Connection requests & notifications:** FIFO Queue (`RequestQueue`)
- **Connection degree & shortest chain:** Breadth-First Search (`bfs_degree_and_path`)
- **People you may know:** Jaccard Similarity (`jaccard_similarity`)
- **User lookup:** Open-chaining Hash Table (`UserHashTable`)
- **Name & username search:** Prefix Tree / Trie (`NameTrie`)
- **Home feed & trending posts:** Binary Max-Heap (`PostMaxHeap`)
- **Undo / back navigation:** LIFO Stack (`NavigationStack`)
- **Campus communities:** BFS Connected Components (`find_communities`)
- **Password hashing:** `hashlib.pbkdf2_hmac` with per-user salt
