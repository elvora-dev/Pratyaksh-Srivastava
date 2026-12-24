"""Serve production files under the same URL prefix and 404 rules as Pages."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory


class PagesHandler(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        body = Path("dist/404.html").read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def log_message(self, *args):
        pass


with TemporaryDirectory() as directory:
    (Path(directory) / "Pratyaksh-Srivastava").symlink_to(Path("dist").resolve())
    handler = partial(PagesHandler, directory=directory)
    ThreadingHTTPServer(("127.0.0.1", 4175), handler).serve_forever()
