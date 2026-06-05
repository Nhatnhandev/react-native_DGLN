import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '@/constants/Configs';

export default function OwnerCustomersScreen() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      // API này sẽ trả về danh sách Unique Users từ các đơn Booking của chủ sân[cite: 6]
      const response = await axios.get(`${BASE_URL}/api/owner/customers`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomers(response.data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải danh sách khách hàng');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchCustomers(); }, []));

  const handleCall = (phone: string) => {
    if (phone) Linking.openURL(`tel:${phone}`);
    else Alert.alert('Thông báo', 'Khách hàng này không cung cấp số điện thoại');
  };

  const renderCustomerItem = ({ item }: any) => (
    <View style={styles.customerCard}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.name?.charAt(0).toUpperCase()}</Text>
      </View>
      
      <View style={styles.info}>
        <Text style={styles.name}>{item.name || 'Khách vãng lai'}</Text>
        <Text style={styles.subInfo}><Ionicons name="mail" size={12}/> {item.email || 'N/A'}</Text>
        <Text style={styles.subInfo}><Ionicons name="calendar" size={12}/> Đơn gần nhất: {new Date(item.lastBooking).toLocaleDateString('vi-VN')}</Text>
      </View>

      <TouchableOpacity style={styles.callBtn} onPress={() => handleCall(item.phone)}>
        <Ionicons name="call" size={20} color="#005baa" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Khách hàng của tôi</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#005baa" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={customers}
          keyExtractor={(item) => item._id}
          renderItem={renderCustomerItem}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={<Text style={styles.emptyText}>Chưa có khách hàng nào đặt sân.</Text>}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, backgroundColor: '#fff' },
  backBtn: { width: 40 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  customerCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 10, alignItems: 'center', elevation: 2 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#e6f2ff', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#005baa', fontWeight: 'bold', fontSize: 18 },
  info: { flex: 1, marginLeft: 15 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  subInfo: { fontSize: 12, color: '#7f8c8d', marginTop: 2 },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f0f7ff', justifyContent: 'center', alignItems: 'center' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' }
});