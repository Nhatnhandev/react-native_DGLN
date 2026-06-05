import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  // Gốc vẫn ưu tiên vào (tabs) cho khách hàng
  initialRouteName: '(tabs)', 
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        {/* Ẩn header cho nhóm khách hàng */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        
        {/* Ẩn header cho nhóm chủ sân */}
        <Stack.Screen name="(owner-tabs)" options={{ headerShown: false }} />

        {/* CẬP NHẬT: Ẩn heade                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  r cho trang thêm sân để xóa chữ "add-court" */}
        <Stack.Screen 
          name="add-court" 
          options={{ 
            headerShown: false, // Tắt thanh tiêu đề mặc định
            presentation: 'modal' // Tùy chọn: Mở lên dạng trang đè (giống ảnh của bạn)
          }} 
        />
        <Stack.Screen 
          name="edit-court-price" 
          options={{ 
            headerShown: false, // Tắt thanh tiêu đề mặc định
            presentation: 'modal' // Tùy chọn: Mở lên dạng trang đè (giống ảnh của bạn)
          }} 
        />

        {/* Các màn hình khác */}
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}