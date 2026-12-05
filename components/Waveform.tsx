import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../theme';

interface BarProps {
  index: number;
  active: boolean;
  amp: { value: number };
  color: string;
  maxHeight: number;
}

function Bar({ index, active, amp, color, maxHeight }: BarProps) {
  const wave = useSharedValue(0.25);

  useEffect(() => {
    if (active) {
      const duration = 320 + (index % 6) * 70;
      wave.value = withRepeat(
        withSequence(
          withTiming(1, { duration, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.2, { duration, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        true,
      );
    } else {
      cancelAnimation(wave);
      wave.value = withTiming(0.22, { duration: 260 });
    }
  }, [active, index, wave]);

  const style = useAnimatedStyle(() => ({
    height: 3 + wave.value * (4 + amp.value * maxHeight),
    opacity: 0.45 + wave.value * 0.55,
  }));

  return <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />;
}

interface WaveformProps {
  level?: number;
  active?: boolean;
  bars?: number;
  color?: string;
  maxHeight?: number;
  width?: number;
}

export function Waveform({
  level = 0.5,
  active = true,
  bars = 22,
  color = colors.cyan,
  maxHeight = 20,
  width = 2,
}: WaveformProps) {
  const amp = useSharedValue(level);

  useEffect(() => {
    amp.value = withTiming(Math.min(1, Math.max(0, level)), { duration: 220 });
  }, [level, amp]);

  const indexes = useMemo(() => Array.from({ length: bars }, (_, i) => i), [bars]);

  return (
    <View style={styles.row}>
      {indexes.map((i) => (
        <Bar key={i} index={i} active={active} amp={amp} color={color} maxHeight={maxHeight} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    gap: 3,
  },
  bar: {
    width: 2,
    borderRadius: 2,
  },
});
