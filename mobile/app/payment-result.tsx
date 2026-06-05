import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function PaymentResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isSuccess = params.resultCode === '0';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={[styles.iconBg, isSuccess ? styles.bgSuccess : styles.bgFail]}>
          <Ionicons 
            name={isSuccess ? "checkmark-circle" : "close-circle"} 
            size={80} 
            color={isSuccess ? "#3deb98" : "#e74c3c"} 
          />
        </View>
        
        <Text style={styles.title}>
          {isSuccess ? 'Thanh Toán Thành Công!' : 'Giao Dịch Thất Bại'}
        </Text>
        
        <Text style={styles.message}>
          {isSuccess 
            ? 'Cảm ơn bạn. Đơn hàng của bạn đã được hệ thống xác nhận.' 
            : 'Giao dịch bị hủy hoặc có lỗi xảy ra. Vui lòng thử lại.'}
        </Text>

        <TouchableOpacity 
          style={[styles.button, !isSuccess && { backgroundColor: '#e74c3c' }]}
          onPress={() => {
            // SỬA ĐỔI: Nếu thành công, về xem lịch sử đặt sân[cite: 7]
            // Nếu thất bại, quay lại trang khám phá để đặt lại
            isSuccess ? router.replace('/(tabs)/profile') : router.replace('/explore');
          }}
        >
          <Text style={styles.buttonText}>
            {isSuccess ? 'Xem lịch sử đặt sân' : 'Quay lại đặt sân'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fcfcfc', justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { backgroundColor: '#fff', width: '100%', padding: 30, borderRadius: 20, alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  iconBg: { width: 120, height: 120, borderRadius: 60, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  bgSuccess: { backgroundColor: '#eafff3' },
  bgFail: { backgroundColor: '#fdecea' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#222', marginBottom: 10, textAlign: 'center' },
  message: { fontSize: 15, color: '#666', textAlign: 'center', marginBottom: 30, lineHeight: 22 },
  button: { backgroundColor: '#3deb98', paddingVertical: 14, paddingHorizontal: 30, borderRadius: 25, width: '100%', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});