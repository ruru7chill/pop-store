import { useState } from 'react';
import { Order, OrderStatus } from '../types';
import { Package, Clock, ShieldCheck, Truck, Sparkles, Check, ChevronRight, ListCollapse, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface OrderStatusTrackerProps {
  orders: Order[];
  onRefresh: () => void;
}

export default function OrderStatusTracker({ orders, onRefresh }: OrderStatusTrackerProps) {
  // Format price into IDR Currency representation
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  const getStatusDetails = (status: OrderStatus) => {
    switch (status) {
      case 'pending_payment':
        return { label: 'Menunggu Pembayaran', color: 'text-amber-500 bg-amber-50 border-amber-100', step: 1 };
      case 'paid':
        return { label: 'Pembayaran Diverifikasi', color: 'text-emerald-500 bg-emerald-50 border-emerald-100', step: 2 };
      case 'processing':
        return { label: 'Sedang Dikemas (Gudang)', color: 'text-sky-500 bg-sky-50 border-sky-100', step: 3 };
      case 'shipped':
        return { label: 'Dalam Pengiriman Kurir', color: 'text-indigo-500 bg-indigo-50 border-indigo-100', step: 4 };
      case 'delivered':
        return { label: 'Sampai di Tujuan (Selesai)', color: 'text-teal-500 bg-teal-50 border-teal-100', step: 5 };
    }
  };

  const steps = [
    { title: 'Dibuat', icon: Clock },
    { title: 'Diverifikasi', icon: ShieldCheck },
    { title: 'Diproses', icon: Package },
    { title: 'Dikirim', icon: Truck },
    { title: 'Selesai', icon: Check }
  ];

  return (
    <div className="space-y-6" id="order-status-tracker-section">
      
      {/* Tracker Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 sm:p-6 border border-sky-100/50 rounded-3xl shadow-sm">
        <div>
          <span className="text-[9px] font-extrabold uppercase font-mono text-sky-400 tracking-wider">Order Monitoring</span>
          <h2 className="text-sm sm:text-base font-bold text-slate-800 leading-tight">Lacak Status Pengiriman Barang</h2>
          <p className="text-slate-400 text-xs mt-1">Status pesanan K-pop diperbarui secara real-time otomatis oleh sistem logistik kami.</p>
        </div>
        <button
          onClick={onRefresh}
          className="cursor-pointer text-xs font-semibold bg-sky-50 text-sky-500 hover:bg-sky-100 p-2.5 px-4 rounded-xl border border-sky-100 transition-all flex items-center gap-1.5 self-stretch sm:self-auto justify-center"
          id="refresh-orders-btn"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Perbarui Status (Simulasi)
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border rounded-3xl p-16 text-center space-y-3 shadow-inner" id="no-orders-fallback">
          <div className="w-14 h-14 bg-sky-50 text-sky-400 rounded-full flex items-center justify-center mx-auto text-lg font-bold">
            🛒
          </div>
          <h3 className="text-slate-800 font-semibold text-sm">Belum ada pesanan aktif Chingu...</h3>
          <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
            Daftar, pilih album favoritmu, checkout, dan saksikan pergerakan status pengiriman paketmu secara real-time di halaman ini!
          </p>
        </div>
      ) : (
        <div className="space-y-6" id="orders-stack-list">
          {orders.map((ord) => {
            const statusInfo = getStatusDetails(ord.status);
            const currentStep = statusInfo.step;

            return (
              <div
                key={ord.id}
                className="bg-white border border-slate-100 rounded-3xl p-5 sm:p-6 space-y-6 shadow-sm hover:shadow-md transition-shadow"
                id={`order-block-${ord.id}`}
              >
                {/* Meta details Header row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="space-y-0.5">
                    <p className="text-[10px] uppercase font-mono font-bold text-slate-400">Order Reference</p>
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <span>ID:</span>
                      <span className="font-mono text-sky-500 font-extrabold">#{ord.id}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs text-slate-500 font-normal">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Status Pillar */}
                    <span className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-xl border ${statusInfo.color}`}>
                      {statusInfo.label}
                    </span>
                    {/* Payment methods icon */}
                    <span className="text-xs font-mono font-bold bg-slate-50 text-slate-500 border p-1.5 px-3 rounded-xl uppercase">
                      {ord.paymentMethod.replace('_va', ' VA').toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* VISUAL STEPPER TIMELINE */}
                <div className="py-2" id="order-stepper-progress">
                  <div className="relative flex items-center justify-between">
                    
                    {/* Background Progress connect line */}
                    <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-slate-100 z-0" />
                    
                    {/* Active Connect Line */}
                    <div 
                      className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-sky-400 to-indigo-400 z-0 transition-all duration-700"
                      style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                    />

                    {/* Step Nodes */}
                    {steps.map((st, index) => {
                      const Icon = st.icon;
                      const isCompleted = index + 1 < currentStep;
                      const isActive = index + 1 === currentStep;
                      
                      return (
                        <div key={index} className="flex flex-col items-center relative z-10 shrink-0">
                          <div 
                            className={`w-11 h-11 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${
                              isCompleted 
                                ? 'bg-sky-400 text-white border-white shadow-md shadow-sky-100' 
                                : isActive 
                                ? 'bg-white text-indigo-500 border-sky-300 shadow-xl' 
                                : 'bg-white text-slate-300 border-slate-100 shadow-sm'
                            }`}
                          >
                            <Icon className={`w-4 h-4 ${isActive ? 'animate-bounce-short' : ''}`} />
                          </div>
                          <span className={`text-[10px] font-bold mt-2 font-main tracking-tight ${
                            isActive ? 'text-indigo-500 font-extrabold' : isCompleted ? 'text-slate-500' : 'text-slate-400'
                          }`}>
                            {st.title}
                          </span>
                        </div>
                      );
                    })}

                  </div>
                </div>

                {/* Grid details & items summary */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-slate-100">
                  
                  {/* Delivery Location & details */}
                  <div className="md:col-span-5 space-y-4">
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase font-mono tracking-wider text-slate-400">Penerima Paket</p>
                      <p className="text-xs font-bold text-slate-700">{ord.user.name}</p>
                      <p className="text-xs text-slate-500 font-mono">{ord.user.phone} • {ord.user.email}</p>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <p className="text-[10px] font-bold uppercase font-mono tracking-wider text-slate-400">Alamat Kiriman</p>
                      <p className="text-slate-500 leading-relaxed font-normal">{ord.user.shippingAddress}</p>
                    </div>

                    {ord.trackingNumber && (
                      <div className="p-3 bg-slate-50 border rounded-2xl flex justify-between items-center text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400">Resi Kurir J&T Cargo</span>
                          <p className="font-mono font-bold text-slate-700 mt-0.5">{ord.trackingNumber}</p>
                        </div>
                        <span className="text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-100 font-bold px-2 py-0.5 rounded-md uppercase">
                          Aktif Pelacakan
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Purchased items list */}
                  <div className="md:col-span-7 bg-slate-50/50 p-4 rounded-3xl border border-slate-100/50 flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold uppercase font-mono tracking-wider text-slate-400">Item Terdaftar ({ord.items.length})</p>
                      
                      <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-2">
                              <span className="bg-sky-50 text-sky-500 text-[10px] font-bold p-1 px-2 rounded-lg border border-sky-100">
                                {it.quantity}x
                              </span>
                              <span className="text-slate-700 font-semibold line-clamp-1">{it.name}</span>
                            </div>
                            <span className="font-mono text-slate-700 font-bold shrink-0">{formatIDR(it.price * it.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Cost estimates tag */}
                    <div className="pt-3 border-t border-slate-200/50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Estimasi Waktu</span>
                        <p className="text-slate-600 font-medium leading-relaxed max-w-sm mt-0.5">{ord.deliveryEstimate}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-bold">Total Pembayaran</span>
                        <span className="text-sm font-extrabold text-sky-500 font-mono block">{formatIDR(ord.totalPrice)}</span>
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
