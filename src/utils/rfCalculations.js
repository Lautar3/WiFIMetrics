/**
 * WiFiMetrics - Motor Matemático de Ingeniería RF y Telecomunicaciones
 * Lógica pura, 100% offline y libre de dependencias de UI.
 *
 * Convención de signos segura:
 * Todas las pérdidas (cables, conectores, obstáculos, FSPL) se tratan como
 * magnitudes positivas en dB y el motor las resta automáticamente en el balance.
 */

export const BOLTZMANN_K = 1.38e-23; // Constante de Boltzmann en J/K
export const DEFAULT_SENSITIVITY_DBM = -82;
export const DEFAULT_TEMP_C = 25;
export const DEFAULT_BANDWIDTH_MHZ = 20;

export const DEFAULT_MATERIALS = [
  { id: 'brick', name: 'Pared de ladrillo', lossDb: 3, icon: 'layers-outline', isCustom: false },
  { id: 'concrete', name: 'Hormigón armado', lossDb: 10, icon: 'cube-outline', isCustom: false },
  { id: 'wood_door', name: 'Puerta de madera', lossDb: 2, icon: 'enter-outline', isCustom: false },
  { id: 'glass_window', name: 'Ventana de vidrio común', lossDb: 1, icon: 'grid-outline', isCustom: false },
  { id: 'drywall', name: 'Tabique de yeso / durlock', lossDb: 2, icon: 'albums-outline', isCustom: false },
];

export const BANDWIDTH_PRESETS_MHZ = [20, 40, 80];

export const FREQUENCY_PRESETS_GHZ = [
  { label: '2.4 GHz', value: 2.4 },
  { label: '5.0 GHz', value: 5.0 },
  { label: '5.8 GHz', value: 5.8 },
];

export const ACADEMIC_PRESETS = {
  ejemplo09: {
    id: 'ejemplo09',
    label: 'Ejemplo 09 (5.8 GHz · 100 m)',
    shortLabel: 'Ejemplo 09',
    description: 'Enlace exterior punto a punto a 100 m en banda 5.8 GHz sin amplificador.',
    params: {
      txPowerDbm: 20,
      txCableLossDb: 1,
      ampGainDb: 0,
      txAntennaGainDbi: 3,
      frequencyGhz: 5.8,
      distance: 100,
      distanceUnit: 'm',
      rxAntennaGainDbi: 1,
      rxCableLossDb: 1,
      rxSensitivityDbm: -82,
      temperatureC: 25,
      bandwidthMhz: 20,
      obstacleCounts: {},
    },
  },
  ejemplo10: {
    id: 'ejemplo10',
    label: 'Ejemplo 10 (Amplificador · 1 km)',
    shortLabel: 'Ejemplo 10',
    description: 'Enlace de largo alcance a 1 km con amplificador (+12 dB) y antena direccional (16 dBi).',
    params: {
      txPowerDbm: 20,
      txCableLossDb: 6,
      ampGainDb: 12,
      txAntennaGainDbi: 16,
      frequencyGhz: 5.8,
      distance: 1000,
      distanceUnit: 'm',
      rxAntennaGainDbi: 1,
      rxCableLossDb: 1,
      rxSensitivityDbm: -82,
      temperatureC: 25,
      bandwidthMhz: 20,
      obstacleCounts: {},
    },
  },
};

export const INITIAL_LINK_PARAMS = {
  ...ACADEMIC_PRESETS.ejemplo09.params,
  obstacleCounts: {},
};

/**
 * Parsea de forma segura un número ingresado como texto (admite coma o punto decimal).
 */
export function parseNumericInput(value, fallback = 0) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : fallback;
  }
  if (typeof value !== 'string') {
    return fallback;
  }
  const normalized = value.trim().replace(',', '.');
  if (normalized === '' || normalized === '-' || normalized === '.' || normalized === '-.') {
    return fallback;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * 1. Decibel relativo: dB = 10 * log10(Po / Pi)
 */
export function calculateRelativeDb(po, pi) {
  if (!Number.isFinite(po) || !Number.isFinite(pi) || po <= 0 || pi <= 0) {
    return { valid: false, error: 'Po y Pi deben ser mayores a 0.', db: null, ratio: null };
  }
  const ratio = po / pi;
  const db = 10 * Math.log10(ratio);
  return { valid: true, error: null, db, ratio };
}

/**
 * Relación de potencia Po / Pi a partir de ganancia o atenuación en dB.
 */
export function dbToPowerRatio(db) {
  if (!Number.isFinite(db)) {
    return null;
  }
  return Math.pow(10, db / 10);
}

/**
 * 2a. Conversión absoluta mW -> dBm: P_dBm = 10 * log10(P_mW)
 */
export function mwToDbm(powerMw) {
  if (!Number.isFinite(powerMw) || powerMw <= 0) {
    return null;
  }
  return 10 * Math.log10(powerMw);
}

/**
 * 2b. Conversión absoluta W -> dBm
 */
export function wattsToDbm(powerW) {
  if (!Number.isFinite(powerW) || powerW <= 0) {
    return null;
  }
  return mwToDbm(powerW * 1000);
}

/**
 * 2c. Conversión absoluta dBm -> mW: P_mW = 10^(P_dBm / 10)
 */
export function dbmToMw(powerDbm) {
  if (!Number.isFinite(powerDbm)) {
    return null;
  }
  return Math.pow(10, powerDbm / 10);
}

/**
 * Conversión absoluta dBm -> W
 */
export function dbmToWatts(powerDbm) {
  const mw = dbmToMw(powerDbm);
  return mw === null ? null : mw / 1000;
}

/**
 * Formatea una potencia en mW escalando automáticamente a W, mW, µW, nW o pW.
 */
export function formatElectricalPower(powerMw) {
  if (!Number.isFinite(powerMw) || powerMw <= 0) {
    return { value: '—', unit: 'mW', formatted: '—' };
  }

  let scaled = powerMw;
  let unit = 'mW';

  if (powerMw >= 1000) {
    scaled = powerMw / 1000;
    unit = 'W';
  } else if (powerMw >= 1) {
    scaled = powerMw;
    unit = 'mW';
  } else if (powerMw >= 1e-3) {
    scaled = powerMw * 1e3;
    unit = 'µW';
  } else if (powerMw >= 1e-6) {
    scaled = powerMw * 1e6;
    unit = 'nW';
  } else {
    scaled = powerMw * 1e9;
    unit = 'pW';
  }

  let valueStr;
  if (scaled >= 100) {
    valueStr = scaled.toFixed(2);
  } else if (scaled >= 1) {
    valueStr = scaled.toFixed(2);
  } else if (scaled >= 0.01) {
    valueStr = scaled.toFixed(3);
  } else {
    valueStr = scaled.toExponential(2);
  }

  return {
    value: valueStr,
    unit,
    formatted: `${valueStr} ${unit}`,
  };
}

/**
 * Convierte distancia en metros o kilómetros a kilómetros.
 */
export function toKilometers(distance, unit = 'm') {
  if (!Number.isFinite(distance) || distance <= 0) {
    return null;
  }
  return unit === 'km' ? distance : distance / 1000;
}

/**
 * Convierte distancia en metros o kilómetros a metros.
 */
export function toMeters(distance, unit = 'm') {
  if (!Number.isFinite(distance) || distance <= 0) {
    return null;
  }
  return unit === 'km' ? distance * 1000 : distance;
}

/**
 * 3. Pérdida en el Espacio Libre (FSPL - Friis):
 * FSPL = 92.44 + 20 * log10(f_GHz) + 20 * log10(d_km)
 */
export function calculateFSPL(frequencyGhz, distance, unit = 'm') {
  if (!Number.isFinite(frequencyGhz) || frequencyGhz <= 0) {
    return { valid: false, error: 'La frecuencia (GHz) debe ser mayor a 0.', fsplDb: null };
  }
  const distanceKm = toKilometers(distance, unit);
  if (distanceKm === null || distanceKm <= 0) {
    return { valid: false, error: 'La distancia debe ser mayor a 0.', fsplDb: null };
  }

  const fsplDb = 92.44 + 20 * Math.log10(frequencyGhz) + 20 * Math.log10(distanceKm);
  return {
    valid: true,
    error: null,
    fsplDb,
    distanceKm,
    distanceM: distanceKm * 1000,
  };
}

/**
 * Calcula la pérdida acumulada por obstáculos y el detalle de materiales seleccionados.
 */
export function calculateObstaclesLoss(materials, obstacleCounts = {}) {
  let totalLossDb = 0;
  let totalCount = 0;
  const breakdown = [];

  for (const mat of materials) {
    const count = Math.max(0, Math.floor(Number(obstacleCounts[mat.id] || 0)));
    if (count > 0) {
      const unitLoss = Math.abs(Number(mat.lossDb) || 0);
      const subtotalDb = count * unitLoss;
      totalLossDb += subtotalDb;
      totalCount += count;
      breakdown.push({
        id: mat.id,
        name: mat.name,
        count,
        unitLossDb: unitLoss,
        subtotalDb,
      });
    }
  }

  return { totalLossDb, totalCount, breakdown };
}

/**
 * 5. Clasificación de escala RSSI para SignalBar y tabla teórica.
 */
export function getRssiQuality(rssiDbm) {
  if (!Number.isFinite(rssiDbm)) {
    return {
      label: 'Sin señal',
      shortLabel: 'N/A',
      bars: 0,
      color: '#64748B',
      bgColor: 'rgba(100, 116, 139, 0.16)',
      range: '—',
      description: 'Ingresá parámetros válidos para calcular la señal.',
    };
  }

  if (rssiDbm >= -60) {
    return {
      label: 'Excelente',
      shortLabel: 'Excelente',
      bars: 4,
      color: '#16A34A',
      bgColor: 'rgba(22, 163, 74, 0.16)',
      range: '-30 a -60 dBm',
      description: 'Señal óptima para máxima modulación, VoIP y streaming 4K.',
    };
  }
  if (rssiDbm >= -70) {
    return {
      label: 'Bueno',
      shortLabel: 'Bueno',
      bars: 3,
      color: '#4ADE80',
      bgColor: 'rgba(74, 222, 128, 0.16)',
      range: '-61 a -70 dBm',
      description: 'Enlace confiable para datos corporativos, video HD y voz.',
    };
  }
  if (rssiDbm >= -80) {
    return {
      label: 'Regular',
      shortLabel: 'Regular',
      bars: 2,
      color: '#FACC15',
      bgColor: 'rgba(250, 204, 21, 0.16)',
      range: '-71 a -80 dBm',
      description: 'Conectividad básica; susceptible a retransmisiones e interferencia.',
    };
  }
  return {
    label: 'Débil / Desconexión',
    shortLabel: 'Débil',
    bars: rssiDbm >= -90 ? 1 : 0,
    color: '#EF4444',
    bgColor: 'rgba(239, 68, 68, 0.16)',
    range: '< -80 dBm',
    description: 'Pérdida frecuente de paquetes o corte inminente del enlace.',
  };
}

/**
 * 6. Ruido Térmico y Relación Señal-Ruido (SNR):
 * N_W = k * T_K * B_Hz
 * N_dBm = 10 * log10(N_W / 0.001)
 * SNR_dB = RSSI - N_dBm
 */
export function calculateThermalNoiseAndSnr({
  rssiDbm,
  temperatureC = DEFAULT_TEMP_C,
  bandwidthMhz = DEFAULT_BANDWIDTH_MHZ,
}) {
  const tempK = temperatureC + 273;
  const bandwidthHz = bandwidthMhz * 1e6;

  if (!Number.isFinite(tempK) || tempK <= 0) {
    return { valid: false, error: 'La temperatura debe ser superior a -273 °C.' };
  }
  if (!Number.isFinite(bandwidthHz) || bandwidthHz <= 0) {
    return { valid: false, error: 'El ancho de banda debe ser mayor a 0 MHz.' };
  }

  const noiseWatts = BOLTZMANN_K * tempK * bandwidthHz;
  const noiseDbm = 10 * Math.log10(noiseWatts / 0.001);
  const snrDb = Number.isFinite(rssiDbm) ? rssiDbm - noiseDbm : null;

  let snrQuality = 'Crítico';
  let snrColor = '#EF4444';
  if (snrDb !== null) {
    if (snrDb >= 40) {
      snrQuality = 'Excelente (> 40 dB)';
      snrColor = '#16A34A';
    } else if (snrDb >= 25) {
      snrQuality = 'Muy bueno (25–40 dB)';
      snrColor = '#4ADE80';
    } else if (snrDb >= 15) {
      snrQuality = 'Aceptable (15–25 dB)';
      snrColor = '#FACC15';
    } else if (snrDb >= 10) {
      snrQuality = 'Marginal (10–15 dB)';
      snrColor = '#FB923C';
    }
  }

  return {
    valid: true,
    error: null,
    temperatureC,
    temperatureK: tempK,
    bandwidthMhz,
    bandwidthHz,
    noiseWatts,
    noiseDbm,
    snrDb,
    snrQuality,
    snrColor,
  };
}

/**
 * 4. Presupuesto de Enlace Completo (End-to-End Link Budget):
 * RSSI = P_TX - L_cableTx + G_amp + G_Tx - FSPL - L_obstaculos + G_Rx - L_cableRx
 * Margen = RSSI - S_RX
 */
export function calculateLinkBudget(params, materials = DEFAULT_MATERIALS) {
  const txPowerDbm = Number(params.txPowerDbm);
  // Convención de signos segura: las pérdidas siempre se aplican con magnitud positiva y se restan
  const txCableLossDb = Math.abs(Number(params.txCableLossDb) || 0);
  const ampGainDb = Number(params.ampGainDb) || 0;
  const txAntennaGainDbi = Number(params.txAntennaGainDbi) || 0;
  const frequencyGhz = Number(params.frequencyGhz);
  const distance = Number(params.distance);
  const distanceUnit = params.distanceUnit || 'm';
  const rxAntennaGainDbi = Number(params.rxAntennaGainDbi) || 0;
  const rxCableLossDb = Math.abs(Number(params.rxCableLossDb) || 0);
  const rxSensitivityDbm = Number.isFinite(Number(params.rxSensitivityDbm))
    ? Number(params.rxSensitivityDbm)
    : DEFAULT_SENSITIVITY_DBM;
  const temperatureC = Number.isFinite(Number(params.temperatureC))
    ? Number(params.temperatureC)
    : DEFAULT_TEMP_C;
  const bandwidthMhz = Number.isFinite(Number(params.bandwidthMhz))
    ? Number(params.bandwidthMhz)
    : DEFAULT_BANDWIDTH_MHZ;

  const fsplResult = calculateFSPL(frequencyGhz, distance, distanceUnit);
  if (!fsplResult.valid || !Number.isFinite(txPowerDbm)) {
    return {
      valid: false,
      error: !Number.isFinite(txPowerDbm)
        ? 'La potencia de transmisión (P_TX) no es válida.'
        : fsplResult.error,
    };
  }

  const obstacles = calculateObstaclesLoss(materials, params.obstacleCounts || {});
  const fsplDb = fsplResult.fsplDb;

  // Etapas paso a paso (usadas por LinkDiagram, GraphsScreen y Reporte PDF)
  const afterTxCable = txPowerDbm - txCableLossDb;
  const afterAmp = afterTxCable + ampGainDb;
  const eirpDbm = afterAmp + txAntennaGainDbi;
  const afterFspl = eirpDbm - fsplDb;
  const afterObstacles = afterFspl - obstacles.totalLossDb;
  const afterRxAntenna = afterObstacles + rxAntennaGainDbi;
  const rssiDbm = afterRxAntenna - rxCableLossDb;

  const totalGainsDb = ampGainDb + txAntennaGainDbi + rxAntennaGainDbi;
  const totalLossesDb = txCableLossDb + fsplDb + obstacles.totalLossDb + rxCableLossDb;
  const marginDb = rssiDbm - rxSensitivityDbm;
  const isViable = rssiDbm >= rxSensitivityDbm;

  const rxPowerMw = dbmToMw(rssiDbm);
  const rxPowerFormatted = formatElectricalPower(rxPowerMw);
  const txPowerMw = dbmToMw(txPowerDbm);
  const txPowerFormatted = formatElectricalPower(txPowerMw);
  const rssiQuality = getRssiQuality(rssiDbm);

  const thermalNoise = calculateThermalNoiseAndSnr({
    rssiDbm,
    temperatureC,
    bandwidthMhz,
  });

  const stages = [
    { key: 'tx', label: 'P_TX', fullName: 'Transmisor (P_TX)', deltaDb: txPowerDbm, levelDbm: txPowerDbm, type: 'base' },
    { key: 'cableTx', label: 'Cable TX', fullName: 'Pérdida Cable TX', deltaDb: -txCableLossDb, levelDbm: afterTxCable, type: 'loss' },
    ...(ampGainDb !== 0
      ? [{ key: 'amp', label: 'Amp', fullName: 'Amplificador (G_amp)', deltaDb: ampGainDb, levelDbm: afterAmp, type: ampGainDb >= 0 ? 'gain' : 'loss' }]
      : []),
    { key: 'antTx', label: 'Ant TX', fullName: 'Antena TX (G_Tx)', deltaDb: txAntennaGainDbi, levelDbm: eirpDbm, type: 'gain' },
    { key: 'fspl', label: 'FSPL', fullName: 'Espacio Libre (FSPL)', deltaDb: -fsplDb, levelDbm: afterFspl, type: 'loss' },
    ...(obstacles.totalLossDb > 0
      ? [{ key: 'obs', label: 'Obstác.', fullName: 'Obstáculos físicos', deltaDb: -obstacles.totalLossDb, levelDbm: afterObstacles, type: 'loss' }]
      : []),
    { key: 'antRx', label: 'Ant RX', fullName: 'Antena RX (G_Rx)', deltaDb: rxAntennaGainDbi, levelDbm: afterRxAntenna, type: 'gain' },
    { key: 'cableRx', label: 'Cable RX', fullName: 'Pérdida Cable RX', deltaDb: -rxCableLossDb, levelDbm: rssiDbm, type: 'loss' },
    { key: 'rssi', label: 'RSSI', fullName: 'Potencia Recibida (RSSI)', deltaDb: 0, levelDbm: rssiDbm, type: 'final' },
  ];

  return {
    valid: true,
    error: null,
    inputs: {
      txPowerDbm,
      txCableLossDb,
      ampGainDb,
      txAntennaGainDbi,
      frequencyGhz,
      distance,
      distanceUnit,
      distanceM: fsplResult.distanceM,
      distanceKm: fsplResult.distanceKm,
      rxAntennaGainDbi,
      rxCableLossDb,
      rxSensitivityDbm,
      temperatureC,
      bandwidthMhz,
    },
    fsplDb,
    eirpDbm,
    obstacles,
    totalGainsDb,
    totalLossesDb,
    rssiDbm,
    marginDb,
    isViable,
    viabilityLabel: isViable ? 'Enlace Estable' : 'Corte de Red',
    rxPowerMw,
    rxPowerFormatted,
    txPowerMw,
    txPowerFormatted,
    rssiQuality,
    thermalNoise,
    stages,
  };
}

/**
 * Genera puntos (distancia en metros -> RSSI en dBm) para comparar 2.4 GHz vs 5 GHz
 * manteniendo los mismos parámetros de potencia, antenas, cables y obstáculos del enlace actual.
 */
export function generateDistanceComparisonCurves(params, materials = DEFAULT_MATERIALS, pointsCount = 40) {
  const currentDistM = toMeters(Number(params.distance), params.distanceUnit || 'm') || 100;
  const maxDistanceM = Math.max(100, Math.ceil(currentDistM * 1.5));
  const minDistanceM = Math.max(1, maxDistanceM >= 500 ? Math.round(maxDistanceM * 0.02) : 1);

  const txPowerDbm = Number(params.txPowerDbm) || 0;
  const txCableLossDb = Math.abs(Number(params.txCableLossDb) || 0);
  const ampGainDb = Number(params.ampGainDb) || 0;
  const txAntennaGainDbi = Number(params.txAntennaGainDbi) || 0;
  const rxAntennaGainDbi = Number(params.rxAntennaGainDbi) || 0;
  const rxCableLossDb = Math.abs(Number(params.rxCableLossDb) || 0);
  const obstacles = calculateObstaclesLoss(materials, params.obstacleCounts || {});

  const staticBudget =
    txPowerDbm - txCableLossDb + ampGainDb + txAntennaGainDbi - obstacles.totalLossDb + rxAntennaGainDbi - rxCableLossDb;

  const curve24 = [];
  const curve50 = [];

  for (let i = 0; i < pointsCount; i++) {
    const t = i / (pointsCount - 1);
    const dM = minDistanceM + t * (maxDistanceM - minDistanceM);
    const dKm = dM / 1000;

    const fspl24 = 92.44 + 20 * Math.log10(2.4) + 20 * Math.log10(dKm);
    const fspl50 = 92.44 + 20 * Math.log10(5.0) + 20 * Math.log10(dKm);

    curve24.push({ distanceM: dM, rssiDbm: staticBudget - fspl24 });
    curve50.push({ distanceM: dM, rssiDbm: staticBudget - fspl50 });
  }

  // Distancia máxima teórica donde RSSI = S_RX: FSPL_max = staticBudget - S_RX
  const sRx = Number.isFinite(Number(params.rxSensitivityDbm))
    ? Number(params.rxSensitivityDbm)
    : DEFAULT_SENSITIVITY_DBM;
  const maxAllowedFspl = staticBudget - sRx;
  const maxRange24M = Math.pow(10, (maxAllowedFspl - 92.44 - 20 * Math.log10(2.4)) / 20) * 1000;
  const maxRange50M = Math.pow(10, (maxAllowedFspl - 92.44 - 20 * Math.log10(5.0)) / 20) * 1000;

  return {
    minDistanceM,
    maxDistanceM,
    currentDistanceM: currentDistM,
    sensitivityDbm: sRx,
    curve24,
    curve50,
    maxRange24M,
    maxRange50M,
  };
}
