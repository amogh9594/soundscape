import React, { useCallback, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Glass } from './Glass';
import { colors, fonts, radii } from '../theme';

interface SimSliderProps {
  progress: number;
  onChange: (progress: number) => void;
  mode: 'gps' | 'sim';
  onUseGps: () => void;
  disabled?: boolean;
}

export function SimSlider({ progress, onChange, mode, onUseGps, disabled }: SimSliderProps) {
  const [width, setWidth] = useState(0);
  const widthRef = useRef(0);

  const update = useCallback(
    (x: number) => {
      const w = widthRef.current;
      if (!w) return;
      onChange(Math.min(1, Math.max(0, x / w)));
    },
    [onChange],
  );

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) => update(event.nativeEvent.locationX),
      onPanResponderMove: (event) => update(event.nativeEvent.locationX),
    }),
  ).current;

  if (disabled) return null;

  return (
    <Glass radius={radii.pill} style={styles.wrap} padded>
      <View style={styles.headerRow}>
        <Text style={styles.label}>Simulate walk</Text>
        <Pressable onPress={onUseGps} style={[styles.modeChip, mode === 'gps' && styles.modeChipOn]}>
          <Text style={[styles.modeText, mode === 'gps' && styles.modeTextOn]}>
            {mode === 'gps' ? 'Live GPS' : 'Demo route'}
          </Text>
        </Pressable>
      </View>
      <View
        style={styles.track}
        onLayout={(e) => {
          widthRef.current = e.nativeEvent.layout.width;
          setWidth(e.nativeEvent.layout.width);
        }}
        {...responder.panHandlers}
      >
        <View style={styles.trackBg} />
        <View style={[styles.trackFill, { width: Math.max(0, progress * width) }]}>
          <LinearGradient
            colors={[colors.cyan, colors.violet]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFillObject}
          />
        </View>
        <View style={[styles.thumb, { left: Math.max(0, progress * width - 9) }]} />
      </View>
      <Text style={styles.hint}>
        Drag to walk the street. Notes fade in at 25m and hit full volume at 5m.
      </Text>
    </Glass>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: colors.text, fontFamily: fonts.medium, fontSize: 12 },
  modeChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  modeChipOn: { backgroundColor: 'rgba(52,211,153,0.18)', borderColor: 'rgba(52,211,153,0.5)' },
  modeText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 10.5 },
  modeTextOn: { color: colors.success },
  track: { height: 26, justifyContent: 'center', marginTop: 8 },
  trackBg: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
    position: 'absolute',
    left: 0,
    right: 0,
  },
  trackFill: { height: 4, borderRadius: 2, overflow: 'hidden' },
  thumb: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    shadowColor: colors.cyan,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  hint: { color: colors.muted, fontFamily: fonts.regular, fontSize: 10, marginTop: 6 },
});
