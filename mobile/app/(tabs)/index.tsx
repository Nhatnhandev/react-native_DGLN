import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export default function ExploreHomeScreen() {
  const router = useRouter();

  const BASE_URL = 'http://10.0.2.2:4000'; // Đổi theo IP của bạn

  // --- STATE ---
  const [userData, setUserData] = useState<any>(null);
  const [venues, setVenues] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  // --- LẤY DỮ LIỆU KHI VỪA MỞ APP ---
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async (query = '') => {
    setIsLoading(true);
    try {
      const userInfoString = await AsyncStorage.getItem('userInfo');
      if (userInfoString) {
        setUserData(JSON.parse(userInfoString));
      }

      // Gắn thêm ?search=... vào đuôi URL
      const response = await axios.get(`${BASE_URL}/api/venues?search=${query}`);
      setVenues(response.data);
    } catch (error) {
      console.log('Lỗi tải dữ liệu trang chủ:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* HEADER: Avatar & Lời chào (ĐÃ DÙNG DATA THẬT) */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <Image 
              source={{ uri: 'https://i.pravatar.cc/100?img=11' }} 
              style={styles.avatar} 
            />
            <View>
              <Text style={styles.greeting}>Chào buổi sáng,</Text>
              <Text style={styles.userName}>{userData?.name || 'Khách hàng'}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.bellIcon}>
            <Ionicons name="notifications" size={22} color="#333" />
            <View style={styles.badge} />
          </TouchableOpacity>
        </View>

        {/* SEARCH BAR ĐÃ ĐƯỢC LÀM "SỐNG" */}
        <View style={styles.searchContainer}>
          <TouchableOpacity onPress={() => loadData(searchQuery)}>
            <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          </TouchableOpacity>
          
          <TextInput 
            placeholder="Tìm theo tên sân, khu vực (VD: Quận 1)..." 
            style={styles.searchInput}
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            // Tự động tìm khi bấm nút "Enter/Search" trên bàn phím ảo
            onSubmitEditing={() => loadData(searchQuery)} 
          />
          
          {/* Nút X xóa nhanh chữ đang gõ (Tùy chọn) */}
          {searchQuery.length > 0 && (
             <TouchableOpacity onPress={() => { setSearchQuery(''); loadData(''); }}>
               <Ionicons name="close-circle" size={20} color="#ccc" style={{marginRight: 10}} />
             </TouchableOpacity>
          )}
          
          <TouchableOpacity>
            <Ionicons name="options" size={22} color="#3deb98" />
          </TouchableOpacity>
        </View>
        {/* BANNER KHUYẾN MÃI */}
        <View style={styles.bannerContainer}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Đập Cầu Cuối Tuần{'\n'}GIẢM 50%</Text>
            <TouchableOpacity style={styles.bannerBtn}>
              <Text style={styles.bannerBtnText}>Đặt Ngay</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* DANH MỤC (CATEGORIES) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh mục</Text>
          <TouchableOpacity><Text style={styles.seeAllText}>Tất cả</Text></TouchableOpacity>
        </View>
        <View style={styles.categoryRow}>
          <CategoryItem icon="tennisball" label="VỢT" />
          <CategoryItem icon="aperture" label="QUẢ CẦU" />
          <CategoryItem icon="footsteps" label="GIÀY" />
          <CategoryItem icon="shirt" label="TRANG PHỤC" />
        </View>

        {/* SÂN NỔI BẬT (ĐÃ KẾT NỐI API THẬT) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Cơ Sở Cầu Lông Nổi Bật</Text>
          <TouchableOpacity onPress={() => router.push('/map')}><Text style={styles.seeAllText}>Bản đồ</Text></TouchableOpacity>
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#3deb98" style={{ marginLeft: 20 }} />
          ) : venues.length === 0 ? (
            <Text style={{ color: '#888', marginLeft: 20 }}>Chưa có cơ sở nào hoạt động.</Text>
          ) : (
            venues.map((venue) => (
              <FeaturedCourtCard 
                key={venue._id}
                // Ảnh tạm thời fix cứng, vì DB hiện tại chưa có trường hình ảnh
                image="https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=500" 
                name={venue.name} 
                location={venue.address}
                rating="4.8"
                // --- ĐIỀU HƯỚNG QUAN TRỌNG: Đẩy qua màn detail kèm dữ liệu ---
                onPress={() => router.push({
                  pathname: '/venue-detail' as any,
                  params: {
                    venueId: venue._id,
                    venueName: venue.name,
                    venueAddress: venue.address
                  }
                })}
              />
            ))
          )}
        </ScrollView>

        {/* SẢN PHẨM XU HƯỚNG */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sản Phẩm Xu Hướng</Text>
          <TouchableOpacity><Text style={styles.seeAllText}>Cửa hàng</Text></TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.horizontalList, {marginBottom: 100}]}>
          <ProductCard 
            image="https://m.media-amazon.com/images/I/51wB7Xq08eL._AC_SL1000_.jpg" 
            brand="Yonex" name="Astrox 100ZZ Kurenai" price="4.250.000đ"
          />
          <ProductCard 
            image="https://m.media-amazon.com/images/I/61b7U2Qh+eL._AC_SL1500_.jpg" 
            brand="Yonex" name="Aerosensa 50 (Ống 12)" price="850.000đ"
          />
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- CÁC COMPONENT NHỎ DÙNG CHUNG ---

const CategoryItem = ({ icon, label }: { icon: any, label: string }) => (
  <View style={styles.categoryItem}>
    <View style={styles.categoryIconBg}>
      <Ionicons name={icon} size={24} color="#3deb98" />
    </View>
    <Text style={styles.categoryLabel}>{label}</Text>
  </View>
);

// ĐÃ SỬA: Bọc bằng TouchableOpacity để bắt sự kiện click
const FeaturedCourtCard = ({ image, name, location, rating, onPress }: any) => (
  <TouchableOpacity style={styles.courtCard} onPress={onPress} activeOpacity={0.9}>
    <Image source={{ uri: image }} style={styles.courtImage} />
    <View style={styles.ratingBadge}>
      <Ionicons name="star" size={12} color="#f1c40f" />
      <Text style={styles.ratingText}>{rating}</Text>
    </View>
    <View style={styles.courtInfo}>
      <Text style={styles.courtName} numberOfLines={1}>{name}</Text>
      <View style={styles.locationRow}>
        <Ionicons name="location" size={14} color="#999" />
        <Text style={styles.courtLocation} numberOfLines={1}>{location}</Text>
      </View>
      <View style={styles.courtFooter}>
        <Text style={styles.courtPrice}>Xem chi tiết</Text>
        <View style={styles.bookBtnSmall}>
          <Text style={styles.bookBtnTextSmall}>Đặt</Text>
        </View>
      </View>
    </View>
  </TouchableOpacity>
);

const ProductCard = ({ image, brand, name, price }: any) => (
  <View style={styles.productCard}>
    <View style={styles.productImageBg}>
      <Image source={{ uri: image }} style={styles.productImage} resizeMode="contain" />
      <TouchableOpacity style={styles.heartIcon}>
        <Ionicons name="heart" size={18} color="#222" />
      </TouchableOpacity>
    </View>
    <View style={styles.productInfo}>
      <Text style={styles.productBrand}>{brand}</Text>
      <Text style={styles.productName} numberOfLines={1}>{name}</Text>
      <View style={styles.courtFooter}>
        <Text style={styles.productPrice}>{price}</Text>
        <TouchableOpacity style={styles.cartBtn}>
          <Ionicons name="cart" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

// --- BỘ CSS CHUẨN ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fcfcfc' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 45, height: 45, borderRadius: 25, borderWidth: 2, borderColor: '#3deb98', marginRight: 12 },
  greeting: { fontSize: 13, color: '#666' },
  userName: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  bellIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' },
  badge: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, backgroundColor: '#3deb98', borderRadius: 4 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f6f8', borderRadius: 12, paddingHorizontal: 15, height: 50, marginBottom: 20 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15, color: '#333' },
  bannerContainer: { backgroundColor: '#3deb98', borderRadius: 16, padding: 20, marginBottom: 25, flexDirection: 'row', overflow: 'hidden' },
  bannerContent: { flex: 1, zIndex: 2 },
  bannerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 15, lineHeight: 28 },
  bannerBtn: { backgroundColor: '#fff', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, alignSelf: 'flex-start' },
  bannerBtnText: { color: '#2e8b57', fontWeight: 'bold', fontSize: 13 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, marginTop: 10 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  seeAllText: { fontSize: 14, color: '#3deb98', fontWeight: '600' },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  categoryItem: { alignItems: 'center', width: '22%' },
  categoryIconBg: { width: 60, height: 60, borderRadius: 20, backgroundColor: '#eafff3', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  categoryLabel: { fontSize: 10, fontWeight: 'bold', color: '#555' },
  horizontalList: { marginRight: -20, paddingRight: 20 },
  
  // Sân Nổi Bật Card
  courtCard: { width: 260, backgroundColor: '#fff', borderRadius: 16, marginRight: 15, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, marginBottom: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#f0f0f0' },
  courtImage: { width: '100%', height: 130 },
  ratingBadge: { position: 'absolute', top: 10, right: 10, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  ratingText: { fontSize: 12, fontWeight: 'bold', marginLeft: 4, color: '#222' },
  courtInfo: { padding: 15 },
  courtName: { fontSize: 16, fontWeight: 'bold', color: '#222', marginBottom: 5 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  courtLocation: { flex: 1, fontSize: 13, color: '#777', marginLeft: 4 },
  courtFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  courtPrice: { fontSize: 14, fontWeight: 'bold', color: '#3deb98' },
  bookBtnSmall: { backgroundColor: '#3deb98', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 8 },
  bookBtnTextSmall: { color: '#fff', fontWeight: 'bold', fontSize: 13 },

  // Sản Phẩm Card
  productCard: { width: 180, backgroundColor: '#fff', borderRadius: 16, marginRight: 15, marginBottom: 10, borderWidth: 1, borderColor: '#f0f0f0', overflow: 'hidden' },
  productImageBg: { backgroundColor: '#f9f9f9', height: 150, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  productImage: { width: '80%', height: '80%' },
  heartIcon: { position: 'absolute', top: 10, right: 10, backgroundColor: '#fff', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  productInfo: { padding: 12 },
  productBrand: { fontSize: 12, color: '#999', marginBottom: 2 },
  productName: { fontSize: 14, fontWeight: 'bold', color: '#222', marginBottom: 10 },
  productPrice: { fontSize: 15, fontWeight: 'bold', color: '#222' },
  cartBtn: { backgroundColor: '#3deb98', width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center' }
});