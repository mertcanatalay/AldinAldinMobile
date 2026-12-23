import { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useTheme } from '@/theme';
import { ProductImage } from './ProductImage';

interface Props {
  images: string[];
  accessibilityLabel: string;
}

/** Ürün görselleri: yatay kaydırmalı, ilk görsel kapak; birden fazla görselde sayfa noktaları gösterilir */
export function ProductGallery({ images, accessibilityLabel }: Props) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const [index, setIndex] = useState(0);

  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={images.length > 1}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {images.map((uri, i) => (
          <ProductImage
            key={uri}
            uri={uri}
            rounded={0}
            style={{ width, aspectRatio: 1 }}
            accessibilityLabel={`${accessibilityLabel} görsel ${i + 1} / ${images.length}`}
          />
        ))}
      </ScrollView>
      {images.length > 1 && (
        <View style={{ position: 'absolute', bottom: 12, alignSelf: 'center', flexDirection: 'row', gap: 6 }}>
          {images.map((uri, i) => (
            <View
              key={uri}
              style={{ width: i === index ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === index ? colors.primary : 'rgba(255,255,255,0.8)' }}
            />
          ))}
        </View>
      )}
    </View>
  );
}
