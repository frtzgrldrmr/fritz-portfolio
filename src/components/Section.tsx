import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { width: '100%', maxWidth: 1080, alignSelf: 'center', paddingHorizontal: 22, paddingVertical: 42 },
  eyebrow: { color: '#5eead4', fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 },
  title: { color: '#ffffff', fontSize: 32, fontWeight: '900', marginBottom: 22 },
});
