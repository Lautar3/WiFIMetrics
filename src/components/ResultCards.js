import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING } from '../theme';
import { useTheme } from '../context/ThemeContext';
import MathSub from './MathSub';

function getStyles(theme) {
  return StyleSheet.create({
    container: {
      gap: SPACING.sm,
    },
    topRow: {
      flexDirection: 'row',
      gap: SPACING.sm,
    },
    card: {
      borderRadius: RADIUS.lg,
      padding: SPACING.md,
      borderWidth: 1,
    },
    blueCard: {
      flex: 1,
      backgroundColor: theme.resultPrimaryBg,
      borderColor: theme.resultPrimaryBorder,
    },
    cyanCard: {
      flex: 1,
      backgroundColor: theme.resultCyanBg,
      borderColor: theme.resultCyanBorder,
    },
    neutralCard: {
      backgroundColor: theme.resultNeutralBg,
      borderColor: theme.resultNeutralBorder,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginBottom: 6,
    },
    blueLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.5,
      color: theme.resultPrimarySub,
      flexShrink: 1,
    },
    cyanLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.5,
      color: theme.resultCyanSub,
      flexShrink: 1,
    },
    neutralLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.5,
      color: theme.textSecondary,
      flexShrink: 1,
    },
    valueRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 4,
    },
    bigValue: {
      fontSize: 24,
      fontWeight: '800',
      color: '#FFFFFF',
      fontVariant: ['tabular-nums'],
      flexShrink: 1,
    },
    unitLight: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.resultPrimarySub,
    },
    unitCyan: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.resultCyanSub,
    },
    blueSubRow: {
      marginTop: 4,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      flexWrap: 'wrap',
    },
    blueSub: {
      fontSize: 11,
      color: theme.resultPrimarySub,
      fontWeight: '600',
    },
    cyanSub: {
      marginTop: 4,
      fontSize: 11,
      color: theme.resultCyanSub,
      fontWeight: '600',
    },
    neutralSplit: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    neutralCol: {
      flex: 1,
    },
    verticalDivider: {
      width: 1,
      alignSelf: 'stretch',
      backgroundColor: theme.border,
      marginHorizontal: SPACING.md,
    },
    neutralValue: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.textPrimary,
      fontVariant: ['tabular-nums'],
    },
    neutralSub: {
      marginTop: 2,
      fontSize: 11,
      color: theme.textSecondary,
    },
  });
}

/**
 * Tres tarjetas diferenciadas por color para los resultados del presupuesto de enlace:
 * 1. Azul eléctrico sólido: Potencia recibida (RSSI) en dBm
 * 2. Celeste técnico: Equivalente eléctrico en W / mW / µW / nW / pW
 * 3. Superficie neutra (clara u oscura según tema): Pérdida total en dB y Margen en dB
 */
export default function ResultCards({ result, onPressPireHelp }) {
  const { theme } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);

  const valid = result?.valid;

  const rssiText = valid ? `${result.rssiDbm.toFixed(2)}` : '—';
  const eirpText = valid ? `PIRE: ${result.eirpDbm.toFixed(1)} dBm` : 'PIRE: —';
  const elecValue = valid ? result.rxPowerFormatted.value : '—';
  const elecUnit = valid ? result.rxPowerFormatted.unit : 'mW';
  const totalLossText = valid ? `${result.totalLossesDb.toFixed(2)} dB` : '—';
  const marginText = valid
    ? `${result.marginDb >= 0 ? '+' : ''}${result.marginDb.toFixed(2)} dB`
    : '—';
  const marginColor = !valid
    ? theme.textSecondary
    : result.marginDb >= 0
    ? theme.successText
    : theme.dangerText;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {/* Tarjeta 1: Potencia Recibida (dBm) */}
        <View style={[styles.card, styles.blueCard]}>
          <View style={styles.cardHeader}>
            <Ionicons name="radio-outline" size={16} color={theme.resultPrimarySub} />
            <Text style={styles.blueLabel}>POTENCIA RECIBIDA</Text>
          </View>
          <View style={styles.valueRow}>
            <Text
              style={styles.bigValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
            >
              {rssiText}
            </Text>
            <Text style={styles.unitLight}>dBm</Text>
          </View>
          <View style={styles.blueSubRow}>
            <Text style={styles.blueSub}>{eirpText}</Text>
            {onPressPireHelp && (
              <TouchableOpacity
                onPress={onPressPireHelp}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel="Ayuda sobre PIRE"
              >
                <Ionicons
                  name="information-circle-outline"
                  size={15}
                  color={theme.resultPrimarySub}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Tarjeta 2: Equivalente Eléctrico */}
        <View style={[styles.card, styles.cyanCard]}>
          <View style={styles.cardHeader}>
            <Ionicons name="flash-outline" size={16} color={theme.resultCyanSub} />
            <Text style={styles.cyanLabel}>EQUIV. ELÉCTRICO</Text>
          </View>
          <View style={styles.valueRow}>
            <Text
              style={styles.bigValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
            >
              {elecValue}
            </Text>
            <Text style={styles.unitCyan}>{elecUnit}</Text>
          </View>
          <Text style={styles.cyanSub}>
            {valid ? `TX: ${result.txPowerFormatted.formatted}` : 'Potencia lineal'}
          </Text>
        </View>
      </View>

      {/* Tarjeta 3: Pérdida Total y Margen */}
      <View style={[styles.card, styles.neutralCard]}>
        <View style={styles.neutralSplit}>
          <View style={styles.neutralCol}>
            <View style={styles.cardHeader}>
              <Ionicons name="trending-down-outline" size={16} color={theme.lossText} />
              <Text style={styles.neutralLabel}>PÉRDIDA TOTAL</Text>
            </View>
            <Text style={styles.neutralValue}>{totalLossText}</Text>
            <Text style={styles.neutralSub}>
              <MathSub base="L" sub="0" subSize={8.5} />:{' '}
              {valid ? `${result.fsplDb.toFixed(2)} dB` : '—'}
            </Text>
          </View>

          <View style={styles.verticalDivider} />

          <View style={styles.neutralCol}>
            <View style={styles.cardHeader}>
              <Ionicons
                name={valid && result.isViable ? 'shield-checkmark-outline' : 'warning-outline'}
                size={16}
                color={marginColor}
              />
              <Text style={styles.neutralLabel}>MARGEN (M)</Text>
            </View>
            <Text style={[styles.neutralValue, { color: marginColor }]}>{marginText}</Text>
            <Text style={styles.neutralSub}>
              {valid ? (
                <>
                  vs <MathSub base="S" sub="RX" subSize={8.5} /> {result.inputs.rxSensitivityDbm} dBm
                </>
              ) : (
                <>
                  RSSI − <MathSub base="S" sub="RX" subSize={8.5} />
                </>
              )}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
