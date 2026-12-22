import { Image, type ImageProps } from 'expo-image';
import { resolveImage } from '@/lib/image';
import { radius, useTheme } from '@/theme';

interface Props extends Omit<ImageProps, 'source'> {
  uri?: string | null;
  rounded?: number;
}

export function ProductImage({ uri, rounded = radius.md, style, ...rest }: Props) {
  const { colors } = useTheme();
  return (
    <Image
      source={resolveImage(uri)}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk"
      style={[{ backgroundColor: colors.surfaceContainerLow, borderRadius: rounded }, style]}
      {...rest}
    />
  );
}
