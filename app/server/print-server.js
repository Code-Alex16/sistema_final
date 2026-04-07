const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
app.use(express.json());

const PORT = 3001;
const PRINTER_NAME = 'EPSON TM-T20II Receipt';
const PS_SCRIPT = path.join(__dirname, 'raw-print.ps1');

console.log('=== Servicio de Impresion Epson TM-T20II ===');
console.log(`Puerto : ${PORT}`);
console.log(`Impresora: ${PRINTER_NAME}\n`);

// ── Helpers ESC/POS ──────────────────────────────────────────
const ESC = 0x1B;
const GS = 0x1D;

function buildTicket(codigo, fecha, hora, encabezadoExt) {
  const DASHES = '--------------------------------\n';
  const horaVisual = (hora || '').replace(/a\.?\s*m\.?/i, 'AM').replace(/p\.?\s*m\.?/i, 'PM');

  let headerSeguro = (encabezadoExt || 'MINISTERIO DE SALUD PUBLICA')
    .toUpperCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .substring(0, 32);

  return Buffer.concat([
    // ── Inicializar y Centrar ───────────────────────────────────
    Buffer.from([ESC, 0x40]),
    Buffer.from([ESC, 0x61, 0x01]),

    // ── Encabezado (Forzado Font A Explícito + Negrita) ─────────
    Buffer.from([ESC, 0x4D, 0x00]),               // Forzar Font A
    Buffer.from([ESC, 0x45, 0x01]),               // Bold ON
    Buffer.from(headerSeguro + '\n', 'utf8'),
    Buffer.from([ESC, 0x45, 0x00]),               // Bold OFF

    // ── Separador ───────────────────────────────────────────────
    Buffer.from(DASHES, 'utf8'),

    // ── "TURNO" (Proporción Natural 1x1 pero con Negrita/Bold) ──
    Buffer.from([ESC, 0x45, 0x01]),               // Solo activar Bold
    Buffer.from('TURNO\n', 'utf8'),
    Buffer.from([ESC, 0x45, 0x00]),               // Desactivar Bold

    // ── Espacio pequeño opcional ────────────────────────────────
    Buffer.from([0x0A]),

    // ── Código (Jerarquía Máxima: Doble Ancho, Doble Alto, Bold)
    Buffer.from([ESC, 0x45, 0x01, ESC, 0x21, 0x30]), 
    Buffer.from((codigo || '') + '\n', 'utf8'),
    Buffer.from([ESC, 0x21, 0x00, ESC, 0x45, 0x00]), 

    // ── Separador ───────────────────────────────────────────────
    Buffer.from(DASHES, 'utf8'),

    // ── Fecha y hora (Sincronizada con el Kiosko) ───────────────
    Buffer.from(`${fecha || ''}   ${horaVisual}\n`, 'utf8'),

    // ── Avanzar papel (solo lo necesario) y cortar ──────────────
    Buffer.from([0x0A, 0x0A, 0x0A]),             // 3 líneas vacías antes de cortar
    Buffer.from([GS, 0x56, 0x41, 0x00])          // Corte parcial sin saltos extras
  ]);
}

// ── Enviar bytes crudos via API nativa de Windows ────────────
function enviarEscPos(buffer, callback) {
  const tmpFile = path.join(__dirname, `ticket_${Date.now()}.bin`);
  fs.writeFileSync(tmpFile, buffer);

  // Llamar al script PowerShell que usa WritePrinter (API Win32)
  const cmd = `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "${PS_SCRIPT}" -PrinterName "${PRINTER_NAME}" -FilePath "${tmpFile}"`;
  console.log('[RAW] Ejecutando:', cmd);

  exec(cmd, { timeout: 12000 }, (err, stdout, stderr) => {
    try { fs.unlinkSync(tmpFile); } catch (_) { }
    if (err) {
      console.error('[RAW] Error:', err.message);
      console.error('[RAW] Stderr:', stderr);
      callback(false, err.message + ' ' + stderr);
    } else {
      console.log('[RAW] Resultado:', stdout.trim());
      callback(true, stdout.trim());
    }
  });
}

// ── Rutas ─────────────────────────────────────────────────────
app.get('/test', (_req, res) => {
  res.json({ success: true, message: 'Servicio de impresion activo' });
});

app.post('/imprimir-turno', (req, res) => {
  console.log('\n[IMPRIMIR] Recibido:', JSON.stringify(req.body));
  const { codigo, fecha, hora, encabezado } = req.body || {};

  if (!codigo) {
    return res.status(400).json({ error: 'El codigo del turno es requerido' });
  }

  // Responder inmediatamente al navegador
  res.json({ success: true, message: 'Ticket enviado a imprimir' });

  // 1. Intentar USB nativo (ESC/POS)
  let usbOk = false;
  try {
    const escpos = require('escpos');
    escpos.USB = require('escpos-usb');
    const device = new escpos.USB();
    const printer = new escpos.Printer(device);

    device.open(err => {
      if (err) {
        console.log('[USB] No disponible:', err.message, '→ usando API de Windows...');
        const buf = buildTicket(codigo, fecha, hora, encabezado);
        enviarEscPos(buf, (ok, msg) => console.log(ok ? '[SUCCESS]' : '[ERROR]', msg));
        return;
      }
      console.log('[USB] Conectado. Imprimiendo...');

      const horaVisual = (hora || '').replace(/a\.?\s*m\.?/i, 'AM').replace(/p\.?\s*m\.?/i, 'PM');

      let headerSeguroUSB = (encabezado || 'MINISTERIO DE SALUD PUBLICA')
        .toUpperCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .substring(0, 32);

      printer
        .align('ct')
        // Encabezado explícito en Font A y Negrita
        .font('a').style('B').text(headerSeguroUSB).style('NORMAL')
        .text('--------------------------------')
        // "TURNO" Recupera proporciones cuadradas nativas reforzada con Negrita (B)
        .style('B').text('TURNO').style('NORMAL')
        .feed(1)
        // Código domina: crece a lo ancho y a lo alto (2x2) y en Negrita
        .size(2, 2).style('B').text(codigo).size(1, 1).style('NORMAL')
        // Separador y hora purificada
        .text('--------------------------------')
        .text(`${fecha || ''}   ${horaVisual}`)
        // Alimentación estricta y corte sin arrastre extra
        .feed(3).cut(true).close();
      console.log('[SUCCESS] Impreso por USB nativo.');
    });
  } catch (e) {
    console.log('[USB] Modulo no disponible:', e.message, '→ usando API de Windows...');
    const buf = buildTicket(codigo, fecha, hora, encabezado);
    enviarEscPos(buf, (ok, msg) => console.log(ok ? '[SUCCESS]' : '[ERROR]', msg));
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✓ Activo en http://127.0.0.1:${PORT}`);
  console.log('✓ Test:     GET  http://127.0.0.1:3001/test');
  console.log('✓ Imprimir: POST http://127.0.0.1:3001/imprimir-turno\n');
});
