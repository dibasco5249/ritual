const { toQR } = require('toqr');
const { networkInterfaces } = require('node:os');
const { writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const addresses = Object.values(networkInterfaces()).flat().filter(x => x.family === 'IPv4' && !x.internal);
const address = process.env.RITUAL_LAN_IP || addresses[0]?.address;
if (!address) { console.log('No local network found. Connect to Wi-Fi and reopen RITUAL.'); process.exit(0); }
const url = `exp://${address}:8081`;
const cells = toQR(url), size = Math.sqrt(cells.length);
let squares = '';
for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (cells[y * size + x]) squares += `<rect x="${x+4}" y="${y+4}" width="1" height="1"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size+8} ${size+8}" width="300" height="300" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><g fill="black">${squares}</g></svg>`;
writeFileSync(resolve(__dirname, '../Open on iPhone.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Open RITUAL on iPhone</title><style>body{background:#f6f3ec;color:#282821;font:17px/1.6 system-ui;max-width:580px;margin:60px auto;padding:24px}h1{font:48px Georgia}a{color:#713c4c}section{padding:20px;background:#fffdf8;border-radius:20px;text-align:center}li{margin:12px 0}</style><p>RITUAL / YOUR PERSONAL SCENT STYLIST</p><h1>Your wardrobe.<br>In your pocket.</h1><ol><li>Open <strong>Open RITUAL.cmd</strong> in this folder and keep it running.</li><li>Install Expo Go on your iPhone and connect it to the same Wi-Fi as this computer.</li><li>Scan this code with your iPhone camera and open it in Expo Go.</li></ol><section>${svg}<p><a href="${url}">${url}</a></p></section><p>On this computer: <a href="http://127.0.0.1:8081">Open the app preview</a>.</p><p>This QR code uses the computer’s current local address. After changing networks, reopen the launcher and refresh this page. Some school or public networks block device-to-device connections. If so, use a home network or personal hotspot.</p><p>This is a development app. A signed standalone iPhone installation requires an Apple/Expo build. Browser and phone wardrobes are separate; use Export and Restore in My DNA to transfer yours.</p></html>`);
console.log(`iPhone launch page ready: ${url}`);
