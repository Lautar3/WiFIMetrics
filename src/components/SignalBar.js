import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RADIUS, SPACING, adaptSemanticColor } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { getRssiQuality } from '../utils/rfCalculations';

const BAR_HEIGHTS = [10, 16, 22, 28];

function getStyles(theme) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.md,
      gap: SPACING.md,
    },
    barsWrapper: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 5,
      paddingHorizontal: 7,
      paddingVertical: 5,
      backgroundColor: theme.bg,
      borderRadius: RADIUS.sm,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
    },
    bar: {
      width: 7,
      borderRadius: 3,
    },
    infoCol: {
      flex: 1,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 4,
    },
    caption: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: theme.textSecondary,
    },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: RADIUS.full,
      borderWidth: 1,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    pillText: {
      fontSize: 11,
      fontWeight: '700',
    },
    description: {
      fontSize: 12,
      color: theme.textSecondary,
      lineHeight: 17,
    },
  });
}

/**
 * Medidor RSSI tipo barras de señal WiFi adaptable a Modo Claro y Modo Oscuro.
 */
export default function SignalBar({ rssiDbm }) {
  const { theme, isDark } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);

  const quality = getRssiQuality(rssiDbm);
  const readableTextColor = adaptSemanticColor(quality.color, isDark);

  return (
    <View style={styles.container}>
      <View style={styles.barsWrapper} accessibilityLabel={`Calidad de señal ${quality.label}`}>
        {BAR_HEIGHTS.map((height, index) => {
          const isActive = index < quality.bars;
          return (
            <View
              key={height}
              style={[
                styles.bar,
                {
                  height,
                  backgroundColor: isActive ? quality.color : theme.barInactive,
                },
              ]}
            />
          );
        })}
      </View>

      <View style={styles.infoCol}>
        <View style={styles.titleRow}>
          <Text style={styles.caption}>CALIDAD RSSI</Text>
          <View
            style={[
              styles.pill,
              {
                backgroundColor: quality.bgColor,
                borderColor: readableTextColor,
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: readableTextColor }]} />
            <Text style={[styles.pillText, { color: readableTextColor }]}>{quality.label}</Text>
          </View>
        </View>
        <Text style={styles.description}>{quality.description}</Text>
      </View>
    </View>
  );
}
