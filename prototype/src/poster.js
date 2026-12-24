import qrcode from 'qrcode-generator';
// The QR points at the hunt page beside this one, wherever the folder is hosted.
const url = new URL('./', location.href).href;
const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
document.getElementById('qr').innerHTML = qr.createSvgTag({ scalable: true, margin: 4 });
document.getElementById('note').textContent = location.protocol === 'https:'
  ? `QR code opens ${url}` : 'This QR code will not work on phones yet. Put the folder online, then open this page from there.';
