import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const STAGE_HTML_NAMES = {
  tx: 'Transmisor (P<sub>t</sub>)',
  cableTx: 'Pérdida Cable TX (L<sub>cable TX</sub>)',
  amp: 'Amplificador (G<sub>amp</sub>)',
  antTx: 'Antena TX (G<sub>t</sub>)',
  fspl: 'Espacio Libre (L<sub>0</sub>)',
  obs: 'Obstáculos físicos (L<sub>obs</sub>)',
  antRx: 'Antena RX (G<sub>r</sub>)',
  cableRx: 'Pérdida Cable RX (L<sub>cable RX</sub>)',
  rssi: 'Potencia Recibida (RSSI)',
};

/**
 * Construye una plantilla HTML técnica lista para exportar a PDF con expo-print.
 */
export function buildReportHtml({ result }) {
  const { inputs, fsplDb, eirpDbm, obstacles, totalGainsDb, totalLossesDb, rssiDbm, marginDb, isViable, rxPowerFormatted, txPowerFormatted, rssiQuality, thermalNoise, stages } = result;
  const generatedAt = new Date().toLocaleString('es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const statusColor = isViable ? '#15803D' : '#DC2626';
  const statusBg = isViable ? '#DCFCE7' : '#FEE2E2';
  const statusText = isViable ? 'GO · ENLACE ESTABLE' : 'NO-GO · CORTE DE RED';

  const obstaclesTotalStr =
    obstacles.totalLossDb > 0 ? `-${obstacles.totalLossDb.toFixed(2)} dB` : '0.00 dB';

  const obstacleRows =
    obstacles.breakdown.length > 0
      ? obstacles.breakdown
          .map(
            (o) => `
          <tr>
            <td>${escapeHtml(o.name)}</td>
            <td class="num">${o.count}</td>
            <td class="num">${o.unitLossDb.toFixed(1)} dB</td>
            <td class="num loss">-${o.subtotalDb.toFixed(2)} dB</td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="4" style="text-align:center;color:#64748B;">Sin obstáculos físicos seleccionados (Línea de vista despejada).</td></tr>`;

  const stageRows = stages
    .map((st) => {
      const deltaStr =
        st.type === 'base' || st.type === 'final'
          ? '—'
          : `${st.deltaDb >= 0 ? '+' : ''}${st.deltaDb.toFixed(2)} dB`;
      const deltaClass = st.type === 'gain' ? 'gain' : st.type === 'loss' ? 'loss' : '';
      const stageHtmlName = STAGE_HTML_NAMES[st.key] || escapeHtml(st.fullName);
      return `
        <tr class="${st.type === 'final' ? 'final-row' : ''}">
          <td>${stageHtmlName}</td>
          <td class="num ${deltaClass}">${deltaStr}</td>
          <td class="num"><strong>${st.levelDbm.toFixed(2)} dBm</strong></td>
        </tr>`;
    })
    .join('');

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <style>
    @page { size: A4; margin: 10mm; }
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    body { margin: 0; padding: 10px 14px; color: #0F172A; background: #FFFFFF; font-size: 10.5px; line-height: 1.32; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1D4ED8; padding-bottom: 8px; margin-bottom: 10px; }
    .brand { font-size: 19px; font-weight: 800; color: #0F172A; letter-spacing: -0.4px; }
    .brand span { color: #1D4ED8; }
    .subtitle { color: #475569; font-size: 10px; margin-top: 2px; }
    .meta { text-align: right; font-size: 10px; color: #475569; }
    .status-banner { background: ${statusBg}; border: 1.5px solid ${statusColor}; color: ${statusColor}; border-radius: 8px; padding: 8px 12px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .status-title { font-size: 13px; font-weight: 800; }
    .status-sub { font-size: 10.5px; font-weight: 600; }
    .kpi-grid { display: flex; gap: 8px; margin-bottom: 10px; }
    .kpi { flex: 1; border-radius: 8px; padding: 8px 10px; color: #FFFFFF; }
    .kpi-blue { background: #1D4ED8; }
    .kpi-cyan { background: #0284C7; }
    .kpi-slate { background: #1E293B; }
    .kpi-label { font-size: 8.5px; font-weight: 700; letter-spacing: 0.6px; opacity: 0.88; text-transform: uppercase; }
    .kpi-value { font-size: 16px; font-weight: 800; margin-top: 2px; }
    .kpi-sub { font-size: 9.5px; opacity: 0.9; margin-top: 1px; }
    h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #1E293B; border-left: 3.5px solid #0284C7; padding-left: 7px; margin: 10px 0 5px 0; }
    .no-upper { text-transform: none; }
    sub { font-size: 74%; line-height: 0; position: relative; vertical-align: baseline; bottom: -0.22em; }
    .formula-note { color: #475569; font-style: italic; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-size: 9.5px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
    th, td { border: 1px solid #E2E8F0; padding: 4px 8px; text-align: left; }
    th { background: #F1F5F9; font-size: 10px; font-weight: 700; color: #334155; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .gain { color: #15803D; font-weight: 700; }
    .loss { color: #BE123C; font-weight: 700; }
    .final-row td { background: #EFF6FF; }
    .two-col { display: flex; gap: 10px; }
    .two-col > div { flex: 1; }
    .formula-box { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 6px; padding: 7px 10px; font-family: "Courier New", Courier, monospace; font-size: 10px; line-height: 1.45; color: #1E293B; page-break-inside: avoid; }
    .footer { margin-top: 10px; padding-top: 6px; border-top: 1px solid #E2E8F0; font-size: 9px; color: #64748B; display: flex; justify-content: space-between; align-items: center; gap: 8px; page-break-inside: avoid; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">WiFi<span>Metrics</span></div>
      <div class="subtitle">Reporte Técnico de Presupuesto de Enlace RF · Comunicación de Datos (UTN)</div>
    </div>
    <div class="meta">
      <div><strong>Generado:</strong> ${escapeHtml(generatedAt)}</div>
      <div><strong>Frecuencia:</strong> ${inputs.frequencyGhz} GHz · <strong>Distancia:</strong> ${inputs.distance} ${escapeHtml(inputs.distanceUnit)}</div>
    </div>
  </div>

  <div class="status-banner">
    <div>
      <div class="status-title">${statusText}</div>
      <div class="status-sub">Calidad RSSI: ${escapeHtml(rssiQuality.label)} (${escapeHtml(rssiQuality.range)})</div>
    </div>
    <div style="text-align:right;">
      <div class="status-title">Margen: ${marginDb >= 0 ? '+' : ''}${marginDb.toFixed(2)} dB</div>
      <div class="status-sub">RSSI (${rssiDbm.toFixed(2)} dBm) vs S<sub>RX</sub> (${inputs.rxSensitivityDbm} dBm)</div>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi kpi-blue">
      <div class="kpi-label">Potencia Recibida (RSSI)</div>
      <div class="kpi-value">${rssiDbm.toFixed(2)} dBm</div>
      <div class="kpi-sub">PIRE Radiada: ${eirpDbm.toFixed(2)} dBm</div>
    </div>
    <div class="kpi kpi-cyan">
      <div class="kpi-label">Equivalente Eléctrico</div>
      <div class="kpi-value">${escapeHtml(rxPowerFormatted.formatted)}</div>
      <div class="kpi-sub">TX: ${escapeHtml(txPowerFormatted.formatted)}</div>
    </div>
    <div class="kpi kpi-slate">
      <div class="kpi-label">Pérdida Total / <span class="no-upper">L<sub>0</sub></span></div>
      <div class="kpi-value">${totalLossesDb.toFixed(2)} dB</div>
      <div class="kpi-sub">L<sub>0</sub>: ${fsplDb.toFixed(2)} dB · Ganancias: +${totalGainsDb.toFixed(1)} dB</div>
    </div>
  </div>

  <div class="two-col">
    <div>
      <h2>Parámetros del Enlace</h2>
      <table>
        <tbody>
          <tr><td>Potencia Transmisor (P<sub>t</sub>)</td><td class="num"><strong>${inputs.txPowerDbm.toFixed(2)} dBm</strong></td></tr>
          <tr><td>Pérdida Cable TX (L<sub>cable TX</sub>)</td><td class="num loss">-${inputs.txCableLossDb.toFixed(2)} dB</td></tr>
          <tr><td>Ganancia Amplificador (G<sub>amp</sub>)</td><td class="num gain">+${inputs.ampGainDb.toFixed(2)} dB</td></tr>
          <tr><td>Ganancia Antena TX (G<sub>t</sub>)</td><td class="num gain">+${inputs.txAntennaGainDbi.toFixed(2)} dBi</td></tr>
          <tr><td>Frecuencia (f) / Distancia (d)</td><td class="num">${inputs.frequencyGhz} GHz / ${inputs.distanceKm.toFixed(4)} km</td></tr>
          <tr><td>Ganancia Antena RX (G<sub>r</sub>)</td><td class="num gain">+${inputs.rxAntennaGainDbi.toFixed(2)} dBi</td></tr>
          <tr><td>Pérdida Cable RX (L<sub>cable RX</sub>)</td><td class="num loss">-${inputs.rxCableLossDb.toFixed(2)} dB</td></tr>
          <tr><td>Sensibilidad Receptor (S<sub>RX</sub>)</td><td class="num"><strong>${inputs.rxSensitivityDbm.toFixed(2)} dBm</strong></td></tr>
        </tbody>
      </table>
    </div>

    <div>
      <h2>Ruido Térmico y SNR</h2>
      <table>
        <tbody>
          <tr><td>Temperatura (T)</td><td class="num">${inputs.temperatureC} °C (${thermalNoise.temperatureK} K)</td></tr>
          <tr><td>Ancho de Banda (B)</td><td class="num">${inputs.bandwidthMhz} MHz</td></tr>
          <tr><td>Piso de Ruido (N en W)</td><td class="num">${thermalNoise.valid ? thermalNoise.noiseWatts.toExponential(3) : '—'} W</td></tr>
          <tr><td>Piso de Ruido (N en dBm)</td><td class="num"><strong>${thermalNoise.valid ? thermalNoise.noiseDbm.toFixed(2) : '—'} dBm</strong></td></tr>
          <tr><td>Relación Señal / Ruido (SNR)</td><td class="num gain"><strong>${thermalNoise.valid ? thermalNoise.snrDb.toFixed(2) : '—'} dB</strong></td></tr>
          <tr><td>Evaluación SNR</td><td class="num">${escapeHtml(thermalNoise.valid ? thermalNoise.snrQuality : '—')}</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <h2>Desglose del Presupuesto de Enlace (Cascada)</h2>
  <table>
    <thead>
      <tr>
        <th>Etapa del Enlace</th>
        <th class="num">Variación (dB)</th>
        <th class="num">Nivel Acumulado (dBm)</th>
      </tr>
    </thead>
    <tbody>
      ${stageRows}
    </tbody>
  </table>

  <h2>Obstáculos Físicos Considerados <span class="no-upper">(Total: ${obstaclesTotalStr})</span></h2>
  <table>
    <thead>
      <tr>
        <th>Material</th>
        <th class="num">Cantidad</th>
        <th class="num">Atenuación unitaria</th>
        <th class="num">Subtotal</th>
      </tr>
    </thead>
    <tbody>
      ${obstacleRows}
    </tbody>
  </table>

  <h2>Ecuaciones Aplicadas</h2>
  <div class="formula-box">
    L<sub>0</sub> = 92.44 + 20 &middot; log<sub>10</sub>(f) + 20 &middot; log<sub>10</sub>(d) <span class="formula-note">(f en GHz, d en km)</span><br/>
    RSSI = P<sub>t</sub> - L<sub>cable TX</sub> + G<sub>amp</sub> + G<sub>t</sub> - L<sub>0</sub> - L<sub>obs</sub> + G<sub>r</sub> - L<sub>cable RX</sub><br/>
    Margen = RSSI - S<sub>RX</sub> &nbsp;|&nbsp; N(dBm) = 10 &middot; log<sub>10</sub>((k &middot; T &middot; B) / 0.001) &nbsp;|&nbsp; SNR = RSSI - N(dBm)
  </div>

  <div class="footer">
    <span>WiFiMetrics · Trabajo Final Integrador · Comunicación de Datos</span>
    <span>Olea Juárez Lautaro (57224) · Agüero Rocío Antonella (52311)</span>
  </div>
</body>
</html>
  `;
}

/**
 * Genera el PDF con expo-print, lo ubica dentro del directorio permitido de la app
 * (documentDirectory / cacheDirectory) para evitar errores de permisos en Expo Go (Android)
 * y lo comparte con expo-sharing. Si compartir falla o no está disponible, abre el diálogo
 * nativo de impresión / Guardar como PDF mediante Print.printAsync({ html }).
 */
export async function exportLinkBudgetPdf({ result, params, materials }) {
  if (!result?.valid) {
    throw new Error('No se puede exportar un cálculo con parámetros inválidos.');
  }

  const html = buildReportHtml({ result, params, materials });

  try {
    const sharingAvailable = await Sharing.isAvailableAsync();
    if (!sharingAvailable) {
      await Print.printAsync({ html });
      return null;
    }

    const { uri, base64 } = await Print.printToFileAsync({
      html,
      width: 595,
      height: 842,
      base64: true,
    });
    const baseDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
    let shareUri = uri;

    if (baseDir) {
      const destUri = `${baseDir}WiFiMetrics_Reporte.pdf`;
      await FileSystem.deleteAsync(destUri, { idempotent: true }).catch(() => {});

      try {
        await FileSystem.copyAsync({ from: uri, to: destUri });
        shareUri = destUri;
      } catch (copyErr) {
        // En Expo Go (Android), el URI temporal de Print puede residir fuera del scope de lectura;
        // escribimos el contenido base64 directamente dentro del directorio permitido de la app.
        if (base64) {
          await FileSystem.writeAsStringAsync(destUri, base64, {
            encoding: FileSystem.EncodingType.Base64,
          });
          shareUri = destUri;
        } else {
          throw copyErr;
        }
      }
    }

    await Sharing.shareAsync(shareUri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Exportar Reporte WiFiMetrics',
      UTI: 'com.adobe.pdf',
    });

    return shareUri;
  } catch (err) {
    console.warn('Fallback a Print.printAsync por restricción al compartir archivo:', err);
    await Print.printAsync({ html });
    return null;
  }
}
