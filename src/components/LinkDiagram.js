import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING } from '../theme';
import { useTheme } from '../context/ThemeContext';
import MathSub from './MathSub';

function getStyles(theme) {
  return StyleSheet.create({
    wrapper: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.md,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: SPACING.sm,
      gap: 8,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexShrink: 1,
    },
    headerTitle: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.7,
      color: theme.textSecondary,
      flexShrink: 1,
    },
    hint: {
      fontSize: 11,
      color: theme.textMuted,
    },
    chainScroll: {
      alignItems: 'center',
      paddingVertical: 4,
    },
    block: {
      minWidth: 98,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      paddingVertical: 8,
      paddingHorizontal: 8,
      alignItems: 'center',
      gap: 4,
    },
    blockTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textPrimary,
      textAlign: 'center',
    },
    deltaBadge: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: RADIUS.sm,
      alignSelf: 'stretch',
      alignItems: 'center',
    },
    deltaText: {
      fontSize: 11,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    levelText: {
      fontSize: 10,
      color: theme.textSecondary,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    arrowWrap: {
      paddingHorizontal: 4,
      alignItems: 'center',
      justifyContent: 'center',
    },
    detailBox: {
      marginTop: SPACING.sm,
      padding: SPACING.sm,
      borderRadius: RADIUS.sm,
      backgroundColor: theme.bg,
      borderWidth: 1,
      borderColor: theme.border,
    },
    detailHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    detailTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.accent,
      flexShrink: 1,
    },
    detailText: {
      fontSize: 12,
      color: theme.textPrimary,
      lineHeight: 17,
    },
  });
}

/**
 * Diagrama interactivo de bloques del enlace RF End-to-End adaptable a Modo Claro y Oscuro.
 */
export default function LinkDiagram({ result }) {
  const { theme } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);
  const [selectedId, setSelectedId] = useState(null);

  if (!result?.valid) {
    return null;
  }

  const { inputs, fsplDb, obstacles, eirpDbm, rssiDbm, isViable } = result;
  const cableAmpNet = inputs.ampGainDb - inputs.txCableLossDb;
  const afterCableAmp = inputs.txPowerDbm + cableAmpNet;
  const channelLoss = fsplDb + obstacles.totalLossDb;
  const afterChannel = eirpDbm - channelLoss;
  const afterRxAnt = afterChannel + inputs.rxAntennaGainDbi;

  const blocks = [
    {
      id: 'tx',
      title: 'TX',
      subtitle: 'Transmisor',
      icon: 'hardware-chip-outline',
      badge: `${inputs.txPowerDbm >= 0 ? '+' : ''}${inputs.txPowerDbm.toFixed(1)} dBm`,
      level: `${inputs.txPowerDbm.toFixed(1)} dBm`,
      tone: 'neutral',
      detail: `Potencia de salida del transmisor: ${inputs.txPowerDbm.toFixed(2)} dBm (${result.txPowerFormatted.formatted}).`,
    },
    {
      id: 'cable_amp',
      title: 'Cable/Amp',
      subtitle: inputs.ampGainDb !== 0 ? 'Cable + Amp' : 'Cable TX',
      icon: 'git-commit-outline',
      badge: `${cableAmpNet >= 0 ? '+' : ''}${cableAmpNet.toFixed(1)} dB`,
      level: `${afterCableAmp.toFixed(1)} dBm`,
      tone: cableAmpNet >= 0 ? 'gain' : 'loss',
      detail: `Cable TX: −${inputs.txCableLossDb.toFixed(2)} dB · Amplificador: +${inputs.ampGainDb.toFixed(2)} dB → Neto: ${cableAmpNet >= 0 ? '+' : ''}${cableAmpNet.toFixed(2)} dB (Nivel: ${afterCableAmp.toFixed(2)} dBm).`,
    },
    {
      id: 'ant_tx',
      title: 'Antena Tx',
      subtitle: 'Ganancia TX',
      icon: 'wifi-outline',
      badge: `+${inputs.txAntennaGainDbi.toFixed(1)} dBi`,
      level: `PIRE ${eirpDbm.toFixed(1)}`,
      tone: inputs.txAntennaGainDbi >= 0 ? 'gain' : 'loss',
      detail: `Ganancia Antena TX: +${inputs.txAntennaGainDbi.toFixed(2)} dBi → PIRE radiada: ${eirpDbm.toFixed(2)} dBm.`,
    },
    {
      id: 'channel',
      title: 'Canal RF',
      subtitle: obstacles.totalLossDb > 0 ? 'Espacio + Obst.' : 'Espacio Libre',
      icon: 'radio-outline',
      badge: `−${channelLoss.toFixed(1)} dB`,
      level: `${afterChannel.toFixed(1)} dBm`,
      tone: 'loss',
      detail: `Espacio Libre (${inputs.frequencyGhz} GHz a ${inputs.distance} ${inputs.distanceUnit}): −${fsplDb.toFixed(2)} dB · Obstáculos (${obstacles.totalCount}): −${obstacles.totalLossDb.toFixed(2)} dB.`,
    },
    {
      id: 'ant_rx',
      title: 'Antena Rx',
      subtitle: 'Ganancia RX',
      icon: 'wifi-outline',
      badge: `+${inputs.rxAntennaGainDbi.toFixed(1)} dBi`,
      level: `${afterRxAnt.toFixed(1)} dBm`,
      tone: inputs.rxAntennaGainDbi >= 0 ? 'gain' : 'loss',
      detail: `Ganancia Antena RX: +${inputs.rxAntennaGainDbi.toFixed(2)} dBi → Señal en conector antena: ${afterRxAnt.toFixed(2)} dBm.`,
    },
    {
      id: 'cable_rx',
      title: 'Cable Rx',
      subtitle: 'Pérdida RX',
      icon: 'git-commit-outline',
      badge: `−${inputs.rxCableLossDb.toFixed(1)} dB`,
      level: `${rssiDbm.toFixed(1)} dBm`,
      tone: inputs.rxCableLossDb > 0 ? 'loss' : 'neutral',
      detail: `Atenuación cable/conectores RX: −${inputs.rxCableLossDb.toFixed(2)} dB.`,
    },
    {
      id: 'rx',
      title: 'RX',
      subtitle: isViable ? 'Estable' : 'Corte',
      icon: 'cellular-outline',
      badge: `${rssiDbm.toFixed(1)} dBm`,
      level: (
        <>
          <MathSub base="S" sub="RX" subSize={8} /> {inputs.rxSensitivityDbm}
        </>
      ),
      tone: isViable ? 'rxOk' : 'rxFail',
      detail: `Potencia recibida RSSI: ${rssiDbm.toFixed(2)} dBm (${result.rxPowerFormatted.formatted}) · Sensibilidad: ${inputs.rxSensitivityDbm} dBm · Margen: ${result.marginDb >= 0 ? '+' : ''}${result.marginDb.toFixed(2)} dB.`,
    },
  ];

  const selectedBlock = blocks.find((b) => b.id === selectedId);

  const getToneColors = (tone) => {
    switch (tone) {
      case 'gain':
        return { border: theme.successBorder, badgeBg: theme.gainSoft, badgeText: theme.gainText };
      case 'loss':
        return { border: theme.dangerBorder, badgeBg: theme.lossSoft, badgeText: theme.lossText };
      case 'rxOk':
        return { border: theme.success, badgeBg: theme.successSoft, badgeText: theme.successText };
      case 'rxFail':
        return { border: theme.danger, badgeBg: theme.dangerSoft, badgeText: theme.dangerText };
      default:
        return { border: theme.accentBorder, badgeBg: theme.accentSoft, badgeText: theme.accent };
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Ionicons name="git-network-outline" size={16} color={theme.accent} />
          <Text style={styles.headerTitle}>DIAGRAMA DE BLOQUES DEL ENLACE</Text>
        </View>
        <Text style={styles.hint}>Tocá un bloque</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chainScroll}
      >
        {blocks.map((block, idx) => {
          const colors = getToneColors(block.tone);
          const isSelected = selectedId === block.id;
          return (
            <React.Fragment key={block.id}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setSelectedId(isSelected ? null : block.id)}
                style={[
                  styles.block,
                  {
                    borderColor: isSelected ? theme.accent : colors.border,
                    backgroundColor: isSelected ? theme.surfaceHighlight : theme.surfaceElevated,
                  },
                ]}
              >
                <Ionicons name={block.icon} size={16} color={colors.badgeText} />
                <Text style={styles.blockTitle}>{block.title}</Text>
                <View style={[styles.deltaBadge, { backgroundColor: colors.badgeBg }]}>
                  <Text
                    style={[styles.deltaText, { color: colors.badgeText }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.85}
                  >
                    {block.badge}
                  </Text>
                </View>
                <Text style={styles.levelText}>{block.level}</Text>
              </TouchableOpacity>

              {idx < blocks.length - 1 && (
                <View style={styles.arrowWrap}>
                  <Ionicons name="arrow-forward" size={14} color={theme.textMuted} />
                </View>
              )}
            </React.Fragment>
          );
        })}
      </ScrollView>

      {selectedBlock && (
        <View style={styles.detailBox}>
          <View style={styles.detailHeader}>
            <Text style={styles.detailTitle}>
              {selectedBlock.title} · {selectedBlock.subtitle}
            </Text>
            <TouchableOpacity
              onPress={() => setSelectedId(null)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={16} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.detailText}>{selectedBlock.detail}</Text>
        </View>
      )}
    </View>
  );
}
