import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line, Polyline, Rect, Circle, Text as SvgText, G } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { useLinkBudget } from '../context/LinkBudgetContext';
import { generateDistanceComparisonCurves } from '../utils/rfCalculations';
import MathSub from '../components/MathSub';
import ThemeToggleButton from '../components/ThemeToggleButton';

const SVG_STAGE_LABELS = {
  tx: 'Pt',
  cableTx: 'Cable TX',
  amp: 'Gamp',
  antTx: 'Gt',
  fspl: 'L₀',
  obs: 'Lobs',
  antRx: 'Gr',
  cableRx: 'Cable RX',
  rssi: 'RSSI',
};

function renderStageTitle(stage) {
  switch (stage.key) {
    case 'tx':
      return (
        <>
          Transmisor (<MathSub base="P" sub="t" subSize={9} />)
        </>
      );
    case 'cableTx':
      return (
        <>
          Pérdida Cable TX (<MathSub base="L" sub="cable TX" subSize={8.5} />)
        </>
      );
    case 'amp':
      return (
        <>
          Amplificador (<MathSub base="G" sub="amp" subSize={9} />)
        </>
      );
    case 'antTx':
      return (
        <>
          Antena TX (<MathSub base="G" sub="t" subSize={9} />)
        </>
      );
    case 'fspl':
      return (
        <>
          Espacio Libre (<MathSub base="L" sub="0" subSize={9} />)
        </>
      );
    case 'obs':
      return (
        <>
          Obstáculos físicos (<MathSub base="L" sub="obs" subSize={9} />)
        </>
      );
    case 'antRx':
      return (
        <>
          Antena RX (<MathSub base="G" sub="r" subSize={9} />)
        </>
      );
    case 'cableRx':
      return (
        <>
          Pérdida Cable RX (<MathSub base="L" sub="cable RX" subSize={8.5} />)
        </>
      );
    case 'rssi':
      return 'Potencia Recibida (RSSI)';
    default:
      return stage.fullName;
  }
}

function formatDistLabel(meters) {
  if (!Number.isFinite(meters)) return '—';
  if (meters >= 1000) {
    const km = meters / 1000;
    return `${km >= 10 ? km.toFixed(0) : km.toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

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
    card: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.md,
      gap: SPACING.sm,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    cardTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    cardSubtitle: {
      fontSize: 11,
      color: theme.textSecondary,
      marginTop: 2,
    },
    legendRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      paddingVertical: 4,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    legendLine: {
      width: 16,
      height: 3,
      borderRadius: 2,
    },
    legendSwatch: {
      width: 10,
      height: 10,
      borderRadius: 2,
    },
    legendDash: {
      width: 16,
      height: 0,
      borderTopWidth: 2,
      borderStyle: 'dashed',
    },
    legendText: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    svgWrap: {
      width: '100%',
      backgroundColor: theme.svgBg,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      paddingVertical: 6,
      overflow: 'hidden',
    },
    rangeGrid: {
      flexDirection: 'row',
      gap: SPACING.sm,
      marginTop: 4,
    },
    rangeBox: {
      flex: 1,
      backgroundColor: theme.bg,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      padding: SPACING.sm,
    },
    rangeLabel: {
      fontSize: 9,
      fontWeight: '700',
      color: theme.textMuted,
      letterSpacing: 0.5,
    },
    rangeVal: {
      fontSize: 16,
      fontWeight: '800',
      marginTop: 2,
      fontVariant: ['tabular-nums'],
    },
    stageTable: {
      marginTop: 4,
      backgroundColor: theme.bg,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      paddingHorizontal: SPACING.md,
      paddingVertical: 4,
    },
    stageRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 7,
      borderBottomWidth: 1,
      borderColor: theme.borderSubtle,
      gap: 8,
    },
    stageName: {
      fontSize: 12,
      color: theme.textPrimary,
      fontWeight: '500',
      flex: 1,
    },
    stageVals: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    stageDelta: {
      fontSize: 11,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    stageLevel: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.textPrimary,
      minWidth: 74,
      textAlign: 'right',
      fontVariant: ['tabular-nums'],
    },
    emptyCard: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.xl,
      alignItems: 'center',
      gap: 8,
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    emptyText: {
      fontSize: 13,
      color: theme.textSecondary,
      textAlign: 'center',
    },
  });
}

function DistanceAttenuationChart({ params, materials, result, theme, styles }) {
  const { width: windowWidth } = useWindowDimensions();
  const initialWidth = Math.max(240, Math.floor(windowWidth - SPACING.lg * 2 - SPACING.md * 2 - 4));
  const [chartWidth, setChartWidth] = useState(initialWidth);

  const data = useMemo(
    () => generateDistanceComparisonCurves(params, materials, 44),
    [params, materials]
  );

  const height = 240;
  const pad = { top: 20, right: 20, bottom: 34, left: 46 };
  const plotW = Math.max(120, chartWidth - pad.left - pad.right);
  const plotH = height - pad.top - pad.bottom;

  const allY = [
    ...data.curve24.map((p) => p.rssiDbm),
    ...data.curve50.map((p) => p.rssiDbm),
    data.sensitivityDbm,
    ...(result?.valid ? [result.rssiDbm] : []),
  ].filter(Number.isFinite);

  const rawMinY = Math.min(...allY);
  const rawMaxY = Math.max(...allY);
  const yMin = Math.floor((rawMinY - 8) / 10) * 10;
  const yMax = Math.ceil((rawMaxY + 8) / 10) * 10;
  const ySpan = Math.max(20, yMax - yMin);

  const xSpan = Math.max(1, data.maxDistanceM - data.minDistanceM);
  const scaleX = (dM) => pad.left + ((dM - data.minDistanceM) / xSpan) * plotW;
  const scaleY = (dbm) => pad.top + ((yMax - dbm) / ySpan) * plotH;

  const points24 = data.curve24
    .map((p) => `${scaleX(p.distanceM).toFixed(1)},${scaleY(p.rssiDbm).toFixed(1)}`)
    .join(' ');
  const points50 = data.curve50
    .map((p) => `${scaleX(p.distanceM).toFixed(1)},${scaleY(p.rssiDbm).toFixed(1)}`)
    .join(' ');

  const yTicksCount = 5;
  const yTicks = Array.from(
    { length: yTicksCount },
    (_, i) => yMax - (i * ySpan) / (yTicksCount - 1)
  );

  const xTicksCount = 4;
  const xTicks = Array.from(
    { length: xTicksCount },
    (_, i) => data.minDistanceM + (i * xSpan) / (xTicksCount - 1)
  );

  const sRxY = scaleY(data.sensitivityDbm);
  const currX = scaleX(
    Math.min(data.maxDistanceM, Math.max(data.minDistanceM, data.currentDistanceM))
  );
  const currY = result?.valid ? scaleY(result.rssiDbm) : null;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="trending-down-outline" size={18} color={theme.accent} />
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Potencia Recibida vs. Distancia</Text>
          <Text style={styles.cardSubtitle}>
            Comparativa directa 2.4 GHz vs. 5 GHz con tus parámetros actuales
          </Text>
        </View>
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendLine, { backgroundColor: theme.curve24Ghz }]} />
          <Text style={styles.legendText}>2.4 GHz</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendLine, { backgroundColor: theme.curve5Ghz }]} />
          <Text style={styles.legendText}>5.0 GHz</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDash, { borderColor: theme.thresholdRed }]} />
          <Text style={styles.legendText}>
            <MathSub base="S" sub="RX" subSize={8.5} /> ({data.sensitivityDbm} dBm)
          </Text>
        </View>
      </View>

      <View
        style={styles.svgWrap}
        onLayout={(e) => {
          const innerW = Math.floor(e.nativeEvent.layout.width - 2);
          if (innerW > 100 && Math.abs(innerW - chartWidth) >= 1) setChartWidth(innerW);
        }}
      >
        <Svg width={chartWidth} height={height} viewBox={`0 0 ${chartWidth} ${height}`}>
          {yTicks.map((val, idx) => {
            const y = scaleY(val);
            return (
              <G key={`y-${idx}`}>
                <Line
                  x1={pad.left}
                  y1={y}
                  x2={chartWidth - pad.right}
                  y2={y}
                  stroke={theme.svgGrid}
                  strokeWidth="1"
                />
                <SvgText
                  x={pad.left - 6}
                  y={y + 4}
                  fill={theme.textSecondary}
                  fontSize="10"
                  textAnchor="end"
                >
                  {Math.round(val)}
                </SvgText>
              </G>
            );
          })}

          {xTicks.map((dVal, idx) => {
            const x = scaleX(dVal);
            return (
              <G key={`x-${idx}`}>
                <Line
                  x1={x}
                  y1={pad.top}
                  x2={x}
                  y2={height - pad.bottom}
                  stroke={theme.svgGrid}
                  strokeWidth="1"
                />
                <SvgText
                  x={x}
                  y={height - pad.bottom + 15}
                  fill={theme.textSecondary}
                  fontSize="10"
                  textAnchor={
                    idx === 0 ? 'start' : idx === xTicks.length - 1 ? 'end' : 'middle'
                  }
                >
                  {formatDistLabel(dVal)}
                </SvgText>
              </G>
            );
          })}

          <Line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={height - pad.bottom}
            stroke={theme.svgAxis}
            strokeWidth="1.2"
          />
          <Line
            x1={pad.left}
            y1={height - pad.bottom}
            x2={chartWidth - pad.right}
            y2={height - pad.bottom}
            stroke={theme.svgAxis}
            strokeWidth="1.2"
          />

          <Line
            x1={currX}
            y1={pad.top}
            x2={currX}
            y2={height - pad.bottom}
            stroke={theme.textMuted}
            strokeWidth="1"
            strokeDasharray="3,4"
          />

          <Polyline
            points={points24}
            fill="none"
            stroke={theme.curve24Ghz}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <Polyline
            points={points50}
            fill="none"
            stroke={theme.curve5Ghz}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <Line
            x1={pad.left}
            y1={sRxY}
            x2={chartWidth - pad.right}
            y2={sRxY}
            stroke={theme.thresholdRed}
            strokeWidth="1.8"
            strokeDasharray="6,4"
          />
          <SvgText
            x={chartWidth - pad.right - 4}
            y={Math.min(height - pad.bottom - 5, Math.max(pad.top + 11, sRxY - 5))}
            fill={theme.thresholdLabel}
            fontSize="10"
            fontWeight="bold"
            textAnchor="end"
          >
            {`Umbral (${data.sensitivityDbm} dBm)`}
          </SvgText>

          {currY !== null && (
            <G>
              <Circle
                cx={currX}
                cy={currY}
                r="5.5"
                fill={result.isViable ? theme.warning : theme.danger}
                stroke={theme.svgPointStroke}
                strokeWidth="2"
              />
              <SvgText
                x={currX + (currX > pad.left + plotW * 0.5 ? -8 : 8)}
                y={Math.max(pad.top + 12, currY - 8)}
                fill={theme.textPrimary}
                fontSize="10"
                fontWeight="bold"
                textAnchor={currX > pad.left + plotW * 0.5 ? 'end' : 'start'}
              >
                {`${params.frequencyGhz} GHz: ${result.rssiDbm.toFixed(1)} dBm`}
              </SvgText>
            </G>
          )}

          <SvgText x={pad.left} y={12} fill={theme.textMuted} fontSize="9">
            RSSI (dBm)
          </SvgText>
          <SvgText
            x={pad.left + plotW / 2}
            y={height - 4}
            fill={theme.textMuted}
            fontSize="9"
            textAnchor="middle"
          >
            Distancia del enlace
          </SvgText>
        </Svg>
      </View>

      <View style={styles.rangeGrid}>
        <View style={styles.rangeBox}>
          <Text style={styles.rangeLabel}>ALCANCE MÁX. 2.4 GHz</Text>
          <Text style={[styles.rangeVal, { color: theme.curve24Ghz }]}>
            {formatDistLabel(data.maxRange24M)}
          </Text>
        </View>
        <View style={styles.rangeBox}>
          <Text style={styles.rangeLabel}>ALCANCE MÁX. 5.0 GHz</Text>
          <Text style={[styles.rangeVal, { color: theme.curve5Ghz }]}>
            {formatDistLabel(data.maxRange50M)}
          </Text>
        </View>
      </View>
    </View>
  );
}

function LinkBudgetWaterfallChart({ result, theme, styles }) {
  const { width: windowWidth } = useWindowDimensions();
  const initialWidth = Math.max(240, Math.floor(windowWidth - SPACING.lg * 2 - SPACING.md * 2 - 4));
  const [chartWidth, setChartWidth] = useState(initialWidth);

  if (!result?.valid) return null;

  const { stages, inputs, isViable } = result;
  const height = 260;
  const pad = { top: 24, right: 20, bottom: 44, left: 46 };
  const plotW = Math.max(140, chartWidth - pad.left - pad.right);
  const plotH = height - pad.top - pad.bottom;

  const allLevels = [0, inputs.rxSensitivityDbm, ...stages.map((s) => s.levelDbm)];
  const yMin = Math.floor((Math.min(...allLevels) - 10) / 10) * 10;
  const yMax = Math.ceil((Math.max(...allLevels) + 10) / 10) * 10;
  const ySpan = Math.max(20, yMax - yMin);

  const scaleY = (dbm) => pad.top + ((yMax - dbm) / ySpan) * plotH;
  const zeroY = scaleY(0);
  const sRxY = scaleY(inputs.rxSensitivityDbm);

  const stepW = plotW / stages.length;
  const barW = Math.min(34, Math.max(14, stepW * 0.62));

  const yTicksCount = 5;
  const yTicks = Array.from(
    { length: yTicksCount },
    (_, i) => yMax - (i * ySpan) / (yTicksCount - 1)
  );

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="bar-chart-outline" size={18} color={theme.successText} />
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Cascada del Presupuesto de Enlace</Text>
          <Text style={styles.cardSubtitle}>
            Evolución acumulada en dBm: ganancias (+) y atenuaciones (−) hasta el receptor
          </Text>
        </View>
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: theme.waterfallBase }]} />
          <Text style={styles.legendText}>
            <MathSub base="P" sub="t" subSize={8.5} />
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: theme.gain }]} />
          <Text style={styles.legendText}>Ganancia (+)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: theme.loss }]} />
          <Text style={styles.legendText}>Pérdida (−)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDash, { borderColor: theme.thresholdRed }]} />
          <Text style={styles.legendText}>
            <MathSub base="S" sub="RX" subSize={8.5} />
          </Text>
        </View>
      </View>

      <View
        style={styles.svgWrap}
        onLayout={(e) => {
          const innerW = Math.floor(e.nativeEvent.layout.width - 2);
          if (innerW > 100 && Math.abs(innerW - chartWidth) >= 1) setChartWidth(innerW);
        }}
      >
        <Svg width={chartWidth} height={height} viewBox={`0 0 ${chartWidth} ${height}`}>
          {yTicks.map((val, idx) => {
            const y = scaleY(val);
            return (
              <G key={`wy-${idx}`}>
                <Line
                  x1={pad.left}
                  y1={y}
                  x2={chartWidth - pad.right}
                  y2={y}
                  stroke={theme.svgGrid}
                  strokeWidth="1"
                />
                <SvgText
                  x={pad.left - 6}
                  y={y + 4}
                  fill={theme.textSecondary}
                  fontSize="10"
                  textAnchor="end"
                >
                  {Math.round(val)}
                </SvgText>
              </G>
            );
          })}

          <Line
            x1={pad.left}
            y1={zeroY}
            x2={chartWidth - pad.right}
            y2={zeroY}
            stroke={theme.svgAxis}
            strokeWidth="1"
          />

          {stages.map((stage, idx) => {
            const cx = pad.left + idx * stepW + stepW / 2;
            const x = cx - barW / 2;

            const startVal =
              stage.type === 'base' || stage.type === 'final'
                ? 0
                : idx > 0
                ? stages[idx - 1].levelDbm
                : 0;
            const endVal = stage.levelDbm;

            const yStart = scaleY(startVal);
            const yEnd = scaleY(endVal);
            const rectY = Math.min(yStart, yEnd);
            const rectH = Math.max(4, Math.abs(yEnd - yStart));

            let fill = theme.waterfallBase;
            if (stage.type === 'gain') fill = theme.gain;
            else if (stage.type === 'loss') fill = theme.loss;
            else if (stage.type === 'final') fill = isViable ? theme.success : theme.danger;

            const topLabel =
              stage.type === 'base' || stage.type === 'final'
                ? `${stage.levelDbm.toFixed(1)}`
                : `${stage.deltaDb >= 0 ? '+' : ''}${stage.deltaDb.toFixed(1)}`;

            const nextStage = stages[idx + 1];
            const showConnector = nextStage && stage.type !== 'final';
            const nextX = pad.left + (idx + 1) * stepW + stepW / 2 - barW / 2;

            return (
              <G key={stage.key}>
                {showConnector && (
                  <Line
                    x1={x + barW}
                    y1={yEnd}
                    x2={nextX}
                    y2={yEnd}
                    stroke={theme.svgConnector}
                    strokeWidth="1"
                    strokeDasharray="2,2"
                  />
                )}

                <Rect
                  x={x}
                  y={rectY}
                  width={barW}
                  height={rectH}
                  rx="3"
                  fill={fill}
                  opacity={stage.type === 'base' || stage.type === 'final' ? 0.95 : 0.88}
                />

                <SvgText
                  x={cx}
                  y={Math.max(pad.top - 4, rectY - 5)}
                  fill={theme.svgBarLabel}
                  fontSize="9"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {topLabel}
                </SvgText>

                <SvgText
                  x={cx}
                  y={height - pad.bottom + 15}
                  fill={theme.textSecondary}
                  fontSize="9"
                  fontWeight={stage.type === 'final' ? 'bold' : 'normal'}
                  textAnchor="middle"
                >
                  {SVG_STAGE_LABELS[stage.key] || stage.label}
                </SvgText>
              </G>
            );
          })}

          <Line
            x1={pad.left}
            y1={sRxY}
            x2={chartWidth - pad.right}
            y2={sRxY}
            stroke={theme.thresholdRed}
            strokeWidth="1.8"
            strokeDasharray="6,4"
          />
          <SvgText
            x={chartWidth - pad.right - 4}
            y={Math.min(height - pad.bottom - 5, Math.max(pad.top + 11, sRxY - 5))}
            fill={theme.thresholdLabel}
            fontSize="10"
            fontWeight="bold"
            textAnchor="end"
          >
            {`Corte (${inputs.rxSensitivityDbm} dBm)`}
          </SvgText>

          <SvgText x={pad.left} y={12} fill={theme.textMuted} fontSize="9">
            Nivel (dBm)
          </SvgText>
        </Svg>
      </View>

      <View style={styles.stageTable}>
        {stages.map((st, idx) => (
          <View
            key={st.key}
            style={[
              styles.stageRow,
              idx === stages.length - 1 && { borderBottomWidth: 0 },
            ]}
          >
            <Text style={styles.stageName}>{renderStageTitle(st)}</Text>
            <View style={styles.stageVals}>
              <Text
                style={[
                  styles.stageDelta,
                  {
                    color:
                      st.type === 'gain'
                        ? theme.gainText
                        : st.type === 'loss'
                        ? theme.lossText
                        : theme.accent,
                  },
                ]}
              >
                {st.type === 'base' || st.type === 'final'
                  ? '—'
                  : `${st.deltaDb >= 0 ? '+' : ''}${st.deltaDb.toFixed(2)} dB`}
              </Text>
              <Text style={styles.stageLevel}>{st.levelDbm.toFixed(2)} dBm</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function GraphsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => getStyles(theme, insets), [theme, insets]);
  const { params, materials, result } = useLinkBudget();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.pageHeaderRow}>
        <View style={styles.pageHeaderLeft}>
          <Text style={styles.brandKicker}>WiFiMetrics</Text>
          <Text style={styles.pageTitle}>Gráficos de Análisis RF</Text>
          <Text style={styles.pageSubtitle}>
            Curvas dinámicas sincronizadas en tiempo real con tu simulación actual.
          </Text>
        </View>
        <ThemeToggleButton />
      </View>

      {!result.valid ? (
        <View style={styles.emptyCard}>
          <Ionicons name="warning-outline" size={28} color={theme.warningText} />
          <Text style={styles.emptyTitle}>Datos insuficientes para graficar</Text>
          <Text style={styles.emptyText}>
            Volvé al Simulador e ingresá una frecuencia y distancia mayores a cero.
          </Text>
        </View>
      ) : (
        <>
          <DistanceAttenuationChart
            params={params}
            materials={materials}
            result={result}
            theme={theme}
            styles={styles}
          />
          <LinkBudgetWaterfallChart result={result} theme={theme} styles={styles} />
        </>
      )}
    </ScrollView>
  );
}
