import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Pressable, StyleSheet, View } from 'react-native';

const { width, height } = Dimensions.get('window');

function random(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export default function InteractiveBackground() {
  const pulse = useRef(new Animated.Value(0)).current;
  const tap = useRef(new Animated.Value(0)).current;

  const particles = useMemo(
    () => Array.from({ length: 34 }).map((_, i) => ({
      id: i,
      left: random(i + 2) * width,
      top: random(i + 11) * height,
      size: 2 + random(i + 24) * 5,
      opacity: 0.15 + random(i + 31) * 0.45,
    })),
    []
  );

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 5200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 5200, useNativeDriver: true }),
      ])
    ).start();
  }, [pulse]);

  const onPress = () => {
    tap.setValue(0);
    Animated.spring(tap, { toValue: 1, speed: 8, bounciness: 12, useNativeDriver: true }).start();
  };

  const orbScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.22] });
  const orbMove = pulse.interpolate({ inputRange: [0, 1], outputRange: [0, -26] });
  const rippleScale = tap.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1.7] });
  const rippleOpacity = tap.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0] });

  return (
    <Pressable onPress={onPress} style={StyleSheet.absoluteFill}>
      <View style={styles.base} />
      <Animated.View style={[styles.orb, styles.orbOne, { transform: [{ scale: orbScale }, { translateY: orbMove }] }]} />
      <Animated.View style={[styles.orb, styles.orbTwo, { transform: [{ scale: orbScale }] }]} />
      <Animated.View style={[styles.ripple, { opacity: rippleOpacity, transform: [{ scale: rippleScale }] }]} />
      {particles.map((p) => (
        <Animated.View key={p.id} style={[styles.particle, { left: p.left, top: p.top, width: p.size, height: p.size, opacity: p.opacity, transform: [{ translateY: orbMove }] }]} />
      ))}
      <View pointerEvents="none" style={styles.grid} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { ...StyleSheet.absoluteFillObject, backgroundColor: '#07111f' },
  orb: { position: 'absolute', borderRadius: 999, opacity: 0.45 },
  orbOne: { width: width * 0.8, height: width * 0.8, backgroundColor: '#2dd4bf', top: -120, right: -120 },
  orbTwo: { width: width * 0.65, height: width * 0.65, backgroundColor: '#8b5cf6', bottom: height * 0.1, left: -120 },
  particle: { position: 'absolute', borderRadius: 999, backgroundColor: '#e0f2fe' },
  ripple: { position: 'absolute', width: 280, height: 280, borderRadius: 999, borderWidth: 1, borderColor: '#67e8f9', top: height * 0.25, left: width * 0.5 - 140 },
  grid: { ...StyleSheet.absoluteFillObject, borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1 },
});
