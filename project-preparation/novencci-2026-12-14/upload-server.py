"""Owner-preview server with chunked archive upload to private workspace storage."""
import hashlib
import json
import re
import secrets
import threading
import zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parent
INBOX = Path('/workspace/shared/downloads/novencci')
MAX_FILE = 1024 * 1024 * 1024
CHUNK = 4 * 1024 * 1024
ORIGINS = {
    'http://127.0.0.1:3000', 'http://localhost:3000',
    'https://43e26881b5e08191ba9d9a7356adc52a--3000--preview.chatgpt.site',
}
uploads = {}
lock = threading.Lock()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def list_directory(self, path):
        self.send_error(404)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def reply(self, status, value):
        data = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        self.connection.settimeout(60)
        if self.headers.get('X-Novencci-Upload') != '1' or self.headers.get('Origin') not in ORIGINS:
            return self.reply(403, {'error': 'افتح صفحة الرفع الخاصة بالمشروع.'})
        try:
            route = urlsplit(self.path)
            length = int(self.headers.get('Content-Length', '-1'))
            if not 0 <= length <= CHUNK:
                return self.reply(413, {'error': 'حجم الجزء غير صحيح.'})
            data = self.rfile.read(length)
            if len(data) != length:
                return self.reply(400, {'error': 'لم يصل الجزء كاملًا.'})
            if route.path == '/upload/start':
                if length > 4096:
                    return self.reply(413, {'error': 'بيانات الملف أكبر من المتوقع.'})
                info = json.loads(data)
                name, size = info.get('name'), info.get('size')
                if not isinstance(name, str) or not name.lower().endswith('.zip') or len(name) > 250:
                    return self.reply(400, {'error': 'اختار ملف ZIP للصور.'})
                if not isinstance(size, int) or isinstance(size, bool) or not 1 <= size <= MAX_FILE:
                    return self.reply(413, {'error': 'الملف يجب ألا يتجاوز 1 جيجابايت.'})
                uid = secrets.token_hex(16)
                folder = INBOX / uid
                folder.mkdir(parents=True, mode=0o700)
                (folder / 'archive.part').touch(mode=0o600)
                with lock:
                    uploads[uid] = dict(name=name, size=size, received=0, folder=folder,
                                        digest=hashlib.sha256(), lock=threading.Lock())
                return self.reply(201, {'upload': uid, 'chunkSize': CHUNK})
            params = parse_qs(route.query)
            uid = params.get('id', [''])[0]
            if not re.fullmatch(r'[a-f0-9]{32}', uid) or uid not in uploads:
                return self.reply(404, {'error': 'جلسة الرفع انتهت؛ اختار الملف وارفعه مرة أخرى.'})
            item = uploads[uid]
            with item['lock']:
                if route.path == '/upload/chunk':
                    offset = int(params.get('offset', ['-1'])[0])
                    if offset != item['received']:
                        return self.reply(409, {'received': item['received']})
                    if not length or item['received'] + length > item['size']:
                        return self.reply(400, {'error': 'حجم الملف لا يطابق الأجزاء.'})
                    with (item['folder'] / 'archive.part').open('ab') as output:
                        output.write(data)
                    item['digest'].update(data)
                    item['received'] += length
                    return self.reply(200, {'received': item['received']})
                if route.path == '/upload/finish':
                    if item['received'] != item['size']:
                        return self.reply(409, {'error': 'الرفع لم يكتمل.'})
                    partial = item['folder'] / 'archive.part'
                    with zipfile.ZipFile(partial) as archive:
                        entries = archive.infolist()
                        media = [entry.filename for entry in entries if not entry.is_dir() and Path(entry.filename).suffix.lower() in {'.jpg','.jpeg','.png','.webp','.avif','.gif'}]
                    if not media:
                        return self.reply(400, {'error': 'الأرشيف لا يحتوي على صور مدعومة.'})
                    destination = item['folder'] / 'original.zip'
                    partial.replace(destination)
                    receipt = dict(upload=uid, originalName=item['name'], size=item['size'],
                                   sha256=item['digest'].hexdigest(), path=str(destination),
                                   imageCount=len(media), status='received-awaiting-project-processing')
                    (item['folder'] / 'receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
                    return self.reply(200, {'complete': True, 'imageCount': len(media), 'upload': uid})
                return self.reply(404, {'error': 'المسار غير متاح.'})
        except (ValueError, KeyError, TypeError, zipfile.BadZipFile):
            return self.reply(400, {'error': 'تعذّر قراءة الأرشيف؛ تأكد إنه ZIP صالح.'})
        except (OSError, TimeoutError):
            return self.reply(503, {'error': 'تعذّر إكمال الرفع؛ جرّب مرة أخرى.'})

if __name__ == '__main__':
    ThreadingHTTPServer(('0.0.0.0', 3000), Handler).serve_forever()
