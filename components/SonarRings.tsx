import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { colors } from '../theme';

interface RingProps {
  delay: number;
  color: string;
  baseSize: number;
  active: boolean;
}

function Ring({ delay, color, baseSize, active }: RingProps) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (active) {
      pulse.value = 0;
      pulse.value = withDelay(
        delay,
        withRepeat(withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }), -1, false),
      );
    } else {
      pulse.value = withTiming(0.2, { duration: 300 });
    }
  }, [active, delay, pulse]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 0.85 }],
    opacity: 0.55 * (1 - pulse.value),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ring,
        { width: baseSize, height: baseSize, borderRadius: baseSize / 2, borderColor: color },
        style,
      ]}
    />
  );
}

interface SonarRingsProps {
  size?: number;
  active?: boolean;
  color?: string;
  ringCount?: number;
}

export function SonarRings({ size = 140, active = true, color = colors.cyan, ringCount = 3 }: SonarRingsProps) {
  return (
    <View style={[styles.center, { width: size * 2, height: size * 2 }]} pointerEvents="none">
      {Array.from({ length: ringCount }).map((_, i) => (
        <Ring key={i} delay={i * 620} color={color} baseSize={size} active={active} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
  },
});
