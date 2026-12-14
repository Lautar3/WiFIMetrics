import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { parseNumericInput } from '../utils/rfCalculations';

function getStyles(theme) {
  return StyleSheet.create({
    container: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.md,
      gap: SPACING.sm,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
    },
    headerTextWrap: {
      flex: 1,
    },
    title: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    subtitle: {
      fontSize: 11,
      color: theme.textSecondary,
    },
    totalBadge: {
      backgroundColor: theme.lossSoft,
      borderWidth: 1,
      borderColor: theme.dangerBorder,
      borderRadius: RADIUS.full,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    totalBadgeText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.lossText,
      fontVariant: ['tabular-nums'],
    },
    list: {
      gap: 8,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.bg,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      paddingHorizontal: SPACING.md,
      paddingVertical: 10,
      gap: 10,
    },
    rowActive: {
      borderColor: theme.dangerBorder,
      backgroundColor: theme.lossSoft,
    },
    matInfo: {
      flex: 1,
    },
    nameLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    matName: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.textPrimary,
      flexShrink: 1,
    },
    deleteBtn: {
      padding: 2,
    },
    matLoss: {
      marginTop: 2,
      fontSize: 11,
      color: theme.textSecondary,
      fontVariant: ['tabular-nums'],
    },
    counter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    counterBtn: {
      width: 32,
      height: 32,
      borderRadius: RADIUS.sm,
      backgroundColor: theme.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    counterBtnDisabled: {
      opacity: 0.4,
    },
    counterBtnPlus: {
      backgroundColor: theme.accentSolid,
      borderColor: theme.accent,
    },
    countText: {
      minWidth: 20,
      textAlign: 'center',
      fontSize: 14,
      fontWeight: '800',
      color: theme.textPrimary,
      fontVariant: ['tabular-nums'],
    },
    actionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 2,
    },
    addToggleBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 4,
      flexShrink: 1,
    },
    addToggleText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.accent,
      flexShrink: 1,
    },
    clearBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: RADIUS.sm,
      backgroundColor: theme.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.border,
    },
    clearBtnText: {
      fontSize: 11,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    customForm: {
      marginTop: 4,
      padding: SPACING.md,
      borderRadius: RADIUS.md,
      backgroundColor: theme.bg,
      borderWidth: 1,
      borderColor: theme.border,
      gap: SPACING.sm,
    },
    formHeading: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    formInputsRow: {
      flexDirection: 'row',
      gap: SPACING.sm,
    },
    input: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.sm,
      color: theme.textPrimary,
      paddingHorizontal: 10,
      paddingVertical: 8,
      fontSize: 13,
    },
    nameInput: {
      flex: 1,
    },
    lossInput: {
      width: 78,
      textAlign: 'center',
    },
    errorText: {
      fontSize: 11,
      color: theme.lossText,
    },
    saveMatBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: theme.accentSolid,
      borderRadius: RADIUS.sm,
      paddingVertical: 10,
    },
    saveMatBtnText: {
      fontSize: 13,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });
}

/**
 * Catálogo de obstáculos físicos con contador por material y creación de materiales personalizados.
 */
export default function MaterialSelector({
  materials,
  obstacleCounts,
  totalLossDb,
  onAdjustCount,
  onResetObstacles,
  onAddCustomMaterial,
  onRemoveCustomMaterial,
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLossText, setNewLossText] = useState('');
  const [formError, setFormError] = useState(null);

  const handleCreateMaterial = () => {
    const parsedLoss = parseNumericInput(newLossText, NaN);
    const res = onAddCustomMaterial(newName, parsedLoss);
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setNewName('');
    setNewLossText('');
    setFormError(null);
    setShowAddForm(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="layers-outline" size={18} color={theme.accent} />
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>Obstáculos Físicos</Text>
            <Text style={styles.subtitle}>Atenuación adicional por materiales en el trayecto</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalBadgeText}>−{totalLossDb.toFixed(1)} dB</Text>
        </View>
      </View>

      <View style={styles.list}>
        {materials.map((mat) => {
          const count = Number(obstacleCounts?.[mat.id] || 0);
          const subtotal = count * mat.lossDb;
          return (
            <View key={mat.id} style={[styles.row, count > 0 && styles.rowActive]}>
              <View style={styles.matInfo}>
                <View style={styles.nameLine}>
                  <Text style={styles.matName}>{mat.name}</Text>
                  {mat.isCustom && (
                    <TouchableOpacity
                      onPress={() => onRemoveCustomMaterial(mat.id)}
                      style={styles.deleteBtn}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                      <Ionicons name="trash-outline" size={14} color={theme.lossText} />
                    </TouchableOpacity>
                  )}
                </View>
                <Text style={styles.matLoss}>
                  {mat.lossDb} dB c/u{count > 0 ? ` · Subtotal: −${subtotal.toFixed(1)} dB` : ''}
                </Text>
              </View>

              <View style={styles.counter}>
                <TouchableOpacity
                  onPress={() => onAdjustCount(mat.id, -1)}
                  disabled={count === 0}
                  style={[styles.counterBtn, count === 0 && styles.counterBtnDisabled]}
                >
                  <Ionicons
                    name="remove"
                    size={16}
                    color={count === 0 ? theme.textMuted : theme.textPrimary}
                  />
                </TouchableOpacity>
                <Text style={styles.countText}>{count}</Text>
                <TouchableOpacity
                  onPress={() => onAdjustCount(mat.id, 1)}
                  style={[styles.counterBtn, styles.counterBtnPlus]}
                >
                  <Ionicons name="add" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.addToggleBtn}
          onPress={() => {
            setShowAddForm((prev) => !prev);
            setFormError(null);
          }}
        >
          <Ionicons
            name={showAddForm ? 'chevron-up-outline' : 'add-circle-outline'}
            size={16}
            color={theme.accent}
          />
          <Text style={styles.addToggleText}>
            {showAddForm ? 'Ocultar formulario' : 'Agregar material personalizado'}
          </Text>
        </TouchableOpacity>

        {totalLossDb > 0 && (
          <TouchableOpacity style={styles.clearBtn} onPress={onResetObstacles}>
            <Ionicons name="refresh-outline" size={14} color={theme.textSecondary} />
            <Text style={styles.clearBtnText}>Limpiar</Text>
          </TouchableOpacity>
        )}
      </View>

      {showAddForm && (
        <View style={styles.customForm}>
          <Text style={styles.formHeading}>Nuevo Material (persistente offline)</Text>
          <View style={styles.formInputsRow}>
            <TextInput
              style={[styles.input, styles.nameInput]}
              placeholder="Ej: Vidrio blindado"
              placeholderTextColor={theme.textMuted}
              value={newName}
              onChangeText={setNewName}
            />
            <TextInput
              style={[styles.input, styles.lossInput]}
              placeholder="dB"
              placeholderTextColor={theme.textMuted}
              keyboardType="decimal-pad"
              value={newLossText}
              onChangeText={setNewLossText}
            />
          </View>
          {formError && <Text style={styles.errorText}>{formError}</Text>}
          <TouchableOpacity style={styles.saveMatBtn} onPress={handleCreateMaterial}>
            <Ionicons name="checkmark-outline" size={16} color="#FFFFFF" />
            <Text style={styles.saveMatBtnText}>Guardar material</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
