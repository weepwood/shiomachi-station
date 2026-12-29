#!/bin/zsh
set -eu
cd -- "${0:A:h}"
exec python3 - <<'PY'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Timer
import webbrowser
import os

class Station(SimpleHTTPRequestHandler):
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{".js": "text/javascript"})

with ThreadingHTTPServer(("127.0.0.1", 0), Station) as server:
    url = "http://127.0.0.1:%d/index.html" % server.server_port
    print("潮待駅 · 17:12\n" + url + "\n在此窗口按 Ctrl+C 停止播放服务。", flush=True)
    if os.environ.get("SHIOMACHI_NO_OPEN") != "1":
        Timer(0.35, webbrowser.open, args=(url,)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
PY
