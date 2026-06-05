import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, SafeAreaView, ScrollView } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

export default function RegisterScreen() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  const BASE_URL = 'http://10.0.2.2:4000';

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) {
      Alert.alert('Lỗi', 'Vui lòng điền đủ các thông tin bắt buộc.');
      return;
    }

    try {
      // Gửi yêu cầu đăng ký lên Backend
      await axios.post(`${BASE_URL}/api/auth/register`, form);
      
      Alert.alert('Thành công', 'Tạo tài khoản thành công!', [
        { text: 'Đăng nhập ngay', onPress: () => router.replace('/login') }
      ]);
    } catch (error: any) {
      Alert.alert('Lỗi đăng ký', error.response?.data?.message || 'Không thể tạo tài khoản.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={styles.title}>Đăng ký</Text>
        <Text style={styles.subtitle}>Tạo tài khoản để bắt đầu trải nghiệm</Text>

        <View style={styles.inputGroup}>
          <Ionicons name="person-outline" size={20} color="#888" style={styles.icon} />
          <TextInput 
            style={styles.input} 
            placeholder="Họ và tên" 
            value={form.name} 
            onChangeText={(t) => setForm({...form, name: t})} 
          />
        </View>

        <View style={styles.inputGroup}>
          <Ionicons name="mail-outline" size={20} color="#888" style={styles.icon} />
          <TextInput 
            style={styles.input} 
            placeholder="Email" 
            autoCapitalize="none"
            value={form.email} 
            onChangeText={(t) => setForm({...form, email: t})} 
          />
        </View>

        <View style={styles.inputGroup}>
          <Ionicons name="call-outline" size={20} color="#888" style={styles.icon} />
          <TextInput 
            style={styles.input} 
            placeholder="Số điện thoại" 
            keyboardType="phone-pad"
            value={form.phone} 
            onChangeText={(t) => setForm({...form, phone: t})} 
          />
        </View>

        <View style={styles.inputGroup}>
          <Ionicons name="lock-closed-outline" size={20} color="#888" style={styles.icon} />
          <TextInput 
            style={styles.input} 
            placeholder="Mật khẩu" 
            secureTextEntry 
            value={form.password} 
            onChangeText={(t) => setForm({...form, password: t})} 
          />
        </View>

        <TouchableOpacity style={styles.registerBtn} onPress={handleRegister}>
          <Text style={styles.registerBtnText}>Tạo tài khoản</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fcfcfc' },
  content: { padding: 30 },
  backBtn: { marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#222' },
  subtitle: { fontSize: 16, color: '#777', marginBottom: 30 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0f2f5', borderRadius: 16, paddingHorizontal: 15, height: 55, marginBottom: 15 },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15 },
  registerBtn: { backgroundColor: '#3deb98', height: 55, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  registerBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});