import React, { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingCart, Heart, Sparkles, User, Trash2, Calendar, 
  MapPin, Phone, Mail, LogOut, Check, ArrowRight, X, ShieldAlert 
} from 'lucide-react';

import { Product, CartItem, UserProfile, Order, AppNotification, PaymentMethod } from './types';
import Navbar from './components/Navbar';
import ProductCatalog from './components/ProductCatalog';
import ProductDetailsModal from './components/ProductDetailsModal';
import CheckoutForm from './components/CheckoutForm';
import PaymentModal from './components/PaymentModal';
import OrderStatusTracker from './components/OrderStatusTracker';
import SupportChat from './components/SupportChat';
import NotificationToast from './components/NotificationToast';

export default function App() {
  // Global States
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('kpop_user_profile');
    return saved ? JSON.parse(saved) : null;
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeTab, setActiveTab] = useState<'catalog' | 'orders'>('catalog');
  
  // View states
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // Sub-modal states
  const [activePayingOrder, setActivePayingOrder] = useState<Order | null>(null);
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);
  const [restockEmail, setRestockEmail] = useState('');
  const [restockPhone, setRestockPhone] = useState('');
  const [restockSubscribed, setRestockSubscribed] = useState(false);

  // Manual Signup Modal
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpAddress, setSignUpAddress] = useState('');
  const [signUpError, setSignUpError] = useState('');

  // Currency Formatter
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  // --- API FETCHES ---

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (data.notifications) {
        // Compare new incoming unread notifications with existing state to play beep/alert if necessary
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  // Initial load
  useEffect(() => {
    fetchProducts();
    fetchOrders();
    fetchNotifications();
    
    // Quick Poll Real-time Updates (5-second intervals to poll orders status & automatic notifications)
    const interval = setInterval(() => {
      fetchOrders();
      fetchNotifications();
      fetchProducts(); // Keep stock counts in match sync
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  // Sync profile update to server/storage
  const handleRegisterUser = (profile: UserProfile) => {
    setUser(profile);
    localStorage.setItem('kpop_user_profile', JSON.stringify(profile));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('kpop_user_profile');
    setCart([]);
    setIsCheckoutOpen(false);
    setActiveTab('catalog');
  };

  // --- CART OPERATIONS ---

  const handleAddToCart = (product: Product, quantity: number) => {
    if (product.stock === 0 && !product.isPreOrder) {
      setRestockProduct(product);
      return;
    }

    setCart((prev) => {
      const existingIdx = prev.findIndex((item) => item.product.id === product.id);
      if (existingIdx !== -1) {
        const newCart = [...prev];
        newCart[existingIdx].quantity += quantity;
        return newCart;
      }
      return [...prev, { product, quantity }];
    });

    // Fire in-app feedback toast
    const newNotif: AppNotification = {
      id: 'cart-add-' + Date.now(),
      title: '✨ Ditambahkan ke Keranjang',
      message: `Sukses memasukkan ${quantity}x "${product.name}" ke keranjang belanja Chingu!`,
      type: 'success',
      createdAt: new Date().toISOString(),
      isRead: false
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearNotifications = async () => {
    try {
      await fetch('/api/notifications/read', { method: 'POST' });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDismissSingleNotification = async (id: string) => {
    setNotifications((prev) => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
    } catch (err) {
      console.error('Error marking single notification as read:', err);
    }
  };

  // --- SUBMISSIONS & ORDER CHECKOUTS ---

  const handleOpenSignUpModal = () => {
    setSignUpError('');
    setIsSignUpModalOpen(true);
  };

  const handleManualSignUpSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSignUpError('');
    if (!signUpName.trim()) return setSignUpError('Nama lengkap harus diisi Chingu!');
    if (!signUpEmail.trim() || !signUpEmail.includes('@')) return setSignUpError('Email tidak valid.');
    if (!signUpPhone.trim()) return setSignUpError('Nomor telepon harus diisi.');
    if (!signUpAddress.trim()) return setSignUpError('Alamat pengiriman wajib diisi.');

    const profile: UserProfile = {
      name: signUpName,
      email: signUpEmail,
      phone: signUpPhone,
      shippingAddress: signUpAddress
    };

    handleRegisterUser(profile);
    setIsSignUpModalOpen(false);
  };

  const handleStartCheckout = () => {
    // If basket is empty
    if (cart.length === 0) return;
    
    // Check if registered or logged in
    if (!user) {
      // MANDATORY GATING PRIOR TO PURCHASE ORDER: Must sign up!
      handleOpenSignUpModal();
    } else {
      setIsCheckoutOpen(true);
      setIsCartOpen(false);
    }
  };

  const handleSubmitCheckoutOrder = async (profile: UserProfile, paymentMethod: PaymentMethod) => {
    const itemsPayload = cart.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      image: item.product.image,
      group: item.product.group,
      isPreOrder: item.product.isPreOrder,
      preOrderEstimate: item.product.preOrderEstimate
    }));

    const totalPrice = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const shippingFee = totalPrice >= 1000000 ? 0 : 25000;
    const adminFee = paymentMethod === 'qris' || paymentMethod === 'gopay' ? 1000 : 2500;
    const netTotal = totalPrice + shippingFee + adminFee;

    try {
      // Sync login profile details
      handleRegisterUser(profile);

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: profile,
          items: itemsPayload,
          totalPrice: netTotal,
          paymentMethod
        })
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Terjadi kesalahan saat memproses order.');
        return;
      }

      // Empty basket upon success
      setCart([]);
      setIsCheckoutOpen(false);

      // Open interactive Simulated Payment Gateway Modal for e-wallets or bank transfers
      setActivePayingOrder(data.order);
      fetchOrders();
      fetchNotifications();
      fetchProducts(); // stock counts reduced
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaymentCompleted = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/pay`, { method: 'POST' });
      if (res.ok) {
        setActivePayingOrder(null);
        setActiveTab('orders'); // Jump to visual status order stepper to watch progress!
        fetchOrders();
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- AUTOMATED RESTOCK NOTIFICATION ENROLLMENT ---

  const handleRestockAlertSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!restockProduct || !restockEmail) return;

    try {
      const res = await fetch('/api/restock-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: restockProduct.id,
          productName: restockProduct.name,
          email: restockEmail,
          phone: restockPhone,
          kpopGroup: restockProduct.group
        })
      });

      if (res.ok) {
        setRestockSubscribed(true);
        fetchNotifications();

        // SIMULATION ENGINE: To make the restock alert highly interactive,
        // we automatically trigger a RESTOCK of that specific product on the server 15 seconds later!
        // This causes the backend to fire a real-time Notification Toast.
        setTimeout(async () => {
          try {
            await fetch(`/api/products/${restockProduct.id}/restock`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ quantity: 5 }) // restock 5 items
            });
            fetchProducts();
            fetchNotifications();
          } catch (err) {
            console.error(err);
          }
        }, 15000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulateRestockManual = async (productId: string, quantity: number) => {
    try {
      await fetch(`/api/products/${productId}/restock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity })
      });
      fetchProducts();
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  // Stats
  const subtotalCart = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans selection:bg-sky-100 selection:text-sky-600" id="wave-applet-root">
      
      {/* Real-time floating Notification Push popup toaster */}
      <NotificationToast 
        notifications={notifications} 
        onDismiss={handleDismissSingleNotification} 
      />

      {/* Main Navbar */}
      <Navbar
        cart={cart}
        user={user}
        notifications={notifications}
        onOpenCart={() => setIsCartOpen(true)}
        onClearNotifications={handleClearNotifications}
        onLogout={handleLogout}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          setIsCheckoutOpen(false);
        }}
        activeTab={activeTab}
        onOpenSignUpModal={handleOpenSignUpModal}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          {isCheckoutOpen ? (
            <motion.div
              key="checkout"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
            >
              <CheckoutForm
                cart={cart}
                user={user}
                onBackToCart={() => {
                  setIsCheckoutOpen(false);
                  setIsCartOpen(true);
                }}
                onSubmitCheckout={handleSubmitCheckoutOrder}
              />
            </motion.div>
          ) : activeTab === 'catalog' ? (
            <motion.div
              key="catalog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ProductCatalog
                products={products}
                onViewDetails={(prod) => setSelectedProduct(prod)}
                onOpenRestockModal={(prod) => {
                  setRestockProduct(prod);
                  setRestockSubscribed(false);
                  setRestockEmail('');
                  setRestockPhone('');
                }}
                onSimulateRestock={handleSimulateRestockManual}
              />
            </motion.div>
          ) : (
            <motion.div
              key="orders"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <OrderStatusTracker
                orders={orders}
                onRefresh={() => {
                  fetchOrders();
                  fetchNotifications();
                  fetchProducts();
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-sky-50 py-12 mt-16 text-slate-400 text-xs text-center">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          <div className="flex justify-center items-center gap-1.5 text-slate-700 font-bold">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <span>Chingu Pastel Store</span>
          </div>
          <p className="max-w-md mx-auto text-slate-400 leading-relaxed font-normal">
            Penyedia Terpercaya Album Fisik, Photocard Eksklusif, Lightstick Konser, dan Merchandise Kpop Terlengkap dari Korea Selatan.
          </p>
          <div className="flex justify-center gap-4 text-[11px] font-medium text-slate-500 font-mono">
            <span>STOK REAL-TIME</span>
            <span>•</span>
            <span>SECURE PAYMENT GATEWAY</span>
            <span>•</span>
            <span>GEMINI ASSISTED DUKUNGAN</span>
          </div>
          <p className="text-[10px] text-slate-300 font-mono pt-4">© 2026 Chingu Pastel. Dilindungi Hak Cipta.</p>
        </div>
      </footer>

      {/* FLOAT SUPPORT CHATBOX DRAWER */}
      <SupportChat />

      {/* --- FLOATING SLIDE-OUT SHOPPING CART DRAWER --- */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden" id="shopping-cart-drawer">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm cursor-pointer"
            />

            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full border-l border-sky-50"
              >
                {/* Header */}
                <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <div className="flex items-center gap-2 text-slate-800">
                    <ShoppingCart className="w-5 h-5 text-sky-400" />
                    <h2 className="text-sm sm:text-base font-bold">Keranjang Belanja</h2>
                    <span className="bg-sky-50 text-sky-500 text-[10px] font-bold p-1 px-2 rounded-lg border border-sky-100">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)} items
                    </span>
                  </div>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                </div>

                {/* Items Content */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-3 p-4">
                      <div className="w-14 h-14 bg-sky-50 text-sky-400 rounded-full flex items-center justify-center text-lg shadow-inner">
                        🧸
                      </div>
                      <h4 className="text-slate-800 font-semibold text-xs">Keranjang Belanja Kosong...</h4>
                      <p className="text-slate-400 text-xs leading-relaxed max-w-xs">
                        Masukkan album, photocard, atau lightstick idola chingu dari halaman katalog untuk memulai order!
                      </p>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.product.id} className="flex gap-3 text-xs items-center p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
                        <div className="w-14 h-14 rounded-xl border bg-white overflow-hidden shrink-0">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <p className="font-extrabold text-slate-400 text-[9px] uppercase tracking-wider font-mono">{item.product.group}</p>
                          <h4 className="font-bold text-slate-800 line-clamp-1 leading-snug">{item.product.name}</h4>
                          <p className="font-bold font-mono text-sky-500">{formatIDR(item.product.price)}</p>
                        </div>

                        <div className="flex flex-col items-end justify-between self-stretch gap-2 shrink-0">
                          <button
                            onClick={() => handleRemoveFromCart(item.product.id)}
                            className="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer"
                            title="Remove"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5">
                            <button
                              onClick={() => handleUpdateCartQty(item.product.id, item.quantity - 1)}
                              className="w-5 h-5 rounded hover:bg-slate-50 flex items-center justify-center font-bold text-[10px]"
                            >
                              -
                            </button>
                            <span className="w-6 text-center font-mono font-bold text-[10px]">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleUpdateCartQty(item.product.id, item.quantity + 1)}
                              className="w-5 h-5 rounded hover:bg-slate-50 flex items-center justify-center font-bold text-[10px]"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer Drawer */}
                {cart.length > 0 && (
                  <div className="p-5 border-t border-slate-100 bg-slate-50/50 space-y-4">
                    <div className="flex justify-between items-baseline text-xs font-bold text-slate-700">
                      <span>Total Pesanan</span>
                      <span className="text-base font-extrabold font-mono text-sky-500">{formatIDR(subtotalCart)}</span>
                    </div>
                    
                    <button
                      onClick={handleStartCheckout}
                      className="cursor-pointer w-full bg-sky-400 hover:bg-sky-500 text-white font-bold py-3.5 rounded-2xl shadow-xl shadow-sky-100 transition-all text-xs flex items-center justify-center gap-1"
                    >
                      Beli & Isi Formulir Checkout →
                    </button>
                    <p className="text-[10px] text-slate-400 text-center leading-normal">
                      Sesuai peraturan, Chingu wajib mengonfirmasi alamat pengiriman pada formulir sebelum pembayaran.
                    </p>
                  </div>
                )}

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* --- SINGLE PRODUCT DETAIL MODAL --- */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductDetailsModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
          />
        )}
      </AnimatePresence>

      {/* --- PAYMENT MODAL GATEWAY GATE --- */}
      <AnimatePresence>
        {activePayingOrder && (
          <PaymentModal
            order={activePayingOrder}
            onPaymentSuccess={handlePaymentCompleted}
            onClose={() => setActivePayingOrder(null)}
          />
        )}
      </AnimatePresence>

      {/* --- RESTOCK NOTIFICATION MODAL --- */}
      <AnimatePresence>
        {restockProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="restock-subscription-modal">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRestockProduct(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-md w-full rounded-3xl p-6 shadow-2xl z-10 border border-sky-50 relative"
            >
              <button
                onClick={() => setRestockProduct(null)}
                className="absolute top-4 right-4 p-1 bg-slate-50 border hover:bg-slate-100 text-slate-400 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-4">
                <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto text-lg">
                  🔔
                </div>
                
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800 text-sm">Notifikasi Restock Otomatis</h3>
                  <p className="text-xs text-slate-400">"{restockProduct.name}"</p>
                </div>

                {restockSubscribed ? (
                  <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-2xl space-y-2 text-xs">
                    <p className="font-bold">✓ Pendaftaran Berhasil!</p>
                    <p className="text-emerald-600 leading-normal">
                      Kami akan mengirimi Chingu email atau pesan WhatsApp instan begitu produk ini tiba dari Seoul.
                    </p>
                    <div className="p-2.5 bg-white border border-emerald-50 text-amber-600 font-extrabold rounded-xl mt-2 animate-pulse text-[10px] tracking-wide uppercase font-mono">
                      ⭐ Simulasi: Admin akan merestock item ini dalam waktu 15 detik untuk menguji notifikasi!
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRestockAlertSubmit} className="space-y-3.5 text-left">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600">Alamat Email</label>
                      <input
                        type="email"
                        required
                        placeholder="cth. nabilautomo@gmail.com"
                        value={restockEmail}
                        onChange={(e) => setRestockEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs focus:border-sky-300"
                        id="restock-email"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600">Nomor Telepon / WhatsApp</label>
                      <input
                        type="tel"
                        placeholder="cth. 08123456789 (Opsional)"
                        value={restockPhone}
                        onChange={(e) => setRestockPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs focus:border-sky-300"
                        id="restock-phone"
                      />
                    </div>

                    <button
                      type="submit"
                      className="cursor-pointer w-full bg-sky-400 hover:bg-sky-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-sky-100 transition-colors text-xs"
                      id="restock-alert-submit-btn"
                    >
                      Daftarkan Alarm Saya 🔔
                    </button>
                    
                    <p className="text-[10px] text-slate-400 text-center leading-normal">
                      Data ini sepenuhnya dilindungi enkripsi K-Pop Pastel Store. Anda akan dikeluarkan dari antrean begitu notifikasi pertama dikirimkan.
                    </p>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- FORCE SIGN UP MODAL GATER --- */}
      <AnimatePresence>
        {isSignUpModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="mandatory-sign-up-modal">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSignUpModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-md w-full rounded-3xl p-6 shadow-2xl z-10 border border-sky-50 relative space-y-4"
            >
              <button
                onClick={() => setIsSignUpModalOpen(false)}
                className="absolute top-4 right-4 p-1 bg-slate-50 border hover:bg-slate-100 text-slate-400 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-sky-50 text-sky-400 rounded-full flex items-center justify-center mx-auto text-lg">
                  🌸
                </div>
                <h3 className="font-bold text-slate-800 text-sm">Pendaftaran Akun Kpopers</h3>
                <p className="text-xs text-slate-400">
                  Untuk melihat katalog dan harga Chingu bebas menjelajah. Namun untuk melakukan pemesanan album/photocard wajib mendaftar sekali di bawah ini.
                </p>
              </div>

              {signUpError && (
                <div className="p-3 bg-rose-50 text-rose-600 font-semibold text-xs rounded-xl border border-rose-100">
                  {signUpError}
                </div>
              )}

              <form onSubmit={handleManualSignUpSubmit} className="space-y-3.5 text-left">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    placeholder="cth. Nabila Utomo"
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs focus:border-sky-300"
                    id="reg-name"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Alamat Email</label>
                  <input
                    type="email"
                    required
                    placeholder="cth. nabilautomo@gmail.com"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs focus:border-sky-300"
                    id="reg-email"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Nomor Telepon / WhatsApp</label>
                  <input
                    type="tel"
                    required
                    placeholder="cth. 0812345678"
                    value={signUpPhone}
                    onChange={(e) => setSignUpPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs focus:border-sky-300"
                    id="reg-phone"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Alamat Pengiriman</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="cth. Jl. Melati No.12, Kebayoran Baru, Jakarta Selatan"
                    value={signUpAddress}
                    onChange={(e) => setSignUpAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs focus:border-sky-300 resize-none"
                    id="reg-address"
                  />
                </div>

                <button
                  type="submit"
                  className="cursor-pointer w-full bg-sky-400 hover:bg-sky-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-sky-100 transition-colors text-xs"
                  id="reg-submit-btn"
                >
                  Daftar Akun Chingu & Lanjutkan ✔
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
