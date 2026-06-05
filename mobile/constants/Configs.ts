// mobile/constants/Configs.ts
import { Platform } from 'react-native';

// Địa chỉ IP của máy tính chạy Server
const IP_ADDRESS = '10.0.2.2'; // Thay bằng IP Wifi thật của bạn

export const BASE_URL = Platform.OS === 'android' 
  ? `http://${IP_ADDRESS}:4000` // Dùng cho cả máy thật và giả lập nếu chung Wifi
  : `http://localhost:4000`;    // Dùng cho iOS Simulator

export const API_ENDPOINTS = {
  AUTH: `${BASE_URL}/api/auth`,
  VENUES: `${BASE_URL}/api/venues`,
  BOOKINGS: `${BASE_URL}/api/bookings`,
  PAYMENTS: `${BASE_URL}/api/payments`,
  PRODUCTS: `${BASE_URL}/api/products`,
  ORDERS: `${BASE_URL}/api/orders`,
  OWNER: `${BASE_URL}/api/owner`,
};