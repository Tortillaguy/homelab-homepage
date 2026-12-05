# Fake data for the demo build: the tray widgets and the ComfyUI site monitor.
import json
from http.server import BaseHTTPRequestHandler, HTTPServer

DATA = {
    "/latest.json": {"weight": "172.4", "change7d": "−0.8 lb", "date": "Today 07:12"},
    "/": {"route": "VPN", "ip": "203.0.113.42", "location": "Seattle, US"},
    "/system_stats": {"ok": True},
}

class H(BaseHTTPRequestHandler):
    def do_GET(self):
        body = json.dumps(DATA.get(self.path.split("?")[0], {})).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(body)
    def log_message(self, *a):
        pass

HTTPServer(("0.0.0.0", 8080), H).serve_forever()
