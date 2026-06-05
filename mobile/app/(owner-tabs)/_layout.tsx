import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function OwnerTabLayout() {
  return (
    <Tabs
      screenOptions={{
        // DÒNG QUAN TRỌNG: Xóa bỏ hoàn toàn tiêu đề (owner-tabs) ở trên cùng
        headerShown: false, 
        tabBarShowLabel: false, 
        tabBarStyle: styles.tabBar,
      }}
    >
      {/* 1. TAB THỐNG KÊ (DASHBOARD) */}
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabItem}>
              <View style={[styles.iconBox, focused && styles.activeIconBox]}>
                <Ionicons 
                  name={focused ? "stats-chart" : "stats-chart-outline"} 
                  size={22} 
                  color={focused ? "#fff" : "#7f8c8d"} 
                />
              </View>
              <Text style={[styles.tabText, focused && styles.activeTabText]}>
                THỐNG KÊ
              </Text>
            </View>
          ),
        }}
      />

      {/* 2. TAB CƠ SỞ */}
      <Tabs.Screen
        name="venues"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabItem}>
              <View style={[styles.iconBox, focused && styles.activeIconBox]}>
                <Ionicons 
                  name={focused ? "business" : "business-outline"} 
                  size={22} 
                  color={focused ? "#fff" : "#7f8c8d"} 
                />
              </View>
              <Text style={[styles.tabText, focused && styles.activeTabText]}>
                CƠ SỞ
              </Text>
            </View>
          ),
        }}
      />

      {/* 3. TAB SÂN BÃI */}
      <Tabs.Screen
        name="courts"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabItem}>
              <View style={[styles.iconBox, focused && styles.activeIconBox]}>
                <Ionicons 
                  name={focused ? "tennisball" : "tennisball-outline"} 
                  size={22} 
                  color={focused ? "#fff" : "#7f8c8d"} 
                />
              </View>
              <Text style={[styles.tabText, focused && styles.activeTabText]}>
                SÂN BÃI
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
    height: 85,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -5 },
    borderTopWidth: 0,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    top: 12,
    width: 80,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    backgroundColor: '#f8f9fa',
  },
  activeIconBox: {
    backgroundColor: '#005baa', // Màu xanh dương chuyên nghiệp cho chủ sân
  },
  tabText: {
    fontSize: 9,
    color: '#7f8c8d',
    fontWeight: '700',
    textAlign: 'center',
  },
  activeTabText: {
    color: '#005baa',
    fontWeight: 'bold',
  }
});