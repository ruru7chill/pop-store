import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, X, ShieldAlert, Sparkles, CheckCircle, Copy, Clock, Loader2 } from 'lucide-react';
import { Order, PaymentMethod } from '../types';

interface PaymentModalProps {
  order: Order;
  onPaymentSuccess: (orderId: string) => void;
  onClose: () => void;
}

export default function PaymentModal({ order, onPaymentSuccess, onClose }: PaymentModalProps) {
  const [isPaying, setIsPaying] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes countdown

  // IDR helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSimulatePayment = () => {
    setIsPaying(true);
    // Simulate real bank authorization/payment confirmation delay
    setTimeout(() => {
      setIsPaying(false);
      setPaySuccess(true);
      // Trigger callback on backend
      setTimeout(() => {
        onPaymentSuccess(order.id);
      }, 1500);
    }, 2000);
  };

  const copyVaToClipboard = () => {
    navigator.clipboard.writeText('8806' + Math.floor(10000000 + Math.random() * 90000000));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="payment-gateway-modal">
      
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm cursor-pointer"
        id="payment-backdrop"
      />

      {/* Payment Container */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden z-10 p-6 border border-sky-100 flex flex-col justify-between"
        id="payment-card-body"
      >
        <div>
          {/* Header */}
          <div className="flex justify-between items-center pb-4 border-b border-slate-50">
            <div className="flex items-center gap-2">
              <span className="p-1 px-2 rounded-xl bg-sky-50 text-sky-400 text-xs font-mono font-bold uppercase">SECURE PORTAL</span>
              <h2 className="text-xs font-semibold text-slate-400">Pembayaran Digital</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors cursor-pointer"
              id="payment-close-x"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* TIMER BAR */}
          <div className="mt-4 p-3 bg-amber-50 rounded-2xl flex items-center justify-between text-xs border border-amber-100">
            <div className="flex items-center gap-2 text-amber-800 font-semibold leading-none">
              <Clock className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Selesaikan dalam:</span>
            </div>
            <span className="font-mono text-xs font-bold text-amber-500 bg-white border border-amber-200 px-2 py-0.5 rounded-lg">
              {formatTime(timeLeft)}
            </span>
          </div>

          {/* Billing summary card */}
          <div className="mt-4 p-4 bg-slate-50 rounded-2xl space-y-1.5 text-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-semibold block">TOTAL TAGIHAN</span>
            <p className="text-2xl font-extrabold text-slate-800 tracking-tight">{formatIDR(order.totalPrice)}</p>
            <p className="text-[10px] text-slate-500">Order ID: <span className="font-mono font-bold text-sky-500">#{order.id}</span></p>
          </div>

          {/* PAYMENT INTERACTIVE SCREEN CHANGER BASED ON METHOD */}
          <div className="mt-5 space-y-4" id="inter-payment-screen">
            
            {/* QRIS SCREEN */}
            {order.paymentMethod === 'qris' && (
              <div className="text-center space-y-4">
                <p className="text-xs text-slate-500">Scan QRIS dari aplikasi GoPay, OVO, Dana, LinkAja, BCA, atau M-banking lainnya Chingu ya!</p>
                
                {/* SVG Mockup OR Code */}
                <div className="w-48 h-48 bg-white border-4 border-slate-100 rounded-2xl shadow-sm mx-auto p-2 flex flex-col justify-between relative group select-all">
                  <div className="absolute inset-0 bg-slate-50 flex items-center justify-center p-2 rounded-xl text-slate-400">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-2xl font-bold font-mono tracking-widest text-slate-800">Q R I S</span>
                      <div className="w-24 h-24 bg-slate-800 flex items-center justify-center relative p-1.5 rounded">
                        <div className="w-20 h-20 bg-white grid grid-cols-4 gap-1 p-1">
                          {Array.from({ length: 16 }).map((_, i) => (
                            <div 
                              key={i} 
                              className={`rounded-sm ${(i * 7 + 11) % 3 === 0 || i % 5 === 0 ? 'bg-slate-800' : 'bg-white'}`} 
                            />
                          ))}
                        </div>
                        {/* Center mini logo */}
                        <div className="absolute w-6 h-6 bg-sky-200 text-sky-600 font-bold text-[9px] rounded-full border border-sky-400 flex items-center justify-center font-mono">
                          KPS
                        </div>
                      </div>
                      <span className="text-[8px] uppercase tracking-wider font-mono text-sky-400 font-bold mt-1">REAL-TIME QR COOP</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* GO-PAY / OVO / DANA / SHOPEE-PAY SCREEN */}
            {(order.paymentMethod === 'gopay' || order.paymentMethod === 'ovo' || order.paymentMethod === 'dana' || order.paymentMethod === 'shopeepay') && (
              <div className="text-center space-y-4">
                <div className="p-4 bg-sky-50/50 rounded-2xl border border-sky-100 flex flex-col items-center text-center gap-2">
                  <span className="text-xl">
                    {order.paymentMethod === 'gopay' ? '🟢' : order.paymentMethod === 'ovo' ? '💜' : order.paymentMethod === 'dana' ? '🔵' : '🟠'}
                  </span>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-700">Instant Click-to-Pay Wallet</p>
                    <p className="text-[11px] text-slate-500">Klik tombol bayar di bawah untuk merampungkan pembayaran melalui dompet digital pilihanmu secara instan.</p>
                  </div>
                </div>
              </div>
            )}

            {/* VIRTUAL ACCOUNT SCREEN (BCA or MANDIRI) */}
            {(order.paymentMethod === 'bca_va' || order.paymentMethod === 'mandiri_va') && (
              <div className="space-y-3">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Bank Virtual Account</span>
                    <span className="font-mono text-[10px] uppercase font-bold text-sky-500">
                      {order.paymentMethod === 'bca_va' ? 'BCA' : 'Mandiri'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between p-2.5 bg-white border border-slate-100 rounded-xl items-center">
                    <span className="font-mono font-bold text-slate-700 text-sm tracking-wider">
                      8806 {Math.floor(1000 + Math.random() * 9000)} {Math.floor(1000 + Math.random() * 9000)}
                    </span>
                    <button
                      onClick={copyVaToClipboard}
                      className="cursor-pointer text-[10px] uppercase font-bold bg-sky-50 text-sky-500 p-1 px-2.5 rounded-lg border border-sky-100 hover:bg-sky-100 flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copied ? 'Copied' : 'Salin'}
                    </button>
                  </div>

                  <p className="text-[10px] text-slate-400">Silakan transfer nominal pas ke nomor Virtual Account di atas. Verifikasi akan diproses otomatis.</p>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Action Button trigger simulation */}
        <div className="mt-6 pt-4 border-t border-slate-100 space-y-3 flex flex-col items-stretch">
          
          <AnimatePresence mode="wait">
            {paySuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-emerald-50 text-emerald-800 p-4 border border-emerald-100 rounded-2xl flex flex-col items-center text-center gap-2"
                id="payment-success-badge"
              >
                <CheckCircle className="w-10 h-10 text-emerald-500 fill-emerald-100 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold font-main">PAYMENT SUCCESSFULLY PAID!</h4>
                  <p className="text-[10px] text-emerald-600">Sistem mengonfirmasi transfer pembayaran. Mengalihkan ke Beranda...</p>
                </div>
              </motion.div>
            ) : isPaying ? (
              <button
                disabled
                className="w-full bg-slate-100 text-slate-500 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 border border-slate-200"
              >
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                Memverifikasi Pembayaran...
              </button>
            ) : (
              <button
                onClick={handleSimulatePayment}
                className="cursor-pointer w-full bg-gradient-to-r from-emerald-400 to-sky-400 hover:from-emerald-500 hover:to-sky-500 text-white font-bold py-3.5 rounded-2xl shadow-lg transition-transform hover:scale-[1.01]"
                id="simulate-payment-finish-btn"
              >
                Simulasikan Bayar Terverifikasi ✔
              </button>
            )}
          </AnimatePresence>

          <p className="text-[9px] text-slate-400 flex items-center gap-1 justify-center">
            <Clock className="w-3.5 h-3.5" />
            Keamanan portal diproteksi digital signature K-Pop Store
          </p>
        </div>

      </motion.div>
    </div>
  );
}
