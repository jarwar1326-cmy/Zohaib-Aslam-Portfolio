"""
Local portfolio preview & one-time setup server (Python 3.6+ compatible).
Serves static portfolio pages and handles POST /api/apply-setup to:
  1. Save uploaded profile & project images into assets/
  2. Write updated data/profile.json and data/projects.json
  3. Sync fallback data in js/ajax.js and static HTML metadata
  4. Delete setup.html automatically once applied
"""

import base64
import html
import http.server
import json
import os
import re
import socketserver

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
PORT = 4173


def save_data_url(data_url, filename, assets_dir):
    """Decode a base64 data URL and save it inside assets/."""
    if not data_url or ',' not in data_url:
        return None
    _, b64_data = data_url.split(',', 1)
    safe_name = re.sub(r'[^a-zA-Z0-9._-]', '_', os.path.basename(filename))
    if not safe_name:
        safe_name = 'uploaded-image.png'
    target_path = os.path.join(assets_dir, safe_name)
    with open(target_path, 'wb') as f:
        f.write(base64.b64decode(b64_data))
    return 'assets/' + safe_name


def update_ajax_fallback(profile, projects):
    """Keep FILE_PROTOCOL_FALLBACK inside js/ajax.js synced with updated JSON."""
    ajax_path = os.path.join(ROOT_DIR, 'js', 'ajax.js')
    if not os.path.exists(ajax_path):
        return
    with open(ajax_path, 'r', encoding='utf-8') as f:
        content = f.read()

    fallback_obj = {
        'data/profile.json': profile,
        'data/projects.json': projects
    }
    fallback_json = json.dumps(fallback_obj, indent=2, ensure_ascii=False)
    indented = '\n'.join('  ' + line if idx > 0 else line for idx, line in enumerate(fallback_json.splitlines()))
    pattern = re.compile(
        r'const FILE_PROTOCOL_FALLBACK = \{.*?\n  \};',
        re.DOTALL
    )
    if pattern.search(content):
        new_content = pattern.sub(lambda _m: 'const FILE_PROTOCOL_FALLBACK = ' + indented + ';', content, count=1)
        with open(ajax_path, 'w', encoding='utf-8') as f:
            f.write(new_content)


def update_static_html_titles(profile):
    """Bake updated name & description into <title> and <meta> tags across static HTML files."""
    name = html.escape(profile.get('name') or 'Portfolio')
    tagline = html.escape(profile.get('tagline') or '')

    pages = {
        'index.html': ('{name} | Portfolio'.format(name=name), tagline),
        'projects.html': ('Projects — {name} Portfolio'.format(name=name), tagline),
        'about.html': ('About — {name} Portfolio'.format(name=name), tagline),
        'contact.html': ('Contact — {name} Portfolio'.format(name=name), tagline)
    }

    for fname, (title_text, desc_text) in pages.items():
        fpath = os.path.join(ROOT_DIR, fname)
        if not os.path.exists(fpath):
            continue
        with open(fpath, 'r', encoding='utf-8') as f:
            src = f.read()

        src = re.sub(r'<title>.*?</title>', '<title>{t}</title>'.format(t=title_text), src, count=1, flags=re.DOTALL)
        if desc_text:
            src = re.sub(
                r'<meta name="description" content="[^"]*"',
                '<meta name="description" content="{d}"'.format(d=desc_text),
                src,
                count=1
            )
        with open(fpath, 'w', encoding='utf-8') as f:
            f.write(src)


class PortfolioSetupHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()

    def send_json(self, code, payload):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split('?')[0] == '/api/health':
            self.send_json(200, {'ok': True})
            return
        super().do_GET()

    def do_POST(self):
        if self.path.split('?')[0] != '/api/apply-setup':
            self.send_json(404, {'ok': False, 'error': 'Not found'})
            return

        try:
            length = int(self.headers.get('Content-Length', '0'))
            raw = self.rfile.read(length)
            payload = json.loads(raw.decode('utf-8'))

            profile = payload.get('profile') or {}
            projects = payload.get('projects') or []
            profile_upload = payload.get('profilePhotoUpload')

            assets_dir = os.path.join(ROOT_DIR, 'assets')
            data_dir = os.path.join(ROOT_DIR, 'data')
            if not os.path.isdir(assets_dir):
                os.makedirs(assets_dir)
            if not os.path.isdir(data_dir):
                os.makedirs(data_dir)

            if profile_upload and profile_upload.get('dataUrl'):
                saved_photo = save_data_url(
                    profile_upload['dataUrl'],
                    profile_upload.get('filename', 'profile.png'),
                    assets_dir
                )
                if saved_photo:
                    profile['photo'] = saved_photo

            clean_projects = []
            for idx, proj in enumerate(projects):
                item = dict(proj)
                upload = item.pop('_uploadedImage', None)
                item.pop('_previewDataUrl', None)
                if upload and upload.get('dataUrl'):
                    saved_img = save_data_url(
                        upload['dataUrl'],
                        upload.get('filename', 'project-{0}.png'.format(idx + 1)),
                        assets_dir
                    )
                    if saved_img:
                        item['image'] = saved_img
                clean_projects.append(item)

            with open(os.path.join(data_dir, 'profile.json'), 'w', encoding='utf-8') as f:
                json.dump(profile, f, indent=2, ensure_ascii=False)

            with open(os.path.join(data_dir, 'projects.json'), 'w', encoding='utf-8') as f:
                json.dump(clean_projects, f, indent=2, ensure_ascii=False)

            update_ajax_fallback(profile, clean_projects)
            update_static_html_titles(profile)

            setup_file = os.path.join(ROOT_DIR, 'setup.html')
            deleted = False
            if os.path.exists(setup_file):
                os.remove(setup_file)
                deleted = True

            self.send_json(200, {'ok': True, 'deleted': deleted, 'redirect': 'index.html'})
        except Exception as exc:
            self.send_json(500, {'ok': False, 'error': str(exc)})


if __name__ == '__main__':
    os.chdir(ROOT_DIR)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(('127.0.0.1', PORT), PortfolioSetupHandler)
    print('Portfolio setup server listening at http://localhost:{0}/setup.html'.format(PORT), flush=True)
    httpd.serve_forever()
