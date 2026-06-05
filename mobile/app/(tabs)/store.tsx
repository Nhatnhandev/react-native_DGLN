import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, Image, ActivityIndicator, Alert, Modal, Linking, ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WebView } from 'react-native-webview';
import axios from 'axios';

export default function StoreScreen() {
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // --- STATE GIỎ HÀNG & THANH TOÁN ---
  const [cart, setCart] = useState<any[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [qrCodeImage, setQrCodeImage] = useState<string | null>(null); // MỚI: State chứa mã QR

  const BASE_URL = 'http://10.0.2.2:4000'; // NHỚ KIỂM TRA ĐÚNG IP CHƯA NHÉ
  const categories = ['All', 'Vợt', 'Cầu', 'Giày', 'Trang phục', 'Nước'];

  useEffect(() => {
    fetchProducts();
  }, [activeCategory]);

  const fetchProducts = async (search = '') => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/api/products?search=${search}&category=${activeCategory}`);
      setProducts(response.data);
    } catch (error) {
      console.log('Lỗi tải sản phẩm:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = (product: any) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.productId === product._id);
      if (existingItem) {
        return prevCart.map(item => item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prevCart, { productId: product._id, name: product.name, price: product.price, quantity: 1, image: product.image }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.productId === productId);
      if (existingItem && existingItem.quantity > 1) {
        return prevCart.map(item => item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item);
      }
      return prevCart.filter(item => item.productId !== productId);
    });
  };

  const totalCartAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // === ĐÃ SỬA: XỬ LÝ THANH TOÁN QUA VNPAY ===
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.post(`${BASE_URL}/api/orders`, 
        { items: cart, totalAmount: totalCartAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const payUrl = response.data.paymentUrl;
      const qrUrl = response.data.qrCode;

      if (qrUrl) {
        setShowCart(false);
        setQrCodeImage(qrUrl); // Nổi ảnh QR lên
      } else if (payUrl) {
        setShowCart(false);
        setCheckoutUrl(payUrl); // Bật trình duyệt VNPay
      }
    } catch (error: any) {
      Alert.alert('Lỗi', 'Không thể tạo đơn hàng. Vui lòng đăng nhập lại.');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderProductItem = ({ item }: any) => {
    const cartItem = cart.find(c => c.productId === item._id);
    return (
      <View style={styles.productCard}>
        <View style={styles.productImageBg}>
          <Image source={{ uri: item.image || 'https://m.media-amazon.com/images/I/51wB7Xq08eL._AC_SL1000_.jpg' }} style={styles.productImage} resizeMode="contain" />
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productBrand}>{item.brand}</Text>
          <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.productPrice}>{item.price.toLocaleString('vi-VN')}đ</Text>
            {cartItem ? (
              <View style={styles.qtyControl}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => removeFromCart(item._id)}>
                  <Text style={styles.qtyText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.qtyNumber}>{cartItem.quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => addToCart(item)}>
                  <Text style={styles.qtyText}>+</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.cartBtn} onPress={() => addToCart(item)} disabled={!item.inStock}>
                <Ionicons name="cart" size={16} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cửa Hàng DGLN</Text>
        <View style={styles.searchBox}>
          <TouchableOpacity onPress={() => fetchProducts(searchQuery)}><Ionicons name="search" size={20} color="#888" /></TouchableOpacity>
          <TextInput 
            placeholder="Tìm vợt, quả cầu, nước..." style={styles.searchInput} value={searchQuery} onChangeText={setSearchQuery} onSubmitEditing={() => fetchProducts(searchQuery)}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => { setSearchQuery(''); fetchProducts(''); }}>
              <Ionicons name="close-circle" size={20} color="#ccc" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.categoryContainer}>
        <FlatList
          horizontal showsHorizontalScrollIndicator={false} data={categories} keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity style={[styles.categoryPill, activeCategory === item && styles.categoryPillActive]} onPress={() => setActiveCategory(item)}>
              <Text style={[styles.categoryText, activeCategory === item && styles.categoryTextActive]}>{item}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        />
      </View>

      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#3deb98" /></View>
      ) : (
        <FlatList
          data={products} keyExtractor={(item) => item._id} renderItem={renderProductItem} numColumns={2}
          columnWrapperStyle={styles.row} contentContainerStyle={styles.listContainer}
        />
      )}

      {totalCartItems > 0 && !showCart && !checkoutUrl && !qrCodeImage && (
        <TouchableOpacity style={[styles.floatingCartBtn, { bottom: insets.bottom + 80 }]} onPress={() => setShowCart(true)}>
          <View style={styles.cartIconWrapper}>
            <Ionicons name="cart" size={24} color="#fff" />
            <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{totalCartItems}</Text></View>
          </View>
          <Text style={styles.floatingCartTotal}>{totalCartAmount.toLocaleString('vi-VN')}đ</Text>
          <Text style={styles.floatingCartAction}>Thanh toán</Text>
        </TouchableOpacity>
      )}

      {/* POPUP GIỎ HÀNG */}
      <Modal visible={showCart} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom || 20 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Giỏ hàng của bạn</Text>
              <TouchableOpacity onPress={() => setShowCart(false)}><Ionicons name="close" size={28} color="#333" /></TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {cart.map((item) => (
                <View key={item.productId} style={styles.cartItem}>
                  <Image source={{ uri: item.image }} style={styles.cartItemImg} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.cartItemName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.cartItemPrice}>{item.price.toLocaleString('vi-VN')}đ</Text>
                  </View>
                  <View style={styles.qtyControl}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => removeFromCart(item.productId)}><Text style={styles.qtyText}>-</Text></TouchableOpacity>
                    <Text style={styles.qtyNumber}>{item.quantity}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => addToCart({_id: item.productId})}><Text style={styles.qtyText}>+</Text></TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={styles.checkoutFooter}>
              <Text style={styles.totalText}>Tổng cộng:</Text>
              <Text style={styles.totalAmount}>{totalCartAmount.toLocaleString('vi-VN')}đ</Text>
            </View>

            {/* ĐỔI NÚT MOMO THÀNH VNPAY */}
            <TouchableOpacity style={styles.vnpayBtn} onPress={handleCheckout} disabled={isProcessing}>
              {isProcessing ? <ActivityIndicator color="#fff" /> : <Text style={styles.vnpayBtnText}>Thanh toán bằng VNPay</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* =========================================
          GIAO DIỆN HIỆN ẢNH MÃ QR VNPAY
          ========================================= */}
      {qrCodeImage && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999, justifyContent: 'center', alignItems: 'center' }]}>
          <View style={{ backgroundColor: '#fff', width: '85%', borderRadius: 24, overflow: 'hidden', elevation: 10, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 20 }}>
            
            <View style={{ backgroundColor: '#005baa', paddingVertical: 20, alignItems: 'center', borderBottomWidth: 4, borderBottomColor: '#ed1c24' }}>
              <Text style={{ color: '#fff', fontSize: 24, fontWeight: '900', letterSpacing: 1 }}>VNPAY</Text>
              <Text style={{ color: '#e0e0e0', fontSize: 13, marginTop: 4, fontWeight: '500' }}>Quét mã QR để thanh toán đơn hàng</Text>
            </View>

            <View style={{ padding: 25, alignItems: 'center' }}>
              <View style={{ backgroundColor: '#fff', padding: 15, borderRadius: 20, borderWidth: 1, borderColor: '#f0f0f0', elevation: 5, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, marginBottom: 20 }}>
                <Image 
                  source={{ uri: qrCodeImage }} 
                  style={{ width: 220, height: 220 }} 
                  resizeMode="contain"
                />
              </View>

              <Text style={{fontSize: 14, color: '#555', textAlign: 'center', marginBottom: 25, lineHeight: 22}}>
                Mở ứng dụng <Text style={{fontWeight: 'bold', color: '#005baa'}}>Ngân hàng</Text> hoặc <Text style={{fontWeight: 'bold', color: '#005baa'}}>Ví VNPAY</Text> để quét mã này.
              </Text>
              
              <TouchableOpacity 
                style={{ backgroundColor: '#222', paddingVertical: 16, borderRadius: 16, width: '100%', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 12 }}
                onPress={() => {
                  setQrCodeImage(null); 
                  setCart([]); // Xóa giỏ hàng sau khi xác nhận
                  Alert.alert('Thành công', 'Đơn hàng của bạn đã được ghi nhận!');
                }}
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
              <TouchableOpacity onPress={() => setCheckoutUrl(null)} style={{padding: 5}}><Text style={{color: '#e74c3c', fontWeight: 'bold'}}>Đóng</Text></TouchableOpacity>
            </View>
            <WebView 
              source={{ uri: checkoutUrl }} style={{ flex: 1 }} 
              onNavigationStateChange={(navState) => {
                // Đổi nhận diện thành vnpay_return
                if (navState.url.includes('vnpay_return')) {
                  setCheckoutUrl(null); 
                  setCart([]); 
                  Alert.alert('Thành công', 'Thanh toán đơn hàng hoàn tất!');
                }
              }}
            />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fcfcfc' },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15, backgroundColor: '#fff' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#222', marginBottom: 15 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f6f8', borderRadius: 12, paddingHorizontal: 15, height: 45 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15 },
  categoryContainer: { backgroundColor: '#fff', paddingBottom: 10 },
  categoryPill: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f0f0f0', marginRight: 10 },
  categoryPillActive: { backgroundColor: '#3deb98' },
  categoryText: { color: '#666', fontWeight: 'bold', fontSize: 13 },
  categoryTextActive: { color: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContainer: { paddingHorizontal: 20, paddingBottom: 150, paddingTop: 15 },
  row: { justifyContent: 'space-between' },
  
  productCard: { width: '48%', backgroundColor: '#fff', borderRadius: 16, marginBottom: 15, borderWidth: 1, borderColor: '#f0f0f0', overflow: 'hidden' },
  productImageBg: { backgroundColor: '#f9f9f9', height: 160, justifyContent: 'center', alignItems: 'center' },
  productImage: { width: '80%', height: '80%' },
  productInfo: { padding: 12 },
  productBrand: { fontSize: 12, color: '#999', marginBottom: 2 },
  productName: { fontSize: 14, fontWeight: 'bold', color: '#222', marginBottom: 10, height: 40 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productPrice: { fontSize: 15, fontWeight: 'bold', color: '#3deb98' },
  cartBtn: { backgroundColor: '#222', width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  
  qtyControl: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0f0f0', borderRadius: 8 },
  qtyBtn: { width: 26, height: 26, justifyContent: 'center', alignItems: 'center' },
  qtyText: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  qtyNumber: { fontSize: 14, fontWeight: 'bold', marginHorizontal: 8 },

  floatingCartBtn: { position: 'absolute', left: 20, right: 20, backgroundColor: '#3deb98', borderRadius: 30, flexDirection: 'row', alignItems: 'center', padding: 15, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
  cartIconWrapper: { position: 'relative', marginRight: 15 },
  cartBadge: { position: 'absolute', top: -5, right: -8, backgroundColor: '#e74c3c', width: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  cartBadgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  floatingCartTotal: { flex: 1, color: '#fff', fontSize: 18, fontWeight: 'bold' },
  floatingCartAction: { color: '#fff', fontSize: 14, fontWeight: '600' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  cartItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 15 },
  cartItemImg: { width: 50, height: 50, borderRadius: 8, backgroundColor: '#f9f9f9' },
  cartItemName: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  cartItemPrice: { fontSize: 14, color: '#3deb98', marginTop: 4 },
  checkoutFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 20 },
  totalText: { fontSize: 18, color: '#666' },
  totalAmount: { fontSize: 22, fontWeight: 'bold', color: '#222' },
  
  // Đã thiết kế lại nút VNPay
  vnpayBtn: { backgroundColor: '#005baa', padding: 16, borderRadius: 12, alignItems: 'center' },
  vnpayBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});