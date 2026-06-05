import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams,Stack } from 'expo-router'; // <--- ĐÃ THÊM useLocalSearchParams
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export default function VenueDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // Lấy dữ liệu truyền từ màn hình Khám phá sang (ví dụ: ID, Tên, Địa chỉ của Venue)
  const { venueId, venueName, venueAddress } = useLocalSearchParams();
  
  const BASE_URL = 'http://10.0.2.2:4000'; // Đổi lại thành IP của bạn

  // --- STATE CHỨA DỮ LIỆU THẬT ---
  const [courts, setCourts] = useState<any[]>([]);
  const [selectedCourt, setSelectedCourt] = useState<any>(null);
  const [isLoadingCourts, setIsLoadingCourts] = useState(true);

  // --- STATE QUẢN LÝ ĐẶT SÂN ---
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [duration, setDuration] = useState(2); // Mặc định đặt 2 giờ
  const [isBooking, setIsBooking] = useState(false);

  // State ẩn hiện Popup chọn Ngày/Giờ
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // --- GỌI API LẤY DANH SÁCH SÂN THẬT ---
  useEffect(() => {
    fetchCourts();
  }, [venueId]);

  const fetchCourts = async () => {
    // Nếu không có venueId (do bạn đang test chạy trực tiếp file này), mình tạm bỏ qua
    if (!venueId) {
      setIsLoadingCourts(false);
      return; 
    }

    try {
      // Gọi API lấy danh sách sân nhỏ thuộc Venue này
      const response = await axios.get(`${BASE_URL}/api/venues/${venueId}/courts`);
      setCourts(response.data);
      
      // Tự động chọn cái sân đầu tiên nếu có
      if (response.data.length > 0) {
        setSelectedCourt(response.data[0]);
      }
    } catch (error) {
      console.log('Lỗi tải danh sách sân:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu sân lúc này.');
    } finally {
      setIsLoadingCourts(false);
    }
  };

  // --- LOGIC TÍNH TOÁN THỜI GIAN & GIÁ TIỀN ---
  const startTime = new Date(date);
  startTime.setHours(time.getHours(), time.getMinutes(), 0, 0);

  const endTime = new Date(startTime.getTime() + duration * 60 * 60 * 1000);

  // Tính tiền thật = Giá của sân đang chọn * Thời lượng
  const totalPrice = selectedCourt ? selectedCourt.pricePerHour * duration : 0;

  const formatDate = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const formatTimeStr = (d: Date) => d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  // --- HÀM XỬ LÝ ĐẶT SÂN ---
  const handleBookNow = async () => {
    if (!selectedCourt) {
      Alert.alert('Thông báo', 'Vui lòng chọn một sân trước khi đặt!');
      return;
    }
    
    // Theo backend của bạn, trường khóa sân tên là isActive
    if (selectedCourt.isActive === false) {
      Alert.alert('Thông báo', 'Sân này hiện đang được bảo trì!');
      return;
    }

    setIsBooking(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      
      await axios.post(`${BASE_URL}/api/bookings`, {
        courtId: selectedCourt._id,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        paymentMethod: 'momo' // Tạm thời hardcode momo để test luồng
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      Alert.alert('Thành công', 'Giữ chỗ thành công! Vui lòng thanh toán hóa đơn của bạn.', [
        { 
          text: 'Thanh toán ngay', 
          onPress: () => router.replace('/(tabs)/profile' as any) 
        }
      ]);

    } catch (error: any) {
      Alert.alert('Lỗi đặt sân', error.response?.data?.message || 'Không thể đặt sân lúc này.');
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        
        {/* ẢNH BÌA & NÚT BACK */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=1000' }} style={styles.coverImage} />
          <TouchableOpacity style={[styles.backBtn, { top: insets.top + 10 }]} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        {/* THÔNG TIN CƠ SỞ (VENUE) */}
        <View style={styles.infoSection}>
          {/* Hiển thị tên thật truyền từ trang chủ qua */}
          <Text style={styles.venueTitle}>{venueName || 'Đang tải cơ sở...'}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color="#f1c40f" />
            <Text style={styles.ratingText}>4.8 <Text style={{color: '#888'}}>(128 đánh giá)</Text></Text>
          </View>
          <View style={styles.addressRow}>
            <View style={styles.mapIconBox}><Ionicons name="map" size={18} color="#3deb98" /></View>
            {/* Hiển thị địa chỉ thật */}
            <Text style={styles.addressText}>{venueAddress || 'Chưa có thông tin địa chỉ'}</Text>
          </View>
        </View>

        {/* DANH SÁCH SÂN (COURTS THẬT TỪ API) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chọn Sân</Text>
          
          {isLoadingCourts ? (
            <ActivityIndicator size="large" color="#3deb98" style={{ marginTop: 20 }} />
          ) : courts.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#888', marginTop: 10 }}>Cơ sở này chưa có sân nào.</Text>
          ) : (
            courts.map((court, index) => {
              // Xử lý sân đang bảo trì (isActive = false)
              const isAvailable = court.isActive !== false; 

              return (
                <TouchableOpacity 
                  key={court._id} 
                  style={[
                    styles.courtCard, 
                    selectedCourt?._id === court._id && styles.courtCardActive,
                    !isAvailable && { opacity: 0.5 }
                  ]}
                  onPress={() => isAvailable && setSelectedCourt(court)}
                  disabled={!isAvailable}
                >
                  <View style={[styles.courtNumberBox, selectedCourt?._id === court._id && { backgroundColor: '#eafff3' }]}>
                    <Text style={[styles.courtNumberText, selectedCourt?._id === court._id && { color: '#3deb98' }]}>
                      0{index + 1}
                    </Text>
                  </View>
                  <View style={styles.courtDetails}>
                    <Text style={styles.courtName}>{court.code}</Text>
                    <Text style={styles.courtStatus}>
                      {isAvailable ? '🟢 Trống' : '🔴 Đang bảo trì'}
                    </Text>
                  </View>
                  <Text style={styles.courtPrice}>{court.pricePerHour.toLocaleString('vi-VN')}đ<Text style={{fontSize: 12, color: '#888'}}>/h</Text></Text>
                </TouchableOpacity>
              )
            })
          )}
        </View>

        {/* BỘ CHỌN THỜI GIAN ĐẶT SÂN */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thời Gian Đặt Sân</Text>
          <View style={styles.timeBox}>
            <View style={styles.timeRow}>
              <TouchableOpacity style={styles.timeInput} onPress={() => setShowDatePicker(true)}>
                <Text style={styles.timeLabel}>Ngày đặt</Text>
                <View style={styles.timeValueRow}>
                  <Text style={styles.timeValue}>{formatDate}</Text>
                  <Ionicons name="calendar-outline" size={20} color="#888" />
                </View>
              </TouchableOpacity>
              <View style={styles.timeDivider} />
              <TouchableOpacity style={styles.timeInput} onPress={() => setShowTimePicker(true)}>
                <Text style={styles.timeLabel}>Giờ bắt đầu</Text>
                <View style={styles.timeValueRow}>
                  <Text style={styles.timeValue}>{formatTimeStr(startTime)}</Text>
                  <Ionicons name="time-outline" size={20} color="#888" />
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.durationRow}>
              <TouchableOpacity style={styles.durationBtn} onPress={() => duration > 0.5 && setDuration(duration - 0.5)}>
                <Text style={styles.durationBtnText}>-</Text>
              </TouchableOpacity>
              <View style={styles.durationDisplay}>
                <Text style={styles.durationMainText}>
                  {formatTimeStr(startTime)} - {formatTimeStr(endTime)}
                </Text>
                <Text style={styles.durationSubText}>({duration} giờ)</Text>
              </View>
              <TouchableOpacity style={styles.durationBtn} onPress={() => setDuration(duration + 0.5)}>
                <Text style={styles.durationBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* COMPONENT DATE/TIME PICKER ẨN */}
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDate(selectedDate);
          }}
        />
      )}
      {showTimePicker && (
        <DateTimePicker
          value={time}
          mode="time"
          is24Hour={true}
          display="default"
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (selectedTime) setTime(selectedTime);
          }}
        />
      )}

      {/* THANH THANH TOÁN DƯỚI ĐÁY */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom || 20 }]}>
        <View>
          <Text style={styles.totalLabel}>TỔNG TIỀN</Text>
          <Text style={styles.totalPrice}>{totalPrice.toLocaleString('vi-VN')}đ</Text>
        </View>
        <TouchableOpacity 
          style={[styles.bookBtn, (!selectedCourt || isBooking) && { opacity: 0.6 }]} 
          onPress={handleBookNow} 
          disabled={!selectedCourt || isBooking}
        >
          {isBooking ? <ActivityIndicator color="#fff" /> : (
            <>
              <Text style={styles.bookBtnText}>Đặt Sân Ngay</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" style={{marginLeft: 8}} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ... (Giữ nguyên toàn bộ phần const styles = StyleSheet.create({...}) ở đoạn trước, KHÔNG CẦN THAY ĐỔI GÌ) ...

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fcfcfc' },
  imageContainer: { width: '100%', height: 250, position: 'relative' },
  coverImage: { width: '100%', height: '100%' },
  backBtn: { position: 'absolute', left: 20, width: 40, height: 40, backgroundColor: '#fff', borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 5 },
  infoSection: { padding: 20, backgroundColor: '#fff', borderTopLeftRadius: 25, borderTopRightRadius: 25, marginTop: -25 },
  venueTitle: { fontSize: 24, fontWeight: 'bold', color: '#222', marginBottom: 8 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  ratingText: { fontSize: 14, fontWeight: 'bold', marginLeft: 5 },
  addressRow: { flexDirection: 'row', alignItems: 'center' },
  mapIconBox: { width: 32, height: 32, backgroundColor: '#eafff3', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  addressText: { fontSize: 14, color: '#555', flex: 1 },
  
  section: { paddingHorizontal: 20, marginTop: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#222', marginBottom: 15 },
  
  courtCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: '#f0f0f0' },
  courtCardActive: { borderColor: '#3deb98', backgroundColor: '#fafafa' },
  courtNumberBox: { width: 46, height: 46, backgroundColor: '#f0f0f0', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  courtNumberText: { fontSize: 18, fontWeight: 'bold', color: '#777' },
  courtDetails: { flex: 1 },
  courtName: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  courtStatus: { fontSize: 12, color: '#777', marginTop: 4 },
  courtPrice: { fontSize: 16, fontWeight: 'bold', color: '#3deb98' },

  timeBox: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#f0f0f0', overflow: 'hidden' },
  timeRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  timeInput: { flex: 1, padding: 15 },
  timeLabel: { fontSize: 12, color: '#888', marginBottom: 5 },
  timeValueRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timeValue: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  timeDivider: { width: 1, backgroundColor: '#f0f0f0' },
  
  durationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#fafafa' },
  durationBtn: { width: 50, height: 40, backgroundColor: '#f39c12', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  durationBtnText: { fontSize: 24, color: '#fff', fontWeight: 'bold', lineHeight: 28 },
  durationDisplay: { alignItems: 'center' },
  durationMainText: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  durationSubText: { fontSize: 13, color: '#888', marginTop: 2 },

  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#eee' },
  totalLabel: { fontSize: 12, color: '#888', fontWeight: 'bold', letterSpacing: 1 },
  totalPrice: { fontSize: 24, fontWeight: 'bold', color: '#222' },
  bookBtn: { flexDirection: 'row', backgroundColor: '#3deb98', paddingHorizontal: 25, height: 55, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  bookBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});