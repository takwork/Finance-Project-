"""Preview public site files locally without loading Google Analytics."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import io
import re

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_DIRS = {'assets', 'learn', 'mortgage-calculator', 'trump-accounts', 'custodial-accounts'}
EXTENSIONS = {'.html', '.css', '.js', '.ttf', '.png', '.svg', '.xml', '.txt'}


class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if path.is_dir():
            path = (path / 'index.html').resolve()
        if not path.is_relative_to(ROOT) or not path.is_file() or path.suffix not in EXTENSIONS:
            return self.send_error(404)
        parts = path.relative_to(ROOT).parts
        if len(parts) > 1 and parts[0] not in PUBLIC_DIRS:
            return self.send_error(404)
        if path.suffix != '.html' or not self.path.split('?')[0].endswith(('/', '.html')):
            return super().send_head()

        data = re.sub(rb'<script async src="https://www\.googletagmanager\.com/.*?</script>',
                      b'', path.read_bytes(), flags=re.S)
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        return io.BytesIO(data)


if __name__ == '__main__':
    handler = partial(Preview, directory=str(ROOT))
    with ThreadingHTTPServer(('127.0.0.1', 8765), handler) as server:
        print('High School Finance preview at http://127.0.0.1:8765/')
        server.serve_forever()
