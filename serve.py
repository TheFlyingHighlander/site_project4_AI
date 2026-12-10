#!/usr/bin/env python3
"""Local server for the portfolio. Run:  python serve.py
- serves the site on http://localhost:8000 (so fetch('data/data.json') works)
- regenerates data/data.js from data/data.json (fallback copy for file:// opening)
- disables caching, so every edit to data.json shows up on reload
"""
import http.server, socketserver, json, os, webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)

def sync_data_js():
    with open('data/data.json', encoding='utf-8') as f:
        data = json.load(f)
    with open('data/data.js', 'w', encoding='utf-8') as f:
        f.write('/* AUTO-GENERATED from data.json by serve.py - edit data.json, not this file */\n')
        f.write('window.PORTFOLIO_DATA = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n')

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

if __name__ == '__main__':
    sync_data_js()
    port = 8000
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('', port), Handler) as httpd:
        url = f'http://localhost:{port}/'
        print('Serving', url, '(Ctrl+C to stop)')
        webbrowser.open(url)
        httpd.serve_forever()
