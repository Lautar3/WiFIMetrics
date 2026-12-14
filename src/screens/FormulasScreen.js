import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING, adaptSemanticColor } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { DEFAULT_MATERIALS } from '../utils/rfCalculations';
import MathSub from '../components/MathSub';
import ThemeToggleButton from '../components/ThemeToggleButton';

function getStyles(theme, insets) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    content: {
      paddingHorizontal: SPACING.lg,
      paddingTop: Math.max(insets.top, 12) + SPACING.sm,
      paddingBottom: Math.max(insets.bottom, 16) + 48,
      gap: SPACING.md,
    },
    pageHeaderRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 12,
    },
    pageHeaderLeft: {
      flex: 1,
      gap: 4,
    },
    brandKicker: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.accent,
      letterSpacing: 0.5,
    },
    pageTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    pageSubtitle: {
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 18,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    sectionTitle: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.8,
      color: theme.textSecondary,
      flexShrink: 1,
    },
    formulaCard: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.md,
      gap: SPACING.sm,
    },
    formulaTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    equationBox: {
      backgroundColor: theme.equationBg,
      borderRadius: RADIUS.md,
      borderLeftWidth: 3,
      borderLeftColor: theme.accent,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      padding: SPACING.md,
      gap: 4,
    },
    equationText: {
      fontSize: 13.5,
      fontWeight: '700',
      color: theme.equationText,
      lineHeight: 21,
    },
    equationHint: {
      fontSize: 11,
      fontStyle: 'italic',
      color: theme.textSecondary,
      marginTop: 2,
    },
    didacticBox: {
      backgroundColor: theme.didacticBg,
      borderRadius: RADIUS.sm,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      paddingHorizontal: 10,
      paddingVertical: 8,
      gap: 3,
    },
    didacticHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    didacticTitle: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.accent,
      letterSpacing: 0.3,
    },
    boldInline: {
      fontWeight: '700',
      color: theme.textPrimary,
    },
    formulaNotes: {
      fontSize: 12,
      color: theme.textSecondary,
      lineHeight: 18,
    },
    tableCard: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
      overflow: 'hidden',
    },
    tableHeaderRow: {
      flexDirection: 'row',
      backgroundColor: theme.surfaceElevated,
      paddingHorizontal: SPACING.md,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderColor: theme.border,
      gap: 6,
    },
    tableHeadText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    tableRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: SPACING.md,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderColor: theme.borderSubtle,
      gap: 6,
    },
    rangeCell: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    colorDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    rangeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textPrimary,
      fontVariant: ['tabular-nums'],
      flexShrink: 1,
    },
    levelText: {
      fontSize: 12,
      fontWeight: '800',
    },
    useText: {
      fontSize: 11,
      color: theme.textSecondary,
      lineHeight: 15,
    },
    matRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: SPACING.md,
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderColor: theme.borderSubtle,
      gap: 8,
    },
    matName: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.textPrimary,
      flex: 1,
    },
    lossPill: {
      backgroundColor: theme.lossSoft,
      borderRadius: RADIUS.full,
      paddingHorizontal: 10,
      paddingVertical: 3,
    },
    lossPillText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.lossText,
      fontVariant: ['tabular-nums'],
    },
    footerNote: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: SPACING.md,
      backgroundColor: theme.surface,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
    },
    footerTextCol: {
      flex: 1,
      gap: 3,
    },
    footerNoteText: {
      fontSize: 11,
      color: theme.textSecondary,
      lineHeight: 16,
    },
    footerAuthors: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.textPrimary,
      lineHeight: 16,
    },
  });
}

const FORMULA_CARDS = [
  {
    id: 'db_vs_dbm',
    renderTitle: () => '1. Decibel Relativo (dB) y Potencia Absoluta (dBm)',
    renderEquation: (styles) => (
      <>
        <Text style={styles.equationText}>
          dB = 10 · <MathSub base="log" sub="10" subSize={10} />(
          <MathSub base="P" sub="o" subSize={10} /> / <MathSub base="P" sub="i" subSize={10} />)
        </Text>
        <Text style={styles.equationText}>
          P(dBm) = 10 · <MathSub base="log" sub="10" subSize={10} />(
          <MathSub base="P" sub="mW" subSize={9.5} />) {'   |   '}
          <MathSub base="P" sub="mW" subSize={9.5} /> = 10^(P(dBm) / 10)
        </Text>
      </>
    ),
    didacticTitle: 'dB vs dBm',
    renderDidactic: (styles) => (
      <>
        El <Text style={styles.boldInline}>dB</Text> mide una relación relativa (ganancia o pérdida
        entre salida y entrada); el <Text style={styles.boldInline}>dBm</Text> es potencia física
        absoluta referida a 1 mW (0 dBm = 1 mW; 20 dBm = 100 mW; 30 dBm = 1 W).
      </>
    ),
  },
  {
    id: 'dbi_pire',
    renderTitle: () => '2. Ganancia de Antena (dBi) y PIRE',
    renderEquation: (styles) => (
      <Text style={styles.equationText}>
        PIRE (dBm) = <MathSub base="P" sub="t" subSize={10} /> −{' '}
        <MathSub base="L" sub="cable TX" subSize={9.5} /> +{' '}
        <MathSub base="G" sub="amp" subSize={9.5} /> + <MathSub base="G" sub="t" subSize={10} />
      </Text>
    ),
    didacticTitle: '¿Qué mide el dBi?',
    renderDidactic: () => (
      <>
        Mide cuánto concentra la energía una antena respecto a un radiador isotrópico teórico (0
        dBi). A mayor dBi, mayor alcance direccional y menor ángulo de cobertura.
      </>
    ),
  },
  {
    id: 'fspl',
    renderTitle: () => (
      <>
        3. Pérdida en el Espacio Libre (<MathSub base="L" sub="0" subSize={10.5} /> · Friis)
      </>
    ),
    renderEquation: (styles) => (
      <>
        <Text style={styles.equationText}>
          <MathSub base="L" sub="0" subSize={10.5} /> = 92.44 + 20 ·{' '}
          <MathSub base="log" sub="10" subSize={10} />(f) + 20 ·{' '}
          <MathSub base="log" sub="10" subSize={10} />(d)
        </Text>
        <Text style={styles.equationHint}>(f en GHz, d en km)</Text>
      </>
    ),
    didacticTitle: 'Sentido físico',
    renderDidactic: () => (
      <>
        La onda se expande sobre un frente esférico cada vez mayor a medida que avanza; duplicar la
        distancia o la frecuencia suma +6 dB de pérdida.
      </>
    ),
  },
  {
    id: 'budget',
    renderTitle: () => '4. Presupuesto de Enlace (Link Budget)',
    renderEquation: (styles) => (
      <Text style={styles.equationText}>
        RSSI = <MathSub base="P" sub="t" subSize={10} /> −{' '}
        <MathSub base="L" sub="cable TX" subSize={9.5} /> +{' '}
        <MathSub base="G" sub="amp" subSize={9.5} /> + <MathSub base="G" sub="t" subSize={10} /> −{' '}
        <MathSub base="L" sub="0" subSize={10} /> − <MathSub base="L" sub="obs" subSize={9.5} /> +{' '}
        <MathSub base="G" sub="r" subSize={10} /> −{' '}
        <MathSub base="L" sub="cable RX" subSize={9.5} />
      </Text>
    ),
    didacticTitle: 'Balance energético',
    renderDidactic: () => (
      <>
        Suma en decibeles la potencia transmitida y todas las ganancias activas/pasivas, y resta
        las pérdidas de cables, propagación en aire (<MathSub base="L" sub="0" subSize={9} />) y
        obstáculos (<MathSub base="L" sub="obs" subSize={9} />).
      </>
    ),
  },
  {
    id: 'margin',
    renderTitle: () => '5. Margen de Recepción y Viabilidad',
    renderEquation: (styles) => (
      <Text style={styles.equationText}>
        Margen (dB) = RSSI − <MathSub base="S" sub="RX" subSize={10} />
      </Text>
    ),
    didacticTitle: 'Margen de Recepción',
    renderDidactic: () => (
      <>
        Indica cuántos dB puede debilitarse la señal antes de caer por debajo de la sensibilidad
        del receptor (<MathSub base="S" sub="RX" subSize={9} />) y perder el enlace. Es viable si
        RSSI ≥ <MathSub base="S" sub="RX" subSize={9} />.
      </>
    ),
  },
  {
    id: 'noise',
    renderTitle: () => '6. Ruido Térmico (Johnson-Nyquist) y SNR',
    renderEquation: (styles) => (
      <>
        <Text style={styles.equationText}>
          N(W) = k · T · B {'  |  '} N(dBm) = 10 · <MathSub base="log" sub="10" subSize={10} />(N /
          0.001)
        </Text>
        <Text style={styles.equationText}>SNR (dB) = RSSI − N(dBm)</Text>
        <Text style={styles.equationHint}>
          (k = 1.38 × 10⁻²³ J/K, T = T(°C) + 273 en Kelvin, B en Hz)
        </Text>
      </>
    ),
    didacticTitle: 'Ruido Térmico y SNR',
    renderDidactic: () => (
      <>
        El ruido térmico es el piso de ruido inevitable por agitación de electrones (N = k · T ·
        B). El SNR indica cuántos dB sobresale la señal por encima de ese piso.
      </>
    ),
  },
];

const RSSI_TABLE = [
  {
    range: '-30 a -60 dBm',
    level: 'Excelente',
    color: '#16A34A',
    use: 'Máximo throughput, baja latencia, ideal para VoIP y video 4K.',
  },
  {
    range: '-61 a -70 dBm',
    level: 'Bueno',
    color: '#4ADE80',
    use: 'Señal confiable para navegación corporativa, HD y videoconferencia.',
  },
  {
    range: '-71 a -80 dBm',
    level: 'Regular',
    color: '#FACC15',
    use: 'Conectividad básica; posible caída de tasa de modulación (MCS).',
  },
  {
    range: '< -80 dBm',
    level: 'Débil / Corte',
    color: '#EF4444',
    use: 'Alto índice de retransmisiones o pérdida total del enlace.',
  },
];

export default function FormulasScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => getStyles(theme, insets), [theme, insets]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.pageHeaderRow}>
        <View style={styles.pageHeaderLeft}>
          <Text style={styles.brandKicker}>WiFiMetrics</Text>
          <Text style={styles.pageTitle}>Guía Teórica · Unidad 3</Text>
          <Text style={styles.pageSubtitle}>
            Fórmulas de propagación inalámbrica, interpretación física y escalas de referencia RSSI.
          </Text>
        </View>
        <ThemeToggleButton />
      </View>

      <View style={styles.sectionHeader}>
        <Ionicons name="book-outline" size={16} color={theme.accent} />
        <Text style={styles.sectionTitle}>FÓRMULAS FUNDAMENTALES Y SENTIDO FÍSICO</Text>
      </View>

      {FORMULA_CARDS.map((item) => (
        <View key={item.id} style={styles.formulaCard}>
          <Text style={styles.formulaTitle}>{item.renderTitle()}</Text>
          <View style={styles.equationBox}>{item.renderEquation(styles)}</View>
          <View style={styles.didacticBox}>
            <View style={styles.didacticHeader}>
              <Ionicons name="school-outline" size={14} color={theme.accent} />
              <Text style={styles.didacticTitle}>{item.didacticTitle}</Text>
            </View>
            <Text style={styles.formulaNotes}>{item.renderDidactic(styles)}</Text>
          </View>
        </View>
      ))}

      <View style={[styles.sectionHeader, { marginTop: SPACING.sm }]}>
        <Ionicons name="cellular-outline" size={16} color={theme.successText} />
        <Text style={styles.sectionTitle}>TABLA DE REFERENCIA RSSI</Text>
      </View>

      <View style={styles.tableCard}>
        <View style={styles.tableHeaderRow}>
          <Text style={[styles.tableHeadText, { flex: 1.1 }]}>Rango RSSI</Text>
          <Text style={[styles.tableHeadText, { flex: 0.9 }]}>Calidad</Text>
          <Text style={[styles.tableHeadText, { flex: 1.6 }]}>Desempeño esperado</Text>
        </View>
        {RSSI_TABLE.map((row, idx) => {
          const readableColor = adaptSemanticColor(row.color, isDark);
          return (
            <View
              key={row.range}
              style={[
                styles.tableRow,
                idx === RSSI_TABLE.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <View style={[{ flex: 1.1 }, styles.rangeCell]}>
                <View style={[styles.colorDot, { backgroundColor: row.color }]} />
                <Text style={styles.rangeText}>{row.range}</Text>
              </View>
              <Text style={[styles.levelText, { flex: 0.9, color: readableColor }]}>
                {row.level}
              </Text>
              <Text style={[styles.useText, { flex: 1.6 }]}>{row.use}</Text>
            </View>
          );
        })}
      </View>

      <View style={[styles.sectionHeader, { marginTop: SPACING.sm }]}>
        <Ionicons name="layers-outline" size={16} color={theme.lossText} />
        <Text style={styles.sectionTitle}>ATENUACIÓN TÍPICA DE OBSTÁCULOS</Text>
      </View>

      <View style={styles.tableCard}>
        {DEFAULT_MATERIALS.map((mat, index) => (
          <View
            key={mat.id}
            style={[
              styles.matRow,
              index === DEFAULT_MATERIALS.length - 1 && { borderBottomWidth: 0 },
            ]}
          >
            <Text style={styles.matName}>{mat.name}</Text>
            <View style={styles.lossPill}>
              <Text style={styles.lossPillText}>−{mat.lossDb} dB</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.footerNote}>
        <Ionicons name="school-outline" size={18} color={theme.accent} />
        <View style={styles.footerTextCol}>
          <Text style={styles.footerNoteText}>
            WiFiMetrics · Trabajo Final Integrador · Comunicación de Datos (UTN). Operación 100%
            offline.
          </Text>
          <Text style={styles.footerAuthors}>
            Autores: Olea Juárez Lautaro (57224) · Agüero Rocío Antonella (52311)
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
