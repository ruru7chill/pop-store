import { useState } from 'react';
import { ShoppingCart, Bell, Heart, Sparkles, User, LogOut, Check, ChevronDown, BookOpen } from 'lucide-react';
import { CartItem, AppNotification, UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  cart: CartItem[];
  user: UserProfile | null;
  notifications: AppNotification[];
  onOpenCart: () => void;
  onClearNotifications: () => void;
  onLogout: () => void;
  onChangeTab: (tab: 'catalog' | 'orders') => void;
  activeTab: 'catalog' | 'orders';
  onOpenSignUpModal: () => void;
}

export default function Navbar({
  cart,
  user,
  notifications,
  onOpenCart,
  onClearNotifications,
  onLogout,
  onChangeTab,
  activeTab,
  onOpenSignUpModal
}: NavbarProps) {
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifications = notifications.filter(n => !n.isRead);

  return (
    <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-sky-50 shadow-sm" id="main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* LOGO AREA */}
        <div 
          className="flex items-center gap-2 cursor-pointer group shrink-0" 
          onClick={() => onChangeTab('catalog')}
          id="navbar-logo-area"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-300 via-sky-100 to-rose-200 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-sky-500 fill-sky-200" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-800">
              Chingu<span className="text-sky-400 font-semibold text-sm">Pastel</span>
            </h1>
            <p className="text-[10px] text-slate-400 -mt-1 font-mono tracking-wider">K-POP OFFICIAL STORE</p>
          </div>
        </div>

        {/* NAVIGATION LINX */}
        <nav className="hidden md:flex items-center gap-1.5" id="navbar-links">
          <button
            onClick={() => onChangeTab('catalog')}
            className={`px-4 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-sky-50 text-sky-500'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
            id="tab-catalog-btn"
          >
            Catalog Barang
          </button>
          <button
            onClick={() => onChangeTab('orders')}
            className={`px-4 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-sky-50 text-sky-500'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
            id="tab-orders-btn"
          >
            Pesanan Saya {user && '✓'}
          </button>
        </nav>

        {/* UTILITY BAR */}
        <div className="flex items-center gap-2 sm:gap-4" id="navbar-utility-bar">
          
          {/* CATALOG / ORDERS SWITCHER FOR MOBILE */}
          <div className="md:hidden flex bg-slate-100 rounded-full p-0.5 max-sm:text-[10px]">
            <button
              onClick={() => onChangeTab('catalog')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer ${
                activeTab === 'catalog' ? 'bg-white text-sky-400 shadow-sm' : 'text-slate-500'
              }`}
            >
              Catalog
            </button>
            <button
              onClick={() => onChangeTab('orders')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer ${
                activeTab === 'orders' ? 'bg-white text-sky-400 shadow-sm' : 'text-slate-500'
              }`}
            >
              Pesanan
            </button>
          </div>

          {/* NOTIFICATION LOG DROPDOWN */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotificationDropdown(!showNotificationDropdown);
                setShowUserDropdown(false);
              }}
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-full relative transition-colors cursor-pointer"
              id="notification-center-trigger"
              aria-label="Notification center"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications.length > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-400 text-[10px] font-bold text-white ring-2 ring-white animate-bounce-short">
                  {unreadNotifications.length}
                </span>
              )}
            </button>

            {/* DROPDOWN */}
            <AnimatePresence>
              {showNotificationDropdown && (
                <>
                  {/* Backdrop */}
                  <div className="fixed inset-0 z-10" onClick={() => setShowNotificationDropdown(false)} />
                  
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-100 rounded-2xl shadow-xl z-20 overflow-hidden"
                    id="notification-dropdown-menu"
                  >
                    <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                      <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500 font-mono">
                        Notifikasi Real-Time ({notifications.length})
                      </h3>
                      {unreadNotifications.length > 0 && (
                        <button
                          onClick={() => {
                            onClearNotifications();
                            setShowNotificationDropdown(false);
                          }}
                          className="text-[10px] bg-sky-50 text-sky-500 hover:bg-sky-100 font-semibold px-2 py-1 rounded-md transition-colors cursor-pointer"
                          id="mark-all-read-btn"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 text-xs">
                          Belum ada update status pesanan atau promo terbaru. 😊
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            className={`p-3.5 text-xs transition-colors hover:bg-slate-50/50 flex gap-3 ${
                              !notif.isRead ? 'bg-sky-50/20' : ''
                            }`}
                          >
                            <span className="text-base shrink-0 mt-0.5">
                              {notif.type === 'success' ? '✅' : notif.type === 'alert' ? '🔔' : '✨'}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-800 leading-snug">{notif.title}</p>
                              <p className="text-slate-500 mt-1 leading-relaxed">{notif.message}</p>
                              <span className="text-[9px] text-slate-400 font-mono mt-1.5 block">
                                {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* SHOPPING CART TRIGGER */}
          <button
            onClick={onOpenCart}
            className="p-2.5 bg-sky-50 hover:bg-sky-100/90 text-sky-500 rounded-full relative transition-all flex items-center justify-center group cursor-pointer"
            id="shopping-cart-trigger"
            aria-label="View Cart"
          >
            <ShoppingCart className="w-5 h-5 group-hover:scale-105 transition-transform" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-400 text-[10px] font-bold text-white ring-2 ring-sky-50">
                {cartItemsCount}
              </span>
            )}
          </button>

          {/* PROFILE SYSTEM SECTION */}
          <div className="relative shrink-0">
            {user ? (
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1 px-2.5 hover:bg-slate-50 rounded-full border border-slate-100 transition-colors cursor-pointer text-xs"
                id="user-profile-trigger"
              >
                <div className="w-6 h-6 rounded-full bg-sky-200 text-sky-600 font-bold text-xs flex items-center justify-center shrink-0">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline font-medium text-slate-700 max-w-[80px] truncate">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              </button>
            ) : (
              <button
                onClick={onOpenSignUpModal}
                className="cursor-pointer text-xs font-semibold bg-sky-400 text-white hover:bg-sky-500 px-4 py-2 rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
                id="navbar-sign-in-btn"
              >
                <User className="w-3.5 h-3.5" />
                Daftar Akun
              </button>
            )}

            {/* USER SETTINGS DROPDOWN */}
            <AnimatePresence>
              {showUserDropdown && user && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowUserDropdown(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 bg-white border border-slate-100 rounded-2xl shadow-xl z-20 overflow-hidden"
                    id="user-settings-dropdown"
                  >
                    <div className="p-3 bg-slate-50 border-b border-slate-100 text-xs">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">Registered Chingu</p>
                      <p className="font-bold text-slate-800 truncate mt-0.5">{user.name}</p>
                      <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                    </div>

                    <div className="p-1">
                      <button
                        onClick={() => {
                          onChangeTab('orders');
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-sky-50/50 text-slate-700 text-xs font-medium transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        📦 Pesanan Saya
                      </button>
                      <button
                        onClick={() => {
                          onLogout();
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-rose-50 text-rose-500 text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer"
                        id="logout-dropdown-btn"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Keluar Akun
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>
    </header>
  );
}
