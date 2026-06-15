import React, { useState, useEffect, FormEvent } from 'react';
import { UserProfile, CartItem, PaymentMethod } from '../types';
import { ShoppingBag, ChevronLeft, CreditCard, Sparkles, MapPin, Phone, Mail, User, Info, ShieldCheck } from 'lucide-react';

interface CheckoutFormProps {
  cart: CartItem[];
  user: UserProfile | null;
  onBackToCart: () => void;
  onSubmitCheckout: (userProfile: UserProfile, paymentMethod: PaymentMethod) => void;
}

export default function CheckoutForm({ cart, user, onBackToCart, onSubmitCheckout }: CheckoutFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('gopay');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [errorText, setErrorText] = useState('');

  // Hydrate form if user is already logged in
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone);
      setAddress(user.shippingAddress);
    }
  }, [user]);

  // Calculations
  const totalPrice = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shippingFee = totalPrice >= 1000000 ? 0 : 25000; // Free shipping above 1jt
  const adminFee = paymentMethod === 'qris' || paymentMethod === 'gopay' ? 1000 : 2500;
  const finalPrice = totalPrice + shippingFee + adminFee;

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorText('');

    if (!name.trim()) return setErrorText('Nama lengkap wajib diisi para Chingu!');
    if (!email.trim() || !email.includes('@')) return setErrorText('Email tidak valid. Harap isi email aktifmu!');
    if (!phone.trim() || phone.length < 9) return setErrorText('Nomor telepon tidak valid untuk notifikasi SMS/WhatsApp!');
    if (!address.trim() || address.length < 10) return setErrorText('Alamat pengiriman harus lengkap beserta kota dan kode pos!');
    if (!agreeTerms) return setErrorText('Chingu harus menyetujui ketentuan pemesanan terlebih dahulu.');

    const profile: UserProfile = {
      name,
      email,
      phone,
      shippingAddress: address
    };

    onSubmitCheckout(profile, paymentMethod);
  };

  const paymentOptions: { id: PaymentMethod; name: string; type: 'ewallet' | 'va' | 'qris'; logo: string }[] = [
    { id: 'gopay', name: 'GoPay', type: 'ewallet', logo: '🟢' },
    { id: 'ovo', name: 'OVO Cash', type: 'ewallet', logo: '💜' },
    { id: 'dana', name: 'DANA Wallet', type: 'ewallet', logo: '🔵' },
    { id: 'shopeepay', name: 'ShopeePay', type: 'ewallet', logo: '🟠' },
    { id: 'qris', name: 'QRIS (Gopay/OVO/Dana/LinkAja)', type: 'qris', logo: '📸' },
    { id: 'bca_va', name: 'BCA Virtual Account', type: 'va', logo: '🏦' },
    { id: 'mandiri_va', name: 'Mandiri Virtual Account', type: 'va', logo: '🏦' }
  ];

  const hasPreOrder = cart.some(i => i.product.isPreOrder);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="checkout-form-container">
      
      {/* LEFT COLUMN: Registration and Payment choice */}
      <form onSubmit={handleFormSubmit} className="lg:col-span-7 bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm" id="checkout-form">
        
        <div className="flex items-center gap-2 mb-2 pb-4 border-b border-slate-50">
          <button
            type="button"
            onClick={onBackToCart}
            className="p-1 px-2.5 rounded-xl text-xs bg-slate-50 border hover:bg-slate-100 font-semibold text-slate-600 transition-colors cursor-pointer"
          >
            ← Kembali
          </button>
          <div className="ml-2">
            <span className="text-[10px] font-bold font-mono tracking-wider text-sky-400 block">Langkah Akhir</span>
            <h2 className="text-sm sm:text-base font-bold text-slate-800 leading-none">Pendaftaran & Konfigurasi Kirim</h2>
          </div>
        </div>

        {errorText && (
          <div className="p-4 bg-rose-50 text-rose-600 text-xs font-semibold rounded-2xl border border-rose-100">
            {errorText}
          </div>
        )}

        {/* SECTION 1: MANDATORY REGISTER */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-sky-50 text-sky-400 font-bold text-xs flex items-center justify-center border border-sky-100 leading-none">1</span>
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 font-mono">Daftar Akun Chingu Baru</h3>
          </div>

          {user ? (
            <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-2xl border border-emerald-100 flex items-center gap-2">
              <span>✓ Akun Terdaftar: {user.name} ({user.email}). Detail otomatis tersemat!</span>
            </div>
          ) : (
            <p className="text-[11px] text-slate-400 leading-relaxed bg-sky-50/50 p-3 rounded-2xl border border-sky-100/50">
              * Sesuai ketentuan, Anda tidak perlu login untuk sekedar melihat katalog, namun wajib mengisi formulir pendaftaran sekali di bawah ini untuk merampungkan transaksi order.
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-slate-400" /> Nama Lengkap</label>
              <input
                type="text"
                placeholder="cth. Nabila Utomo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 focus:border-sky-300 rounded-xl p-2.5 text-xs font-medium"
                id="checkout-name"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> Alamat Email Aktif</label>
              <input
                type="email"
                placeholder="cth. user@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 focus:border-sky-300 rounded-xl p-2.5 text-xs font-medium"
                id="checkout-email"
              />
            </div>

          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" /> Nomor Telepon atau WhatsApp
            </label>
            <input
              type="tel"
              placeholder="cth. 081234567890 (Digunakan untuk notifikasi pembaharuan status pesanan)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 focus:border-sky-300 rounded-xl p-2.5 text-xs font-medium"
              id="checkout-phone"
            />
          </div>

          {/* Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /> Alamat Pengiriman Lengkap</label>
            <textarea
              rows={3}
              placeholder="Sebutkan jalan, nomor rumah, RT/RW, kecamatan, kelurahan, kota, provinsi, dan kode pos tujuan."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 focus:border-sky-300 rounded-xl p-2.5 text-xs font-medium"
              id="checkout-address"
            />
          </div>

        </div>

        {/* SECTION 2: DIGITAL LOCAL PAYMENTS */}
        <div className="space-y-4 pt-4 border-t border-slate-50">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-sky-50 text-sky-400 font-bold text-xs flex items-center justify-center border border-sky-100 leading-none">2</span>
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 font-mono">Pilih Metode Transaksi</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="payment-methods-grid">
            {paymentOptions.map((opt) => (
              <label
                key={opt.id}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  paymentMethod === opt.id
                    ? 'border-sky-300 bg-sky-50/20 shadow-inner'
                    : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">{opt.logo}</span>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-700">{opt.name}</p>
                    <p className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">{opt.type}</p>
                  </div>
                </div>
                <input
                  type="radio"
                  name="payment_choice"
                  checked={paymentMethod === opt.id}
                  onChange={() => setPaymentMethod(opt.id)}
                  className="accent-sky-400 focus:ring-0"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Agree options */}
        <div className="pt-4 border-t border-slate-50 space-y-3">
          <label className="flex items-start gap-2.5 text-xs text-slate-500 cursor-pointer">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 accent-sky-400"
            />
            <span>
              Saya menyetujui bahwa semua data pendaftaran & detail pesanan di atas adalah benar serta jaminan pesanan bersifat final.
            </span>
          </label>
        </div>

        {/* Safe security layout */}
        <div className="p-4 bg-sky-50/50 rounded-2xl border border-sky-100 flex items-start gap-2.5 text-[11px] text-sky-700 leading-normal">
          <ShieldCheck className="w-5 h-5 shrink-0 text-sky-500" />
          <p>
            Semua pembayaran digital diproteksi enkripsi modern Secure VA / instant QRIS. Sistem kami akan membaca pembayaran otomatis secara real-time demi pengalaman checkout tercepat.
          </p>
        </div>

        <button
          type="submit"
          className="cursor-pointer w-full bg-gradient-to-r from-sky-400 to-indigo-400 hover:from-sky-500 hover:to-indigo-500 text-white font-bold py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-1"
          id="checkout-submit-btn"
        >
          Konfirmasi Pesanan & Bayar {formatIDR(finalPrice)} →
        </button>

      </form>

      {/* RIGHT COLUMN: Order Inclusions detail preview */}
      <div className="lg:col-span-5 bg-slate-50/70 border border-sky-100/50 rounded-3xl p-6 space-y-6 shrink-0" id="checkout-summary-section">
        <div>
          <span className="text-[9px] font-extrabold uppercase font-mono tracking-widest text-sky-400">Your Basket</span>
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">Ringkasan Keranjang Belanja</h3>
        </div>

        {/* Items mapping list */}
        <div className="divide-y divide-slate-200/50 max-h-60 overflow-y-auto pr-1">
          {cart.map((item) => (
            <div key={item.product.id} className="py-3 flex gap-3 text-xs">
              <div className="w-12 h-12 rounded-xl bg-white border overflow-hidden shrink-0">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-800 line-clamp-1 leading-snug">{item.product.name}</p>
                <div className="flex justify-between text-[10px] text-slate-400 font-medium mt-1">
                  <span>{item.quantity} x {formatIDR(item.product.price)}</span>
                  <span className="font-bold text-slate-600 font-mono">{formatIDR(item.product.price * item.quantity)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Transparent pre-order details */}
        {hasPreOrder && (
          <div className="p-3 bg-violet-50 text-violet-700 text-[10.5px] rounded-2xl border border-violet-100 flex flex-col gap-1 leading-normal">
            <span className="font-bold flex items-center gap-1 text-[11px]">👾 Terdapat Barang Pre-Order</span>
            <p className="text-violet-600">Estimasi rilis barang di Korea bervariasi. Pengiriman ke Alamat Chingu akan dilakukan serentak setelah semua barang PO tiba di warehouse Jakarta kami.</p>
          </div>
        )}

        {/* Pricing Summary */}
        <div className="pt-4 border-t border-slate-200 text-xs space-y-2">
          
          <div className="flex justify-between font-medium text-slate-500">
            <span>Subtotal Produk</span>
            <span className="font-mono text-slate-700">{formatIDR(totalPrice)}</span>
          </div>

          <div className="flex justify-between font-medium text-slate-500">
            <span>Biaya Pengiriman</span>
            <span className="font-mono text-slate-700">
              {shippingFee === 0 ? <span className="text-emerald-500 font-bold">GRATIS (Promo)</span> : formatIDR(shippingFee)}
            </span>
          </div>

          <div className="flex justify-between font-medium text-slate-500">
            <span>Biaya Layanan ({paymentMethod.toUpperCase()})</span>
            <span className="font-mono text-slate-700">{formatIDR(adminFee)}</span>
          </div>

          <div className="pt-3 border-t border-dashed flex justify-between items-baseline text-slate-800">
            <span className="font-bold text-sm">Total Tagihan</span>
            <span className="text-lg font-bold font-mono text-sky-500">{formatIDR(finalPrice)}</span>
          </div>

        </div>

      </div>

    </div>
  );
}
