import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '@/constants/Configs';

export default function OwnerDashboardScreen() {
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [])
  );

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${BASE_URL}/api/owner/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboardData(response.data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải dữ liệu quản lý.');
    } finally {
      setIsLoading(false);
    }
  };

  // LOGIC ĐĂNG XUẤT AN TOÀN
  const handleLogout = () => {
    Alert.alert(
      'Xác nhận',
      'Bạn có muốn đăng xuất khỏi hệ thống quản lý?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Đăng xuất', 
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('userToken'); // Xóa token bảo mật
              router.replace('/login'); // Ép buộc quay về trang đăng nhập
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể đăng xuất lúc này.');
            }
          }
        }
      ]
    );
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const renderTodayBooking = ({ item }: any) => (
    <View style={styles.bookingCard}>
      <View style={styles.timeCol}>
        <Text style={styles.timeText}>{formatTime(item.startTime)}</Text>
        <View style={styles.timeLine} />
        <Text style={styles.timeText}>{formatTime(item.endTime)}</Text>
      </View>
      <View style={styles.infoCol}>
        <View style={styles.cardHeader}>
          <Text style={styles.courtName}>{item.courtId?.code} ({item.courtId?.venueId?.name})</Text>
          <Text style={[styles.statusBadge, item.status === 'confirmed' ? styles.statusConfirmed : styles.statusPending]}>
            {item.status === 'confirmed' ? 'Đã thanh toán' : 'Chưa thu tiền'}
          </Text>
        </View>
        <Text style={styles.customerName}><Ionicons name="person" size={14} /> {item.userId?.name || 'Khách vãng lai'}</Text>
        <Text style={styles.customerPhone}><Ionicons name="call" size={14} /> {item.userId?.phone || 'Không có sđt'}</Text>
        <Text style={styles.amountText}>{item.amount?.toLocaleString('vi-VN')}đ</Text>
      </View>
    </View>
  );

  if (isLoading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#005baa" /></View>;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER: Refresh bên trái, Logout bên phải */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={fetchDashboardData}>
          <Ionicons name="refresh" size={22} color="#fff" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Quản Lý Sân DGLN</Text>
        
        <TouchableOpacity style={styles.headerBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollBody}>
        {/* Nội dung Dashboard giữ nguyên như cũ[cite: 5] */}
        <View style={styles.statsContainer}>
          <View style={styles.revenueCard}>
            <Text style={styles.cardTitle}>TỔNG DOANH THU</Text>
            <Text style={styles.revenueAmount}>{dashboardData?.totalRevenue?.toLocaleString('vi-VN')} đ</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Tổng số đơn</Text>
                <Text style={styles.statValue}>{dashboardData?.totalBookings}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Đơn hôm nay</Text>
                <Text style={styles.statValue}>{dashboardData?.todayCount}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ... (Các phần ActionRow và TodaysBookings giữ nguyên) */}
        <Text style={styles.sectionTitle}>Công cụ quản lý</Text>
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={() => router.push('/(owner-tabs)/venues' as any)}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#eafff3' }]}>
              <Ionicons name="business" size={24} color="#3deb98" />
            </View>
            <Text style={styles.actionText}>Cơ sở & Sân</Text>
          </TouchableOpacity>

          <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => router.push('/(owner-tabs)/customers')} // Cập nhật đường dẫn này
            >
              <View style={[styles.actionIcon, { backgroundColor: '#e6f2ff' }]}>
                <Ionicons name="people" size={24} color="#005baa" />
              </View>
              <Text style={styles.actionText}>Khách hàng</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Lịch đặt hôm nay</Text>
          <Text style={styles.dateText}>{new Date().toLocaleDateString('vi-VN')}</Text>
        </View>

        {dashboardData?.todaysBookings?.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="calendar-clear" size={50} color="#ccc" />
            <Text style={styles.emptyText}>Hôm nay chưa có lịch đặt nào.</Text>
          </View>
        ) : (
          <FlatList
            data={dashboardData?.todaysBookings}
            keyExtractor={(item) => item._id}
            renderItem={renderTodayBooking}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: 50 }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 15, 
    backgroundColor: '#005baa' 
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  headerBtn: { padding: 5, width: 40, alignItems: 'center' },
  
  // Các styles còn lại giữ nguyên[cite: 5]
  scrollBody: { flex: 1 },
  statsContainer: { backgroundColor: '#005baa', paddingHorizontal: 20, paddingBottom: 40, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  revenueCard: { backgroundColor: '#fff', borderRadius: 20, padding: 25, alignItems: 'center', marginTop: 10, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 15, elevation: 8 },
  cardTitle: { fontSize: 13, fontWeight: 'bold', color: '#888', marginBottom: 10 },
  revenueAmount: { fontSize: 36, fontWeight: '900', color: '#005baa', marginBottom: 20 },
  statsRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 20 },
  statItem: { alignItems: 'center', flex: 1 },
  statLabel: { fontSize: 13, color: '#888', marginBottom: 5 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#222' },
  divider: { width: 1, height: 40, backgroundColor: '#f0f0f0' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginHorizontal: 20, marginTop: 25, marginBottom: 15 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20 },
  actionBtn: { alignItems: 'center', backgroundColor: '#fff', width: '48%', paddingVertical: 15, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  actionIcon: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  actionText: { fontSize: 12, fontWeight: 'bold', color: '#555' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 20 },
  dateText: { fontSize: 14, color: '#005baa', fontWeight: 'bold', marginTop: 10 },
  emptyBox: { alignItems: 'center', marginTop: 30 },
  emptyText: { color: '#999', marginTop: 10, fontSize: 15 },
  bookingCard: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 20, marginBottom: 15, borderRadius: 16, padding: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  timeCol: { alignItems: 'center', width: 60, marginRight: 15 },
  timeText: { fontSize: 14, fontWeight: 'bold', color: '#555' },
  timeLine: { width: 2, flex: 1, backgroundColor: '#e0e0e0', marginVertical: 5 },
  infoCol: { flex: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  courtName: { fontSize: 16, fontWeight: 'bold', color: '#222', flex: 1 },
  statusBadge: { fontSize: 11, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
  statusConfirmed: { backgroundColor: '#eafff3', color: '#3deb98' },
  statusPending: { backgroundColor: '#fff3e0', color: '#f39c12' },
  customerName: { fontSize: 14, color: '#555', marginBottom: 4 },
  customerPhone: { fontSize: 14, color: '#777', marginBottom: 8 },
  amountText: { fontSize: 16, fontWeight: 'bold', color: '#005baa' }
});