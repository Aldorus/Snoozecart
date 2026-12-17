import { View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Mask, Path, Rect, Stop } from 'react-native-svg';

import { Text } from '@/components/ui/text';

/** The app icon (assets/logo.svg): a sleeping cart on a blue tile. */
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024">
      <Defs>
        <LinearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3B82F6" />
          <Stop offset="1" stopColor="#1D4ED8" />
        </LinearGradient>
        <Mask id="moon">
          <Rect width="1024" height="1024" fill="#fff" />
          <Circle cx="572" cy="466" r="50" fill="#000" />
        </Mask>
      </Defs>
      <Rect width="1024" height="1024" rx="224" fill="url(#bg)" />
      <G transform="translate(512 512) scale(0.9) translate(-549 -451)">
        <G fill="none" stroke="#fff" strokeWidth={56} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M232 300 H300 L370 590 H700 L760 380 H330" />
          <Path d="M736 236 H796 L736 296 H796" strokeWidth={26} />
          <Path d="M826 166 H866 L826 206 H866" strokeWidth={20} />
        </G>
        <G fill="#fff">
          <Circle cx="400" cy="690" r="42" />
          <Circle cx="670" cy="690" r="42" />
          <Circle cx="545" cy="486" r="60" mask="url(#moon)" />
        </G>
      </G>
    </Svg>
  );
}

/** App mark next to the name, with an optional status line. */
export function Logo({ subtitle }: { subtitle?: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <LogoMark />
      <View className="flex-1">
        <Text className="text-2xl font-bold tracking-tight">Snoozecart</Text>
        {subtitle ? <Text variant="muted">{subtitle}</Text> : null}
      </View>
    </View>
  );
}
