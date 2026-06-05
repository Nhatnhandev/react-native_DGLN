import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, FlatList, ActivityIndicator, Alert, Linking } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { WebView } from 'react-native-webview';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen() {
  const router = useRouter();
  
  // --- STATE ĐẶT SÂN ---
  const [historyVisible, setHistoryVisible] = useState(false);
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  
  // --- STATE MUA HÀNG (MỚI) ---
  const [orderHistoryVisible, setOrderHistoryVisible] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [qrCodeImage, setQrCodeImage] = useState<string | null>(null); 
  
  const [userData, setUserData] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const insets = useSafeAreaInsets();
  
  // 🛠️ ĐÃ FIX: Nhớ thay cụm <IP_WIFI_CUA_BAN> bằng IP của bạn (VD: 192.168.1.15)
  const BASE_URL = 'http://10.0.2.2:4000'; 

  useFocusEffect(
    useCallback(() => {
      loadUserData();
    }, [])
  );

  const loadUserData = async () => {
    try {
      const userInfoString = await AsyncStorage.getItem('userInfo');
      if (userInfoString) {
        setUserData(JSON.parse(userInfoString));
      }
    } catch (error) {
      console.log("Lỗi tải thông tin cá nhân", error);
    }
  };

  const pickAndUploadImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, 
      aspect: [1, 1],
      quality: 0.5, 
    });

    if (!result.canceled) {
      const fileUri = result.assets[0].uri;
      setIsUploading(true);
      const data = new FormData();
      data.append('file', { uri: fileUri, type: 'image/jpeg', name: 'avatar.jpg' } as any);
      data.append('upload_preset', 'dgln_avatar'); 
      data.append('cloud_name', 'dg8ue44hh');

      try {
        const cloudRes = await fetch('https://api.cloudinary.com/v1_1/dg8ue44hh/image/upload', {
          method: 'POST', body: data,
        });
        const cloudData = await cloudRes.json();
        const imageUrl = cloudData.secure_url; 

        const token = await AsyncStorage.getItem('userToken');
        const updateRes = await axios.put(`${BASE_URL}/api/auth/profile`, 
          { avatar: imageUrl }, 
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setUserData(updateRes.data.user);
        await AsyncStorage.setItem('userInfo', JSON.stringify(updateRes.data.user));
        Alert.alert('Thành công', 'Đã cập nhật ảnh đại diện mới!');

      } catch (error) {
        Alert.alert('Lỗi', 'Không thể tải ảnh lên. Vui lòng thử lại.');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleLogout = async () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn thoát?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: async () => {
          await AsyncStorage.removeItem('userToken');
          await AsyncStorage.removeItem('userInfo');
          router.replace('/login'); 
        } 
      }
    ]);
  };

  // --- API LỊCH SỬ ĐẶT SÂN ---
  const fetchHistory = async () => {
    setHistoryVisible(true);
    setIsLoadingHistory(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${BASE_URL}/api/bookings/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(response.data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải lịch sử đặt sân lúc này.');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // --- API LỊCH SỬ MUA HÀNG (MỚI) ---
  const fetchOrderHistory = async () => {
    setOrderHistoryVisible(true);
    setIsLoadingOrders(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${BASE_URL}/api/orders/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải lịch sử mua hàng lúc này.');
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const processPayment = async (bookingId: string) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.post(`${BASE_URL}/api/payments/create_url`, 
        { bookingId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const payUrl = response.data.paymentUrl;
      const qrUrl = response.data.qrCode; 

      if (qrUrl) {
        setHistoryVisible(false);
        setQrCodeImage(qrUrl);
      } else if (payUrl) {
        setHistoryVisible(false);
        setCheckoutUrl(payUrl);
      } else {
        Alert.alert('Lỗi', 'Không có dữ liệu thanh toán trả về!');
      }

    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Không thể kết nối thanh toán lúc này.';
      Alert.alert('Lỗi Thanh Toán', errorMessage);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    Alert.alert('Xác nhận hủy', 'Bạn có chắc muốn hủy lịch đặt này?', [
      { text: 'Quay lại', style: 'cancel' },
      { text: 'Hủy lịch', style: 'destructive', onPress: async () => {
          try {
            const token = await AsyncStorage.getItem('userToken');
            await axios.patch(`${BASE_URL}/api/bookings/${bookingId}/cancel`, {}, {
              headers: { Authorization: `Bearer ${token}` }
            });
            Alert.alert('Thành công', 'Đã hủy lịch đặt sân.');
            fetchHistory();
          } catch (error: any) {
            Alert.alert('Lỗi', error.response?.data?.message || 'Không thể hủy đơn lúc này.');
          }
        } 
      }
    ]);
  };

  // 🛠️ ĐÃ FIX: Hàm chuyển đổi giờ UTC sang Giờ VN (tự động cộng 7 tiếng)
  const formatTimeVN = (isoString: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  // 🛠️ ĐÃ FIX: Hàm lấy Ngày tháng VN
  const formatDateVN = (isoString: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString('vi-VN');
  };

  // --- UI LỊCH SỬ ĐẶT SÂN ---
  const renderBookingItem = ({ item }: any) => (
    <View style={styles.historyCard}>
      <View style={styles.historyHeader}>
        <Text style={styles.historyVenue}>{item.courtId?.venueId?.name || 'Sân cầu lông'}</Text>
        <Text style={[styles.historyStatus, item.status === 'pending_payment' ? styles.statusPending : styles.statusSuccess]}>
          {item.status === 'pending_payment' ? 'Chờ thanh toán' : 'Đã xác nhận'}
        </Text>
      </View>
      <View style={styles.historyBody}>
        <Text style={styles.historyText}>🏸 Sân: {item.courtId?.code}</Text>
        {/* 🛠️ ĐÃ FIX: Áp dụng hàm Format giờ VN vào đây */}
        <Text style={styles.historyText}>⏰ Bắt đầu: {formatTimeVN(item.startTime)} - {formatDateVN(item.startTime)}</Text>
        <Text style={styles.historyText}>⏳ Kết thúc: {formatTimeVN(item.endTime)} - {formatDateVN(item.endTime)}</Text>
      </View>
      <View style={styles.historyFooter}>
        <Text style={styles.historyTotal}>Tổng tiền: {item.amount?.toLocaleString('vi-VN')}đ</Text>
        {item.status === 'pending_payment' && (
          <View style={{ flexDirection: 'row' }}>
            <TouchableOpacity style={[styles.payBtn, { backgroundColor: '#fdecea', marginRight: 8, borderWidth: 1, borderColor: '#e74c3c' }]} onPress={() => handleCancelBooking(item._id)}>
              <Text style={[styles.payBtnText, { color: '#e74c3c' }]}>Hủy đơn</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.payBtn, { backgroundColor: '#005baa' }]} onPress={() => processPayment(item._id)}>
              <Text style={styles.payBtnText}>Thanh Toán</Text>
            </TouchableOpacity>
          </View>
        )}
        {item.status === 'cancelled' && <Text style={{ color: '#e74c3c', fontWeight: 'bold', fontSize: 12 }}>Đã hủy</Text>}
      </View>
    </View>
  );

  // --- UI LỊCH SỬ MUA HÀNG (MỚI) ---
  const renderOrderItem = ({ item }: any) => (
    <View style={styles.historyCard}>
      <View style={styles.historyHeader}>
        <Text style={styles.historyVenue}>Đơn hàng: #{item._id.slice(-6).toUpperCase()}</Text>
        <Text style={[styles.historyStatus, item.status === 'pending_payment' ? styles.statusPending : styles.statusSuccess]}>
          {item.status === 'pending_payment' ? 'Chờ thanh toán' : 'Đã xác nhận'}
        </Text>
      </View>
      <View style={styles.historyBody}>
        {/* 🛠️ ĐÃ FIX: Áp dụng hàm Format giờ VN vào đây */}
        <Text style={styles.historyText}>📅 Ngày mua: {formatTimeVN(item.createdAt)} - {formatDateVN(item.createdAt)}</Text>
        <View style={{ marginTop: 8 }}>
          {item.items?.map((prod: any, index: number) => (
            <Text key={index} style={styles.historyItemText}>
              • {prod.name} <Text style={{fontWeight: 'bold', color: '#A50064'}}>(x{prod.quantity})</Text>
            </Text>
          ))}
        </View>
      </View>
      <View style={styles.historyFooter}>
        <Text style={styles.historyTotal}>Tổng tiền: {item.totalAmount?.toLocaleString('vi-VN')}đ</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn}><Ionicons name="chevron-back" size={24} color="#333" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Hồ sơ cá nhân</Text>
        <TouchableOpacity style={styles.menuBtn}><Ionicons name="ellipsis-horizontal" size={24} color="#333" /></TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.profileSection}>
          <TouchableOpacity style={styles.avatarContainer} onPress={pickAndUploadImage} disabled={isUploading}>
            <Image source={{ uri: userData?.avatar || 'https://i.pravatar.cc/150?img=11' }} style={styles.avatar} />
            <View style={styles.editAvatarBadge}>
              {isUploading ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="camera" size={14} color="#fff" />}
            </View>
          </TouchableOpacity>
          <Text style={styles.userName}>{userData?.name || 'Đang tải...'}</Text>
          <View style={styles.goldMemberBadge}>
            <Ionicons name={userData?.role === 'owner' ? 'shield-checkmark' : 'star'} size={12} color="#3deb98" />
            <Text style={styles.goldMemberText}>
              {userData?.role === 'owner' ? 'CHỦ SÂN (OWNER)' : 'THÀNH VIÊN VIP'}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>CÀI ĐẶT TÀI KHOẢN</Text>
        <View style={styles.menuGroup}>
          <MenuItem icon="person" color="#3deb98" label="Chỉnh sửa thông tin" onPress={() => router.push('/edit-profile')} />
          <MenuItem icon="calendar" color="#f39c12" label="Lịch sử đặt sân" onPress={fetchHistory} />
          <MenuItem icon="bag-handle" color="#A50064" label="Lịch sử mua hàng" onPress={fetchOrderHistory} showBorder={false} />
        </View>

        <Text style={styles.sectionLabel}>BẢO MẬT</Text>
        <View style={styles.menuGroup}>
           <MenuItem icon="lock-closed" color="#3deb98" label="Đổi mật khẩu" onPress={() => router.push('/change-password')} showBorder={false} />
        </View>

        <Text style={styles.sectionLabel}>TÙY CHỌN</Text>
        <View style={styles.menuGroup}>
          <MenuItem icon="notifications" color="#3deb98" label="Cài đặt thông báo" showBorder={false} />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#e74c3c" />
          <Text style={styles.logoutText}>Đăng Xuất</Text>
        </TouchableOpacity>
        
        <Text style={styles.versionText}>APP VERSION 1.0.0 • DGLN PROJECT 2026</Text>
      </ScrollView>

      {/* 1. OVERLAY LỊCH SỬ ĐẶT SÂN */}
      {historyVisible && (
        <View style={[StyleSheet.absoluteFill, styles.fakeModalContainer, { paddingTop: insets.top, paddingBottom: 90 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Lịch sử đặt sân</Text>
              <TouchableOpacity onPress={() => setHistoryVisible(false)} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>Đóng</Text>
              </TouchableOpacity>
            </View>
            {isLoadingHistory ? (
              <View style={styles.center}><ActivityIndicator size="large" color="#3deb98" /></View>
            ) : (
              <FlatList data={bookings} keyExtractor={(item) => item._id} renderItem={renderBookingItem} contentContainerStyle={{ padding: 20 }} />
            )}
        </View>
      )}

      {/* 2. OVERLAY LỊCH SỬ MUA HÀNG (MỚI) */}
      {orderHistoryVisible && (
        <View style={[StyleSheet.absoluteFill, styles.fakeModalContainer, { paddingTop: insets.top, paddingBottom: 90 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Lịch sử mua hàng</Text>
              <TouchableOpacity onPress={() => setOrderHistoryVisible(false)} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>Đóng</Text>
              </TouchableOpacity>
            </View>
            {isLoadingOrders ? (
              <View style={styles.center}><ActivityIndicator size="large" color="#A50064" /></View>
            ) : (
              <FlatList 
                data={orders} 
                keyExtractor={(item) => item._id} 
                renderItem={renderOrderItem} 
                contentContainerStyle={{ padding: 20 }} 
                ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 50, color: '#999'}}>Bạn chưa mua sản phẩm nào.</Text>}
              />
            )}
        </View>
      )}

      {/* GIAO DIỆN MÃ QR VNPAY */}
      {qrCodeImage && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999, justifyContent: 'center', alignItems: 'center' }]}>
          <View style={{ backgroundColor: '#fff', width: '85%', borderRadius: 24, overflow: 'hidden', elevation: 10, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 20 }}>
            <View style={{ backgroundColor: '#005baa', paddingVertical: 20, alignItems: 'center', borderBottomWidth: 4, borderBottomColor: '#ed1c24' }}>
              <Text style={{ color: '#fff', fontSize: 24, fontWeight: '900', letterSpacing: 1 }}>VNPAY</Text>
              <Text style={{ color: '#e0e0e0', fontSize: 13, marginTop: 4, fontWeight: '500' }}>Quét mã QR để thanh toán</Text>
            </View>
            <View style={{ padding: 25, alignItems: 'center' }}>
              <View style={{ backgroundColor: '#fff', padding: 15, borderRadius: 20, borderWidth: 1, borderColor: '#f0f0f0', elevation: 5, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, marginBottom: 20 }}>
                <Image source={{ uri: qrCodeImage }} style={{ width: 220, height: 220 }} resizeMode="contain"/>
              </View>
              <Text style={{fontSize: 14, color: '#555', textAlign: 'center', marginBottom: 25, lineHeight: 22}}>
                Mở ứng dụng <Text style={{fontWeight: 'bold', color: '#005baa'}}>Ngân hàng</Text> hoặc <Text style={{fontWeight: 'bold', color: '#005baa'}}>Ví VNPAY</Text> để quét mã này.
              </Text>
              <TouchableOpacity 
                style={{ backgroundColor: '#222', paddingVertical: 16, borderRadius: 16, width: '100%', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 12 }}
                onPress={() => { setQrCodeImage(null); fetchHistory(); }}
              >
                <Ionicons name="checkmark-done-circle" size={22} color="#3deb98" style={{ marginRight: 8 }} />
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Tôi Đã Thanh Toán</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setQrCodeImage(null)} style={{paddingVertical: 10, paddingHorizontal: 20}}>
                <Text style={{ color: '#999', fontWeight: 'bold', fontSize: 14 }}>Hủy giao dịch</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* WEBVIEW VNPAY */}
      {checkoutUrl && !qrCodeImage && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: '#fff', zIndex: 9999, paddingTop: insets.top, paddingBottom: 90 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thanh Toán VNPay</Text>
              <TouchableOpacity onPress={() => setCheckoutUrl(null)} style={styles.closeBtn}><Text style={styles.closeBtnText}>Hủy</Text></TouchableOpacity>
            </View>
            <WebView 
              source={{ uri: checkoutUrl }} style={{ flex: 1 }} 
              onNavigationStateChange={(navState) => {
                if (navState.url.includes('vnpay_return')) {
                  setCheckoutUrl(null); 
                  Alert.alert('Thành công', 'Giao dịch VNPay hoàn tất!');
                  fetchHistory(); 
                }
              }}
            />
        </View>
      )}
    </SafeAreaView>
  );
}

const MenuItem = ({ icon, color, label, subLabel, onPress, showBorder = true, hasToggle = false }: any) => (
  <TouchableOpacity style={[styles.menuItem, showBorder && styles.menuItemBorder]} onPress={onPress}>
    <View style={[styles.iconBg, { backgroundColor: color + '20' }]}><Ionicons name={icon} size={20} color={color} /></View>
    <View style={styles.menuTextContainer}>
      <Text style={styles.menuLabel}>{label}</Text>
      {subLabel && <Text style={styles.menuSubLabel}>{subLabel}</Text>}
    </View>
    {hasToggle ? <View style={styles.toggleSwitch}><View style={styles.toggleKnob}/></View> : <Ionicons name="chevron-forward" size={20} color="#ccc" />}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fcfcfc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  menuBtn: { padding: 5 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },
  profileSection: { alignItems: 'center', marginVertical: 20 },
  avatarContainer: { position: 'relative' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#3deb98' },
  editAvatarBadge: { position: 'absolute', bottom: 0, right: 5, backgroundColor: '#3deb98', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#222', marginTop: 15, marginBottom: 5 },
  goldMemberBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#eafff3', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  goldMemberText: { color: '#3deb98', fontWeight: 'bold', fontSize: 12, marginLeft: 4 },
  sectionLabel: { fontSize: 12, fontWeight: 'bold', color: '#999', marginTop: 20, marginBottom: 10, paddingLeft: 10, letterSpacing: 1 },
  menuGroup: { backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 15, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, elevation: 1, borderWidth: 1, borderColor: '#f0f0f0' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  divider: { height: 1, backgroundColor: '#f5f5f5', marginLeft: 50 },
  iconBg: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  menuTextContainer: { flex: 1 },
  menuLabel: { fontSize: 16, color: '#333', fontWeight: '500' },
  menuSubLabel: { fontSize: 12, color: '#999', marginTop: 2 },
  toggleSwitch: { width: 46, height: 24, borderRadius: 12, backgroundColor: '#1877F2', justifyContent: 'center', paddingHorizontal: 2 },
  toggleKnob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff', alignSelf: 'flex-end' },
  logoutBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fdecea', marginTop: 30, paddingVertical: 16, borderRadius: 16 },
  logoutText: { color: '#e74c3c', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  versionText: { textAlign: 'center', fontSize: 11, color: '#ccc', marginTop: 20, marginBottom: 20 },
  
  fakeModalContainer: { backgroundColor: '#f9f9f9', zIndex: 1000, elevation: 10 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee', backgroundColor: '#fff' },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  closeBtn: { padding: 5 },
  closeBtnText: { color: '#e74c3c', fontSize: 16, fontWeight: 'bold' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  historyCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  historyVenue: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  historyStatus: { fontSize: 12, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusPending: { backgroundColor: '#fff3e0', color: '#f39c12' },
  statusSuccess: { backgroundColor: '#eafff3', color: '#3deb98' },
  historyBody: { paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#f5f5f5' },
  historyText: { fontSize: 14, color: '#555', marginBottom: 4 },
  historyItemText: { fontSize: 13, color: '#444', marginBottom: 4, marginLeft: 5 },
  historyFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  historyTotal: { fontSize: 16, fontWeight: 'bold', color: '#3deb98' },
  payBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8 },
  payBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 12 }
});
