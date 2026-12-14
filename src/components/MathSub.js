import React from 'react';
import { Text, StyleSheet } from 'react-native';

/**
 * Componente reutilizable para renderizar notación matemática con subíndices reales
 * (ej.: Pt, Gt, Gr, Gamp, L0, Lcable TX, Srx, log10) sin guiones bajos tipo código.
 * Se puede anidar directamente dentro de cualquier <Text>.
 */
export default function MathSub({ base, sub, subSize = 9, style, subStyle }) {
  return (
    <Text style={style}>
      {base}
      <Text style={[styles.sub, { fontSize: subSize }, subStyle]}>{sub}</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  sub: {
    fontWeight: '700',
  },
});
