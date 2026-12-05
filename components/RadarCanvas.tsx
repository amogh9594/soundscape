import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { LatLng, SoundNote } from '../types';
import { metersFrom } from '../utils/geo';
import { colors } from '../theme';
import { SoundBloom } from './SoundBloom';

const RINGS_M = [50, 150, 300];
const MAX_RADIUS_M = 300;

interface RadarCanvasProps {
  size: number;
  notes: SoundNote[];
  user: LatLng;
  origin: LatLng;
  activeId?: string | null;
  onPressNote: (note: SoundNote) => void;
}

export function RadarCanvas({ size, notes, user, origin, activeId, onPressNote }: RadarCanvasProps) {
  const inner = size / 2 - 14;
  const center = size / 2;

  const sweep = useSharedValue(0);
  useEffect(() => {
    sweep.value = withRepeat(withTiming(360, { duration: 11000, easing: Easing.linear }), -1, false);
  }, [sweep]);

  const sweepStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${sweep.value}deg` }] }));

  const blooms = useMemo(() => {
    return notes
      .map((note) => {
        const { east, north } = metersFrom(origin, { latitude: note.lat, longitude: note.lng });
        const dist = Math.sqrt(east * east + north * north);
        const scale = dist > MAX_RADIUS_M ? MAX_RADIUS_M / dist : 1;
        return {
          note,
          x: center + (east * scale * inner) / MAX_RADIUS_M,
          y: center - (north * scale * inner) / MAX_RADIUS_M,
        };
      })
      .sort((a, b) => a.y - b.y);
  }, [notes, origin, center, inner]);

  const userPos = useMemo(() => {
    const { east, north } = metersFrom(origin, user);
    const dist = Math.sqrt(east * east + north * north);
    const scale = dist > MAX_RADIUS_M ? MAX_RADIUS_M / dist : 1;
    return {
      x: center + (east * scale * inner) / MAX_RADIUS_M,
      y: center - (north * scale * inner) / MAX_RADIUS_M,
    };
  }, [origin, user, center, inner]);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle cx={center} cy={center} r={inner + 10} fill="#070B16" />
        {RINGS_M.map((m, index) => {
          const r = (m / MAX_RADIUS_M) * inner;
          return (
            <G key={m}>
              <Circle
                cx={center}
                cy={center}
                r={r}
                stroke={index === 0 ? 'rgba(56,189,248,0.28)' : 'rgba(255,255,255,0.10)'}
                strokeWidth={1}
                fill="none"
              />
              <SvgText
                x={center + 4}
                y={center - r - 5}
                fill="rgba(148,163,184,0.75)"
                fontSize={9}
              >{`${m}m`}</SvgText>
            </G>
          );
        })}
        <Line x1={center - inner} y1={center} x2={center + inner} y2={center} stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
        <Line x1={center} y1={center - inner} x2={center} y2={center + inner} stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
      </Svg>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFillObject, sweepStyle]}>
        <View style={{ position: 'absolute', left: center, top: center - 1, width: inner, height: 2 }}>
          <LinearGradient
            colors={['rgba(56,189,248,0.55)', 'rgba(56,189,248,0.0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ flex: 1 }}
          />
        </View>
      </Animated.View>

      {blooms.map(({ note, x, y }) => (
        <View
          key={note.id}
          style={{ position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <SoundBloom
            size={note.category === 'ambient' ? 24 : note.category === 'secret' ? 20 : 30}
            active={note.id === activeId}
            onPress={() => onPressNote(note)}
          />
        </View>
      ))}

      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: userPos.x - 9, top: userPos.y - 9, width: 18, height: 18, alignItems: 'center', justifyContent: 'center' }}
      >
        <View style={styles.userHalo} />
        <View style={styles.userDot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  userHalo: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(56,189,248,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.35)',
  },
  userDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#E0F2FE',
    shadowColor: colors.cyan,
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
});
