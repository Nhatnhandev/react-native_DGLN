import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router'; // Thêm useRouter để điều hướng
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '@/constants/Configs'; // Sử dụng IP tập trung

export default function OwnerCourtsScreen() {
  const router = useRouter();
  const [courts, setCourts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchMyCourts();
    }, [])
  );

  const fetchMyCourts = async () => {
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${BASE_URL}/api/owner/my-courts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourts(response.data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải danh sách sân của bạn.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- TÍNH NĂNG 1: KHÓA/MỞ SÂN TRỰC TIẾP ---
  const toggleCourtStatus = async (courtId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'maintenance' ? 'active' : 'maintenance';
    const actionText = newStatus === 'maintenance' ? 'Tạm đóng để bảo trì' : 'Mở lại hoạt động';

    Alert.alert(
      'Xác nhận thay đổi',
      `Bạn có chắc chắn muốn ${actionText} cho sân này không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xác nhận',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('userToken');
              await axios.patch(`${BASE_URL}/api/owner/courts/${courtId}/status`, 
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
              );
              Alert.alert('Thành công', 'Đã cập nhật trạng thái sân.');
              fetchMyCourts(); // Refresh lại danh sách
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể cập nhật trạng thái. Vui lòng thử lại.');
            }
          }
        }
      ]
    );
  };

  const renderCourtItem = ({ item }: any) => {
    const isMaintenance = item.status === 'maintenance';

    return (
      <View style={styles.courtCard}>
        <View style={styles.cardHeader}>
          <View style={styles.headerTitleRow}>
            <Ionicons name="tennisball" size={18} color="#005baa" style={{ marginRight: 6 }} />
            <Text style={styles.courtCode}>Sân: {item.code}</Text>
          </View>
          <View style={[styles.statusBadge, isMaintenance ? styles.statusBad : styles.statusGood]}>
            <Text style={[isMaintenance ? styles.statusTextBad : styles.statusTextGood]}>
              {isMaintenance ? 'Bảo trì' : 'Đang hoạt động'}
            </Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.venueName}><Ionicons name="location" size={14} /> {item.venueId?.name}</Text>
          <Text style={styles.venueAddress} numberOfLines={1}>{item.venueId?.address}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Giá thuê:</Text>
            <Text style={styles.priceValue}>{item.pricePerHour?.toLocaleString('vi-VN')} đ/giờ</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          {/* TÍNH NĂNG 2: CHỈNH GIÁ & GIỜ CAO ĐIỂM */}
          <TouchableOpacity 
            style={[styles.actionBtn, styles.btnEdit]}
            onPress={() => router.push({
              pathname: '/edit-court-price' as any,
              params: { courtId: item._id, currentPrice: item.pricePerHour }
            })}
          >
            <Ionicons name="create-outline" size={16} color="#005baa" style={{ marginRight: 4 }} />
            <Text style={styles.btnEditText}>Chỉnh giá</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionBtn, styles.btnToggleStatus, isMaintenance && { backgroundColor: '#3deb98' }]}
            onPress={() => toggleCourtStatus(item._id, item.status)} // Gọi hàm xử lý status mới
          >
            <Ionicons name={isMaintenance ? "play-outline" : "pause-outline"} size={16} color="#fff" style={{ marginRight: 4 }} />
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>{isMaintenance ? 'Mở lại' : 'Tạm đóng'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quản Lý Danh Sách Sân</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/add-court' as any)}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#005baa" /></View>
      ) : courts.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons name="business" size={60} color="#ccc" />
          <Text style={styles.emptyText}>Bạn chưa sở hữu sân nào.</Text>
          <Text style={styles.emptySubText}>Hãy thêm cơ sở mới để bắt đầu kinh doanh.</Text>
        </View>
      ) : (
        <FlatList
          data={courts}
          keyExtractor={(item) => item._id}
          renderItem={renderCourtItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}
// Styles giữ nguyên như bản cũ của bạn...

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, backgroundColor: '#005baa', borderBottomLeftRadius: 15, borderBottomRightRadius: 15 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  addBtn: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 6, borderRadius: 10 },
  
  courtCard: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 15, padding: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#f0f0f0', paddingBottom: 10, marginBottom: 10 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  courtCode: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusGood: { backgroundColor: '#eafff3' },
  statusTextGood: { color: '#3deb98', fontSize: 12, fontWeight: 'bold' },
  statusBad: { backgroundColor: '#fff0f5' },
  statusTextBad: { color: '#e74c3c', fontSize: 12, fontWeight: 'bold' },

  cardBody: { marginBottom: 15 },
  venueName: { fontSize: 15, fontWeight: 'bold', color: '#555', marginBottom: 4 },
  venueAddress: { fontSize: 13, color: '#888', marginBottom: 10 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f9f9f9', padding: 10, borderRadius: 8 },
  priceLabel: { fontSize: 14, color: '#666', fontWeight: '500' },
  priceValue: { fontSize: 16, fontWeight: 'bold', color: '#005baa' },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  actionBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 10, borderRadius: 10 },
  btnEdit: { backgroundColor: '#e6f2ff', marginRight: 10 },
  btnEditText: { color: '#005baa', fontWeight: 'bold' },
  btnToggleStatus: { backgroundColor: '#e74c3c' },

  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#666', marginTop: 15 },
  emptySubText: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 5 }
});