import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router'; //
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '@/constants/Configs';

export default function AddCourtScreen() {
  const router = useRouter();
  const params = useLocalSearchParams(); // Nhận venueId từ trang Venues truyền sang
  
  const [loading, setLoading] = useState(false);
  const [venues, setVenues] = useState<any[]>([]);

  // Form State
  const [selectedVenue, setSelectedVenue] = useState<string>('');
  const [courtCode, setCourtCode] = useState('');
  const [price, setPrice] = useState('60000');
  const [type, setType] = useState('Thảm PVC');

  useEffect(() => {
    // Nếu có venueId truyền từ params, ưu tiên sử dụng ngay
    if (params.venueId) {
      setSelectedVenue(params.venueId as string);
    }
    fetchMyVenues();
  }, [params.venueId]);

  const fetchMyVenues = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${BASE_URL}/api/venues/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVenues(response.data);
      
      // Nếu không đi từ nút "Thêm sân nhỏ" (không có params), chọn cơ sở đầu tiên làm mặc định
      if (!params.venueId && response.data.length > 0) {
        setSelectedVenue(response.data[0]._id);
      }
    } catch (error) {
      console.error("Lỗi lấy danh sách cơ sở:", error);
    }
  };

  const handleAddCourt = async () => {
    if (!courtCode || !price || !selectedVenue) {
      return Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      await axios.post(`${BASE_URL}/api/owner/courts`, {
        venueId: selectedVenue,
        code: courtCode,
        type: type,
        pricePerHour: Number(price)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      Alert.alert('Thành công', 'Đã thêm sân mới vào cơ sở');
      router.back(); // Quay lại trang trước đó
    } catch (error: any) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể thêm sân');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {params.venueName ? `Thêm sân cho ${params.venueName}` : 'Thêm Sân Mới'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Cơ sở đã chọn</Text>
        <View style={styles.venuePicker}>
          {venues.map((v) => (
            <TouchableOpacity 
              key={v._id} 
              style={[
                styles.venueOption, 
                selectedVenue === v._id && styles.venueSelected,
                params.venueId && selectedVenue !== v._id && { opacity: 0.5 } // Làm mờ các option không được chọn[cite: 5]
              ]}
              onPress={() => setSelectedVenue(v._id)}
              disabled={!!params.venueId} // Khóa chọn cơ sở khác nếu đã đi từ trang Venues cụ thể[cite: 5]
            >
              <Text style={[styles.venueText, selectedVenue === v._id && styles.venueTextActive]}>
                {v.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Mã/Tên sân (Ví dụ: Sân 01)</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Nhập tên sân..." 
          value={courtCode} 
          onChangeText={setCourtCode} 
        />

        <Text style={styles.label}>Loại sân/Thảm</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ví dụ: Thảm PVC, Thảm gỗ..." 
          value={type} 
          onChangeText={setType} 
        />

        <Text style={styles.label}>Giá thuê mặc định (VNĐ/giờ)</Text>
        <TextInput 
          style={styles.input} 
          placeholder="60000" 
          keyboardType="numeric"
          value={price} 
          onChangeText={setPrice} 
        />

        <TouchableOpacity style={styles.submitBtn} onPress={handleAddCourt} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Xác nhận thêm sân</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  content: { padding: 20 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#666', marginBottom: 10, marginTop: 15 },
  input: { backgroundColor: '#f5f6f8', borderRadius: 12, padding: 15, fontSize: 15 },
  venuePicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  venueOption: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f0f0f0' },
  venueSelected: { backgroundColor: '#005baa' },
  venueText: { fontSize: 13, color: '#666' },
  venueTextActive: { color: '#fff', fontWeight: 'bold' },
  submitBtn: { backgroundColor: '#005baa', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 40 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});