import React from 'react';
import Svg, { Path } from 'react-native-svg';

export type IconName =
  | 'mic'
  | 'play'
  | 'pause'
  | 'heart'
  | 'headphones'
  | 'spark'
  | 'compass'
  | 'passport'
  | 'close'
  | 'chevron'
  | 'stop'
  | 'trash'
  | 'pin'
  | 'walk'
  | 'location'
  | 'wave';

const PATHS: Record<IconName, string[]> = {
  mic: [
    'M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z',
    'M19 10v1a7 7 0 0 1-14 0v-1',
    'M12 18v4',
    'M8 22h8',
  ],
  play: ['M8 4.5v15l12-7.5-12-7.5z'],
  pause: ['M9 4v16', 'M15 4v16'],
  heart: [
    'M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21l8.8-8a5.2 5.2 0 0 0 0-7.4z',
  ],
  headphones: [
    'M3 18v-6a9 9 0 0 1 18 0v6',
    'M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z',
    'M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z',
  ],
  spark: [
    'M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 2.5z',
    'M18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z',
  ],
  compass: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M16 8l-2.4 5.6L8 16l2.4-5.6L16 8z'],
  passport: [
    'M5 3h11l3 3v15H5z',
    'M9 8h6',
    'M9 12h6',
    'M9 16h4',
  ],
  close: ['M18 6L6 18', 'M6 6l12 12'],
  chevron: ['M9 18l6-6-6-6'],
  stop: ['M7 7h10v10H7z'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  pin: ['M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  walk: [
    'M13 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
    'M12.5 8.5L10 13l2.5 2.5V22',
    'M10 13l-3 3',
    'M12.5 8.5l3.5 2.5 2 4',
  ],
  location: ['M12 2v3', 'M12 19v3', 'M2 12h3', 'M19 12h3', 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z'],
  wave: ['M4 12v2', 'M8 8v8', 'M12 5v14', 'M16 9v6', 'M20 11v2'],
};

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, color = '#FFFFFF', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {PATHS[name].map((d, index) => (
        <Path
          key={`${name}-${index}`}
          d={d}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}
