import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  
  // State quản lý 2 bước
  const [step, setStep] = useState(1); // Bước 1: Nhập Email, Bước 2: Nhập OTP & Pass mới
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const BASE_URL = 'http://10.0.2.2:4000'; // Đổi IP nếu cần

  // HÀM BƯỚC 1: GỬI OTP
  const handleSendOtp = async () => {
    if (!email) {
      Alert.alert('Lỗi', 'Vui lòng nhập email của bạn!');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${BASE_URL}/api/auth/forgot-password`, { email });
      Alert.alert('Thành công', 'Mã OTP đã được gửi đến email của bạn.');
      setStep(2); // Chuyển sang bước 2
    } catch (error: any) {
      console.log("CHI TIẾT LỖI GỬI MAIL:", error.response?.data || error.message); // In ra Terminal của Expo
      
      // Ép hiện luôn lỗi gốc lên màn hình điện thoại
      Alert.alert(
        'Lỗi hệ thống', 
        error.response?.data?.message || error.message || 'Lỗi không xác định'
      );
    } finally {
      setLoading(false);
    }
  };

  // HÀM BƯỚC 2: XÁC NHẬN ĐỔI MẬT KHẨU
  const handleResetPassword = async () => {
    if (!otp || !newPassword) {
      Alert.alert('Lỗi', 'Vui lòng nhập mã OTP và mật khẩu mới!');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${BASE_URL}/api/auth/reset-password`, { email, otp, newPassword });
      Alert.alert('Thành công', 'Đổi mật khẩu thành công! Vui lòng đăng nhập lại.', [
        { text: 'Đăng nhập', onPress: () => router.replace('/login' as any) }
      ]);
    } catch (error: any) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Mã OTP sai hoặc đã hết hạn.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.content}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>

        <Text style={styles.title}>Quên Mật Khẩu</Text>
        <Text style={styles.subtitle}>
          {step === 1 ? 'Nhập email của bạn để nhận mã khôi phục.' : 'Nhập mã OTP đã nhận và mật khẩu mới.'}
        </Text>

        {step === 1 ? (
          // --- GIAO DIỆN BƯỚC 1 ---
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Ionicons name="mail-outline" size={20} color="#888" style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="Email đã đăng ký" 
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleSendOtp} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Gửi Mã OTP</Text>}
            </TouchableOpacity>
          </View>
        ) : (
          // --- GIAO DIỆN BƯỚC 2 ---
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Ionicons name="key-outline" size={20} color="#888" style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="Mã OTP (6 số)" 
                keyboardType="number-pad"
                value={otp}
                onChangeText={setOtp}
              />
            </View>

            <View style={styles.inputGroup}>
              <Ionicons name="lock-closed-outline" size={20} color="#888" style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="Mật khẩu mới" 
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleResetPassword} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Đặt Lại Mật Khẩu</Text>}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fcfcfc' },
  content: { padding: 30, flex: 1, justifyContent: 'center' },
  backBtn: { position: 'absolute', top: 50, left: 30, width: 40, height: 40, backgroundColor: '#f0f2f5', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2e8b57', marginBottom: 10 },
  subtitle: { fontSize: 15, color: '#666', marginBottom: 30 },
  form: { width: '100%' },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0f2f5', borderRadius: 16, paddingHorizontal: 15, height: 55, marginBottom: 15 },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15 },
  btn: { backgroundColor: '#2e8b57', height: 55, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});