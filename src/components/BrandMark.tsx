import { Image } from 'react-native';

const logo = require('../../assets/images/logo-mark.png');

/** AldinAldin logosu (çanta + onay işareti) */
export function BrandMark({ size = 40 }: { size?: number }) {
  return <Image source={logo} style={{ width: size, height: size }} resizeMode="contain" accessibilityIgnoresInvertColors />;
}
