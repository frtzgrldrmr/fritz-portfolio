import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderColor: 'rgba(148, 163, 184, 0.22)',
    borderWidth: 1,
    borderRadius: 24,
    padding: 20,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(18px)' } as any) : {}),
  },
});
