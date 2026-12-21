import './style.css';
import './cartes.css';
import QRCode from 'qrcode';
import monogram from './monogram.svg?raw';

document.querySelectorAll('[data-monogram]').forEach((el) => (el.innerHTML = monogram));

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
$('url').value = params.get('url') || location.origin + '/';

const OPTIONS = {
  errorCorrectionLevel: 'M',
  margin: 1,
  color: { dark: '#3d3346', light: '#ffffff' },
};

async function majQR() {
  $('qr').innerHTML = await QRCode.toString($('url').value.trim(), { ...OPTIONS, type: 'svg' });
}

function majFormat() {
  const a6 = $('format').value === 'A6';
  $('carte').style.setProperty('--k', a6 ? String(Math.SQRT1_2) : '1');
  $('style-page').textContent = `@page { size: ${a6 ? '105mm 148mm' : '148mm 210mm'}; margin: 0; }`;
}

$('url').addEventListener('input', majQR);
$('format').addEventListener('change', majFormat);
$('imprimer').addEventListener('click', () => window.print());
$('qr-png').addEventListener('click', async () => {
  const lien = document.createElement('a');
  lien.href = await QRCode.toDataURL($('url').value.trim(), { ...OPTIONS, width: 1200 });
  lien.download = 'qr-code-mariage.png';
  lien.click();
});

majQR();
majFormat();
