import Toast, { BaseToast, ErrorToast, type ToastConfig } from 'react-native-toast-message';
import { lightColors } from '@/theme/colors';
import { fonts } from '@/theme/tokens';

export const toast = {
  success: (text1: string, text2?: string) => Toast.show({ type: 'success', text1, text2 }),
  error: (text1: string, text2?: string) => Toast.show({ type: 'error', text1, text2 }),
  info: (text1: string, text2?: string) => Toast.show({ type: 'info', text1, text2 }),
};

const text1Style = { fontFamily: fonts.title, fontSize: 14, color: lightColors.onSurface };
const text2Style = { fontFamily: fonts.body, fontSize: 13, color: lightColors.onSurfaceVariant };

export const toastConfig: ToastConfig = {
  success: (p) => <BaseToast {...p} style={{ borderLeftColor: lightColors.success }} text1Style={text1Style} text2Style={text2Style} text2NumberOfLines={2} />,
  info: (p) => <BaseToast {...p} style={{ borderLeftColor: lightColors.primary }} text1Style={text1Style} text2Style={text2Style} text2NumberOfLines={2} />,
  error: (p) => <ErrorToast {...p} style={{ borderLeftColor: lightColors.error }} text1Style={text1Style} text2Style={text2Style} text2NumberOfLines={3} />,
};
