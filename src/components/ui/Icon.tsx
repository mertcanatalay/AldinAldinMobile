import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import { useTheme, type ColorPalette } from '@/theme';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

interface Props {
  name: IconName;
  size?: number;
  color?: keyof ColorPalette;
}

/** Tasarımdaki Material Symbols ikonları (aynı adlar, alt çizgi yerine tire) */
export function Icon({ name, size = 20, color = 'onSurface' }: Props) {
  const { colors } = useTheme();
  return <MaterialIcons name={name} size={size} color={colors[color]} />;
}
