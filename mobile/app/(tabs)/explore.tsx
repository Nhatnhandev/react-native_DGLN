import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, FlatList, Image, Alert, RefreshControl, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; 
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

export default function BookingCourtScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [courts, setCourts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  // ĐỊA CHỈ IP MÁY TÍNH CỦA BẠN
  const BASE_URL = 'http://10.0.2.2:4000';

  const fetchCourts = async (query = '') => {
      setIsLoading(true); // Bật loading mỗi lần search
      try {
        // Gọi API kèm theo từ khóa search
        const response = await axios.get(`${BASE_URL}/api/venues?search=${query}`);
        setCourts(response.data);
      } catch (error: any) {
        Alert.alert('Lỗi', 'Không thể lấy dữ liệu sân từ máy chủ.');
      } finally {
        setIsLoading(false);
      }
    };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await fetchCourts(searchQuery); // Refresh nhưng vẫn giữ nguyên kết quả đang search
    setIsRefreshing(false);
  };

  useEffect(() => {
    fetchCourts();
  }, []);

  const renderCourtItem = ({ item }: any) => (
    <View style={styles.card}>
      <Image 
        source={{ uri: item.images && item.images.length > 0 ? item.images[0] : 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=500' }} 
        style={styles.cardImage} 
      />
      <View style={styles.cardInfo}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.cardRating}>⭐ 5.0</Text>
        </View>
        <Text style={styles.cardAddress} numberOfLines={2}>📍 {item.address || 'Chưa cập nhật địa chỉ'}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.cardPrice}>
            {item.pricePerHour ? `${item.pricePerHour.toLocaleString('vi-VN')}đ/h` : 'Đang cập nhật giá'}
          </Text>
          <TouchableOpacity 
            style={styles.bookButton} 
            // ĐÃ SỬA: Đổi sang đường dẫn mới và truyền params y như trang chủ
            onPress={() => router.push({
              pathname: '/venue-detail' as any,
              params: {
                venueId: item._id,
                venueName: item.name,
                venueAddress: item.address
              }
            })} 
          >
            <Text style={styles.bookButtonText}>Đặt Sân</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3deb98" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Tìm & Đặt Sân</Text>
        <TouchableOpacity style={styles.filterBtn}>
          <Ionicons name="options" size={24} color="#333" />
        </TouchableOpacity>
      </View>
      
     <View style={styles.searchBox}>
        {/* Bấm vào icon để tìm */}
        <TouchableOpacity onPress={() => fetchCourts(searchQuery)}>
          <Ionicons name="location-outline" size={20} color="#777" />
        </TouchableOpacity>
        
        <TextInput 
          placeholder="Bạn muốn chơi ở khu vực nào?" 
          style={styles.searchInput} 
          value={searchQuery}
          onChangeText={setSearchQuery}
          // Tự động tìm khi bấm Enter/Search trên bàn phím
          onSubmitEditing={() => fetchCourts(searchQuery)}
        />

        {/* Hiện nút X để xóa chữ nhanh nếu đang gõ */}
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => { setSearchQuery(''); fetchCourts(''); }}>
            <Ionicons name="close-circle" size={20} color="#ccc" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={courts}
        keyExtractor={(item) => item._id}
        renderItem={renderCourtItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.emptyText}>Chưa có sân nào.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f9f9f9' },
  centerContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, paddingBottom: 10 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#222' },
  filterBtn: { padding: 5 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 20, marginBottom: 20, paddingHorizontal: 15, height: 45, borderRadius: 10, borderWidth: 1, borderColor: '#eee' },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15 },
  listContainer: { paddingHorizontal: 20, paddingBottom: 100 },
  card: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#f0f0f0' },
  cardImage: { width: '100%', height: 160, resizeMode: 'cover' },
  cardInfo: { padding: 15 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#222', flex: 1 },
  cardRating: { fontSize: 14, color: '#f39c12', fontWeight: 'bold' },
  cardAddress: { fontSize: 13, color: '#777', marginBottom: 15 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f5f5f5', paddingTop: 12 },
  cardPrice: { fontSize: 16, fontWeight: 'bold', color: '#3deb98' },
  bookButton: { backgroundColor: '#3deb98', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20 },
  bookButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 16 }
});