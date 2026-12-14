import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING } from '../theme';
import { useTheme } from '../context/ThemeContext';
import MathSub from './MathSub';

function getStyles(theme) {
  return StyleSheet.create({
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      padding: SPACING.md,
      gap: SPACING.md,
    },
    invalidBanner: {
      backgroundColor: theme.warningSoft,
      borderColor: theme.warning,
    },
    iconWrap: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textCol: {
      flex: 1,
    },
    topLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
    },
    statusTitle: {
      fontSize: 15,
      fontWeight: '800',
      letterSpacing: 0.2,
      flexShrink: 1,
    },
    badgeChip: {
      borderWidth: 1,
      borderRadius: RADIUS.full,
      paddingHorizontal: 9,
      paddingVertical: 2,
      backgroundColor: theme.surface,
    },
    badgeChipText: {
      fontSize: 12,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    subtitle: {
      marginTop: 3,
      fontSize: 12,
      color: theme.textSecondary,
      fontVariant: ['tabular-nums'],
      lineHeight: 17,
    },
  });
}

/**
 * Semáforo Go / No-Go comparando RSSI calculado contra la sensibilidad del receptor.
 */
export default function ViabilityBadge({ result }) {
  const { theme } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);

  if (!result?.valid) {
    const cleanError = (result?.error || 'Revisá la distancia y la frecuencia.').replace(
      'P_TX',
      'Pt'
    );
    return (
      <View style={[styles.banner, styles.invalidBanner]}>
        <Ionicons name="alert-circle-outline" size={22} color={theme.warningText} />
        <View style={styles.textCol}>
          <Text style={[styles.statusTitle, { color: theme.warningText }]}>
            Parámetros incompletos
          </Text>
          <Text style={styles.subtitle}>{cleanError}</Text>
        </View>
      </View>
    );
  }

  const { isViable, rssiDbm, marginDb, inputs } = result;
  const textColor = isViable ? theme.successText : theme.dangerText;
  const bg = isViable ? theme.successSoft : theme.dangerSoft;
  const border = isViable ? theme.successBorder : theme.dangerBorder;

  return (
    <View style={[styles.banner, { backgroundColor: bg, borderColor: border }]}>
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: isViable ? theme.success : theme.danger },
        ]}
      >
        <Ionicons name={isViable ? 'checkmark-circle' : 'close-circle'} size={22} color="#FFFFFF" />
      </View>

      <View style={styles.textCol}>
        <View style={styles.topLine}>
          <Text style={[styles.statusTitle, { color: textColor }]}>
            {isViable ? 'GO · Enlace Estable' : 'NO-GO · Corte de Red'}
          </Text>
          <View style={[styles.badgeChip, { borderColor: border }]}>
            <Text style={[styles.badgeChipText, { color: textColor }]}>
              {marginDb >= 0 ? `+${marginDb.toFixed(2)}` : marginDb.toFixed(2)} dB
            </Text>
          </View>
        </View>
        <Text style={styles.subtitle}>
          RSSI ({rssiDbm.toFixed(2)} dBm) {isViable ? '≥' : '<'} Sensibilidad{' '}
          <MathSub base="S" sub="RX" subSize={9} /> ({inputs.rxSensitivityDbm} dBm)
        </Text>
      </View>
    </View>
  );
}
