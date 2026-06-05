import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '@/constants/Configs'; // Sử dụng cấu hình tập trung

export default function OwnerVenuesScreen() {
  const router = useRouter();
  const [venues, setVenues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- STATE CHO POPUP THÊM CƠ SỞ MỚI ---
  const [showModal, setShowModal] = useState(false);
  const [newVenueName, setNewVenueName] = useState('');
  const [newVenueAddress, setNewVenueAddress] = useState('');

  useEffect(() => {
    fetchMyVenues();
  }, []);

  const fetchMyVenues = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${BASE_URL}/api/venues/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVenues(response.data);
    } catch (error) {
      console.log('Lỗi tải danh sách cơ sở:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVenue = async () => {
    if (!newVenueName || !newVenueAddress) {
      Alert.alert('Lỗi', 'Vui lòng nhập Tên và Địa chỉ cơ sở!');
      return;
    }
    setIsSubmitting(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      await axios.post(`${BASE_URL}/api/venues`, 
        { name: newVenueName, address: newVenueAddress },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      Alert.alert('Thành công', 'Đã tạo Cơ sở mới! Vui lòng chờ Admin duyệt.');
      setShowModal(false);
      setNewVenueName('');
      setNewVenueAddress('');
      fetchMyVenues(); 
    } catch (error: any) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể tạo cơ sở.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderVenueItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.venueName}>{item.name}</Text>
        
        {/* TÍNH NĂNG MỚI: Điều hướng sang màn hình thêm sân kèm tham số cơ sở */}
        <TouchableOpacity 
          style={styles.addCourtBtn} 
          onPress={() => router.push({
            pathname: '/add-court' as any,
            params: { venueId: item._id, venueName: item.name } 
          })}
        >
          <Ionicons name="add-circle" size={16} color="#fff" />
          <Text style={styles.addCourtText}>Thêm sân nhỏ</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.cardBody}>
        <Ionicons name="location" size={16} color="#777" />
        <Text style={styles.venueAddress} numberOfLines={2}>{item.address}</Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.statusText}>
          Trạng thái: <Text style={{ color: item.status === 'active' ? '#3deb98' : '#f39c12', fontWeight: 'bold' }}>
            {item.status === 'active' ? 'Đã Duyệt' : 'Chờ Duyệt'}
          </Text>
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cơ sở của tôi</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* DANH SÁCH */}
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#3deb98" /></View>
      ) : (
        <FlatList
          data={venues}
          keyExtractor={(item) => item._id}
          renderItem={renderVenueItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="business" size={60} color="#ccc" />
              <Text style={styles.emptyText}>Bạn chưa có Cơ sở nào.</Text>
            </View>
          }
        />
      )}

      {/* NÚT THÊM NỔI TẠI GÓC DƯỚI */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowModal(true)}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>

      {/* POPUP THÊM CƠ SỞ */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Đăng ký Cơ sở mới</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Tên cơ sở (Ví dụ: Sân Cầu Lông DGLN)</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Nhập tên cơ sở..." 
              value={newVenueName} 
              onChangeText={setNewVenueName} 
            />

            <Text style={styles.label}>Địa chỉ cụ thể</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Nhập địa chỉ..." 
              value={newVenueAddress} 
              onChangeText={setNewVenueAddress} 
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleCreateVenue} disabled={isSubmitting}>
              {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Gửi Đăng Ký</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 15, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  venueName: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', flex: 1 },
  addCourtBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#3deb98', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  addCourtText: { color: '#fff', fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
  cardBody: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  venueAddress: { fontSize: 14, color: '#7f8c8d', marginLeft: 6, flex: 1 },
  cardFooter: { borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 10 },
  statusText: { fontSize: 13, color: '#555' },

  emptyBox: { alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 10 },

  fab: { position: 'absolute', bottom: 30, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#A50064', justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginBottom: 8 },
  input: { backgroundColor: '#f5f6f8', borderRadius: 12, paddingHorizontal: 15, height: 50, marginBottom: 15 },
  submitBtn: { backgroundColor: '#3deb98', height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});