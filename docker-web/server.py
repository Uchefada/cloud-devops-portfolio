import json, os, sqlite3, random
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

DB_PATH = "/data/orders.db"
os.makedirs("/data", exist_ok=True)

def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY,
                client_name TEXT,
                client_email TEXT,
                items TEXT,
                total TEXT,
                status TEXT,
                created_at TEXT
            )
        """)

class StoreHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory="/app/public", **kwargs)

    def _send_json(self, code, payload):
        body = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/orders":
            with sqlite3.connect(DB_PATH) as conn:
                conn.row_factory = sqlite3.Row
                rows = conn.execute("SELECT * FROM orders ORDER BY created_at DESC").fetchall()
                self._send_json(200, [dict(r) for r in rows])
        elif self.path == "/api/health":
            self._send_json(200, {"status": "healthy", "db": DB_PATH})
        else:
            super().do_GET()

    def do_POST(self):
        if self.path == "/api/checkout":
            length = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(length).decode("utf-8"))
            order_id = f"ORD-{random.randint(100000, 999999)}"
            created_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
            items_str = ", ".join(f"{i['title']} (x{i['qty']})" for i in data.get("items", []))

            with sqlite3.connect(DB_PATH) as conn:
                conn.execute(
                    "INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (
                        order_id,
                        data.get("client_name") or "Valued Client",
                        data.get("client_email") or "client@example.com",
                        items_str,
                        data.get("total", "$0.00"),
                        "CONFIRMED",
                        created_at,
                    ),
                )
            self._send_json(201, {
                "order_id": order_id,
                "status": "CONFIRMED",
                "created_at": created_at,
                "items": items_str,
                "total": data.get("total", "$0.00"),
            })
        else:
            self._send_json(404, {"error": "Not found"})

if __name__ == "__main__":
    init_db()
    print("Storefront API + UI running on port 80...")
    ThreadingHTTPServer(("0.0.0.0", 80), StoreHandler).serve_forever()
