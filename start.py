#!/usr/bin/env python3
"""Собирает images/list.js из файлов в папке images и запускает карту в браузере.

    python3 start.py          обновить список и открыть http://localhost:8000
    python3 start.py --list   только обновить список (например, перед пушем на GitHub)

Подписей у картинок нет: в списке только имена файлов.
Новые файлы добавляются, удалённые убираются.
"""
import http.server
import socketserver
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
IMAGES = ROOT / "images"
LIST = IMAGES / "list.js"
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg"}
PORT = 8000

HEADER = """// Общие картинки. Этот файл собирает start.py из содержимого папки images.
window.SHARED_IMAGES = [
"""


def js_string(text):
    return "'" + text.replace("\\", "\\\\").replace("'", "\\'") + "'"


def update_list():
    IMAGES.mkdir(exist_ok=True)
    files = sorted(
        (p.name for p in IMAGES.iterdir() if p.suffix.lower() in EXTENSIONS),
        key=str.lower,
    )
    lines = [f"  {js_string(file)},\n" for file in files]
    LIST.write_text(HEADER + "".join(lines) + "];\n", encoding="utf-8")
    print(f"Картинок в списке: {len(files)}")


def serve():
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT), **kwargs)

        def end_headers(self):
            # без кэша: браузер не показывает старую версию страницы и старый список картинок
            self.send_header("Cache-Control", "no-store")
            super().end_headers()

        def log_message(self, *args):
            pass

    server = None
    for port in range(PORT, PORT + 20):
        try:
            # адрес именно 127.0.0.1: без него сервер слушает [::], и браузер такой адрес не открывает
            server = socketserver.TCPServer(("127.0.0.1", port), Handler)
            break
        except OSError:
            print(f"Порт {port} занят (скорее всего, там остался старый сервер), пробую следующий")
    if server is None:
        sys.exit("Не нашла свободный порт. Закройте старые терминалы с сервером и запустите снова.")

    with server:
        url = f"http://localhost:{port}/"
        print(f"Открываю {url}  (остановить: Ctrl+C)")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nГотово")


if __name__ == "__main__":
    update_list()
    if "--list" not in sys.argv:
        serve()
