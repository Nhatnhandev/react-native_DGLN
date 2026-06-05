import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, Text, Dimensions, ActivityIndicator } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const [location, setLocation] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Dữ liệu mẫu các sân cầu lông (Mình set sẵn tọa độ quanh khu vực Bình Dương/Thủ Dầu Một)
  const courts = [
    { id: 1, name: 'Sân Cầu Lông DGLN (Cơ sở 1)', lat: 10.9806, lng: 106.6745, address: 'Phú Hòa, TP. Thủ Dầu Một', price: '60.000đ/h' },
    { id: 2, name: 'Sân Cầu Lông TDMU', lat: 10.9850, lng: 106.6800, address: 'KDC Phú Hòa, Bình Dương', price: '50.000đ/h' },
    { id: 3, name: 'Sân Long Tân', lat: 11.0000, lng: 106.7000, address: 'Xã Long Hòa mới, Bình Dương', price: '55.000đ/h' },
  ];
    const filteredCourts = courts.filter(court => 
        court.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        court.address.toLowerCase().includes(searchQuery.toLowerCase())
    );
// Xin quyền định vị và lấy vị trí an toàn
  useEffect(() => {
    (async () => {
      try {
        // 1. Xin quyền
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.log('Từ chối quyền truy cập vị trí');
          return;
        }

        // 2. Kiểm tra xem điện thoại có đang BẬT nút GPS không
        let isGpsOn = await Location.hasServicesEnabledAsync();
        if (!isGpsOn) {
          console.log('GPS đang tắt, dùng vị trí mặc định.');
          // Bạn có thể bật Alert nhắc user bật GPS ở đây nếu muốn
          return; 
        }

        // 3. Lấy vị trí (Nếu GPS bật thì mới lấy để không bị lỗi)
        let currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation.coords);

      } catch (error) {
        console.log('Lỗi định vị:', error);
        // Bắt lỗi tại đây để App không bị crash văng ra ngoài
      }
    })();
  }, []);
  return (
    <View style={styles.container}>
      {/* KHU VỰC BẢN ĐỒ */}
      <MapView
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          latitude: 10.9806, // Tọa độ trung tâm mặc định (Bình Dương)
          longitude: 106.6745,
          latitudeDelta: 0.05, // Độ zoom
          longitudeDelta: 0.05,
        }}
        showsUserLocation={true} // Hiện chấm xanh vị trí của mình
        showsMyLocationButton={false}
      >
        {/* Render các Marker (Ghim) sân cầu lông */}
        {filteredCourts.map((court) => (
          <Marker
            key={court.id}
            coordinate={{ latitude: court.lat, longitude: court.lng }}
          >
            <Ionicons name="location" size={40} color="#e74c3c" />
            <Callout style={styles.callout}>
              <Text style={styles.calloutTitle}>{court.name}</Text>
              <Text style={styles.calloutText}>{court.address}</Text>
              <Text style={styles.calloutPrice}>{court.price}</Text>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* THANH TÌM KIẾM NỔI BÊN TRÊN */}
      <View style={[styles.searchContainer, { top: insets.top + 10 }]}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={22} color="#888" style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm sân quanh đây..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#888"
          />
          <Ionicons name="options-outline" size={22} color="#3deb98" />
        </View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  searchContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 1, // Đẩy lên trên cùng
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 55,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  searchInput: { flex: 1, fontSize: 16 },
  callout: { width: 200, padding: 5 },
  calloutTitle: { fontWeight: 'bold', fontSize: 14, marginBottom: 2 },
  calloutText: { fontSize: 12, color: '#555', marginBottom: 2 },
  calloutPrice: { fontSize: 13, color: '#3deb98', fontWeight: 'bold' }
});