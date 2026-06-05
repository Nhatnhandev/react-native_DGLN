import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '@/constants/Configs';

export default function EditCourtPriceScreen() {
  const router = useRouter();
  const { courtId, currentPrice } = useLocalSearchParams();
  
  const [basePrice, setBasePrice] = useState(currentPrice?.toString() || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State cho giờ cao điểm
  const [peakHours, setPeakHours] = useState<any[]>([]);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<'start' | 'end'>('start');
  const [tempStartTime, setTempStartTime] = useState(new Date());
  const [tempEndTime, setTempEndTime] = useState(new Date());

  const handleSave = async () => {
    if (!basePrice) return Alert.alert('Lỗi', 'Vui lòng nhập giá cơ bản');
    
    setIsSubmitting(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      await axios.put(`${BASE_URL}/api/owner/courts/${courtId}/pricing`, {
        pricePerHour: Number(basePrice),
        peakPrices: peakHours // Gửi mảng giá cao điểm lên server
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      Alert.alert('Thành công', 'Đã cập nhật bảng giá mới');
      router.back();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu thông tin giá');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addPeakHour = () => {
    const newPeak = {
      startTime: tempStartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      endTime: tempEndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      price: Number(basePrice) + 20000 // Mặc định cộng thêm 20k cho giờ cao điểm
    };
    setPeakHours([...peakHours, newPeak]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cấu hình giá sân</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.label}>Giá thuê cơ bản (đ/giờ)</Text>
        <TextInput 
          style={styles.input}
          keyboardType="numeric"
          value={basePrice}
          onChangeText={setBasePrice}
          placeholder="Ví dụ: 60000"
        />

        <View style={styles.sectionDivider} />

        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Giờ cao điểm (Peak Hours)</Text>
          <TouchableOpacity onPress={addPeakHour} style={styles.addBtn}>
            <Ionicons name="add-circle" size={20} color="#005baa" />
            <Text style={styles.addBtnText}>Thêm khung giờ</Text>
          </TouchableOpacity>
        </View>

        {peakHours.map((item, index) => (
          <View key={index} style={styles.peakCard}>
            <Ionicons name="time" size={20} color="#f39c12" />
            <Text style={styles.peakTime}>{item.startTime} - {item.endTime}</Text>
            <TextInput 
              style={styles.peakInput}
              keyboardType="numeric"
              defaultValue={item.price.toString()}
              onChangeText={(val) => {
                const newPeaks = [...peakHours];
                newPeaks[index].price = Number(val);
                setPeakHours(newPeaks);
              }}
            />
            <TouchableOpacity onPress={() => setPeakHours(peakHours.filter((_, i) => i !== index))}>
              <Ionicons name="trash" size={20} color="#e74c3c" />
            </TouchableOpacity>
          </View>
        ))}

        <Text style={styles.helpText}>
          * Giờ cao điểm sẽ áp dụng mức giá riêng biệt thay vì giá cơ bản.
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={isSubmitting}>
          {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Lưu thay đổi</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  content: { padding: 20 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#666', marginBottom: 10 },
  input: { backgroundColor: '#f5f6f8', borderRadius: 12, padding: 15, fontSize: 16, fontWeight: 'bold', color: '#005baa' },
  sectionDivider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 25 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  addBtn: { flexDirection: 'row', alignItems: 'center' },
  addBtnText: { color: '#005baa', marginLeft: 5, fontWeight: 'bold' },
  peakCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#f0f0f0', padding: 12, borderRadius: 12, marginBottom: 10 },
  peakTime: { flex: 1, marginLeft: 10, fontWeight: 'bold', color: '#333' },
  peakInput: { width: 80, backgroundColor: '#f9f9f9', textAlign: 'center', borderRadius: 8, padding: 5, marginRight: 10, fontWeight: 'bold' },
  helpText: { fontSize: 12, color: '#999', marginTop: 15, fontStyle: 'italic' },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  saveBtn: { backgroundColor: '#005baa', padding: 16, borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});