import hs from 'http-server';
export function serve(port = 4180) { const s = hs.createServer({ root: 'public', cache: -1 }); return new Promise(r => s.listen(port, '127.0.0.1', () => r({ close: () => s.close(), base: `http://127.0.0.1:${port}` }))); }
export const chromePath = async () => { const { chromium } = await import('playwright'); return chromium.executablePath(); };
