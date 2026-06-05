import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // Thư viện icon có sẵn của Expo

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Giấu thanh tiêu đề mặc định ở trên cùng
        tabBarShowLabel: false, // Ẩn label mặc định để chúng ta tự vẽ cho đẹp
        tabBarStyle: styles.tabBar,
      }}
    >
      {/* 1. TAB TRANG CHỦ (KHÁM PHÁ) - File index.tsx */}
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabItem}>
              <View style={[styles.iconBox, focused && styles.activeIconBox]}>
                <Ionicons 
                  name={focused ? "flash" : "flash-outline"} 
                  size={24} 
                  color={focused ? "#111" : "#7f8c8d"} 
                />
              </View>
              <Text style={[styles.tabText, focused && styles.activeTabText]}>
                KHÁM PHÁ
              </Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Bản đồ', // Dòng này dành cho thanh Header ở trên cùng màn hình
          tabBarShowLabel: false, // Tắt chữ mặc định đi vì mình đã tự vẽ chữ ở dưới rồi
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabItem}>
              <View style={[styles.iconBox, focused && styles.activeIconBox]}>
                {/* Đổi từ nét mảnh (outline) sang in đậm khi được chọn */}
                <Ionicons 
                  name={focused ? "map" : "map-outline"} 
                  size={24} 
                  color={focused ? "#111" : "#7f8c8d"} 
                />
              </View>
              <Text style={[styles.tabText, focused && styles.activeTabText]}>
                BẢN ĐỒ
              </Text>
            </View>
          ),
        }}
      />
      {/* 2. TAB LỊCH SỬ ĐẶT SÂN - File explore.tsx */}
      <Tabs.Screen
        name="explore"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabItem}>
              <View style={[styles.iconBox, focused && styles.activeIconBox]}>
                <Ionicons 
                  name={focused ? "calendar" : "calendar-outline"} 
                  size={24} 
                  color={focused ? "#111" : "#7f8c8d"} 
                />
              </View>
              <Text style={[styles.tabText, focused && styles.activeTabText]}>
                ĐẶT SÂN
              </Text>
            </View>
          ),
        }}
      />

      {/* 3. TAB CỬA HÀNG - File store.tsx */}
      <Tabs.Screen
        name="store"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabItem}>
              <View style={[styles.iconBox, focused && styles.activeIconBox]}>
                <Ionicons 
                  name={focused ? "bag-handle" : "bag-handle-outline"} 
                  size={24} 
                  color={focused ? "#111" : "#7f8c8d"} 
                />
              </View>
              <Text style={[styles.tabText, focused && styles.activeTabText]}>
                CỬA HÀNG
              </Text>
            </View>
          ),
        }}
      />

      {/* 4. TAB CÁ NHÂN - File profile.tsx */}
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabItem}>
              <View style={[styles.iconBox, focused && styles.activeIconBox]}>
                <Ionicons 
                  name={focused ? "person" : "person-outline"} 
                  size={24} 
                  color={focused ? "#111" : "#7f8c8d"} 
                />
              </View>
              <Text style={[styles.tabText, focused && styles.activeTabText]}>
                CÁ NHÂN
              </Text>
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    height: 80, // Chiều cao thanh điều hướng
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -5 },
    borderTopWidth: 0,
  },
  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  activeIconBox: {
    backgroundColor: '#3deb98', // Màu xanh mint rực rỡ như trong ảnh
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    top: 10, 
    width: 80, // Thêm dòng này: Cố định độ rộng để tab không bị bóp méo
  },
  // ... các style khác giữ nguyên
  tabText: {
    fontSize: 10,
    color: '#7f8c8d',
    fontWeight: '600',
    width: 80, // Thêm dòng này: Ép chữ phải trải dài ra
    textAlign: 'center', // Thêm dòng này: Căn giữa chữ
  },
  activeTabText: {
    color: '#3deb98', // Chữ cũng đổi sang màu xanh khi active
    fontWeight: 'bold',
  }
});