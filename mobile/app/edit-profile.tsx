import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export default function EditProfileScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(''); // Email thường không cho đổi nên chỉ để hiển thị
  const [loading, setLoading] = useState(false);

  const BASE_URL = 'http://10.0.2.2:4000'; // Đổi IP Wifi của bạn

  useEffect(() => {
    // Kéo dữ liệu cũ từ bộ nhớ lên form
    const loadData = async () => {
      const userInfo = await AsyncStorage.getItem('userInfo');
      if (userInfo) {
        const user = JSON.parse(userInfo);
        setName(user.name || '');
        setPhone(user.phone || '');
        setEmail(user.email || '');
      }
    };
    loadData();
  }, []);

  const handleSave = async () => {
    if (!name) {
      Alert.alert('Lỗi', 'Tên không được để trống!');
      return;
    }
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.put(`${BASE_URL}/api/auth/profile`, { name, phone }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Lưu lại thông tin mới vào máy để trang Profile tự cập nhật
      await AsyncStorage.setItem('userInfo', JSON.stringify(response.data.user));

      Alert.alert('Thành công', 'Đã cập nhật thông tin cá nhân!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể lưu thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chỉnh sửa thông tin</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Email (Không thể thay đổi)</Text>
        <View style={[styles.inputGroup, { backgroundColor: '#e9ecef' }]}>
          <Ionicons name="mail" size={20} color="#aaa" style={styles.icon} />
          <TextInput style={[styles.input, { color: '#888' }]} value={email} editable={false} />
        </View>

        <Text style={styles.label}>Họ và Tên</Text>
        <View style={styles.inputGroup}>
          <Ionicons name="person" size={20} color="#888" style={styles.icon} />
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nhập họ và tên" />
        </View>

        <Text style={styles.label}>Số điện thoại</Text>
        <View style={styles.inputGroup}>
          <Ionicons name="call" size={20} color="#888" style={styles.icon} />
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="Nhập số điện thoại" keyboardType="phone-pad" />
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Lưu Thay Đổi</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  backBtn: { width: 40, height: 40, justifyContent: 'center', borderRadius: 20, backgroundColor: '#f5f5f5', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  form: { padding: 20 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginBottom: 8, marginLeft: 5 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9f9f9', borderRadius: 12, paddingHorizontal: 15, height: 55, marginBottom: 20, borderWidth: 1, borderColor: '#eee' },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: '#333' },
  btn: { backgroundColor: '#3deb98', height: 55, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});