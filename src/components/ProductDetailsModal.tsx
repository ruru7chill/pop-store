import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Calendar, ShoppingBag, Plus, Minus, Info, ArrowRight, ShieldCheck } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailsModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function ProductDetailsModal({ product, onClose, onAddToCart }: ProductDetailsModalProps) {
  const [quantity, setQuantity] = useState(1);

  // IDR Currency helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  const incrementQty = () => {
    if (quantity < product.stock || product.isPreOrder) {
      setQuantity(quantity + 1);
    }
  };

  const decrementQty = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id={`product-details-modal-${product.id}`}>
      {/* Dark overlay backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm cursor-pointer"
        id="modal-backdrop"
      />

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', duration: 0.35 }}
        className="relative bg-white w-full max-w-4xl h-[90vh] sm:h-auto max-h-[85vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row z-10 border border-sky-50"
        id="details-card-container"
      >
        {/* Left Side: Large Product Image on Stage */}
        <div className="relative w-full md:w-1/2 bg-slate-50 min-h-[250px] md:min-h-full shrink-0">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
          {/* Tag Category sticker */}
          <span className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm shadow-md text-sky-500 text-xs font-bold tracking-wider uppercase px-3.5 py-1.5 rounded-full border border-sky-100">
            {product.category}
          </span>
          <span className="absolute top-4 right-4 bg-gradient-to-r from-sky-400 to-indigo-400 text-white text-xs font-bold tracking-widest uppercase px-3.5 py-1.5 rounded-full shadow-md">
            {product.group}
          </span>
        </div>

        {/* Right Side: Scrollable Details */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 flex flex-col justify-between" id="details-text-area">
          <div className="space-y-6">
            
            {/* Header section */}
            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1">
                <span className="text-xs font-extrabold text-sky-400 font-mono tracking-widest uppercase">
                  {product.group} OFFICIAL GOODS
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-800 leading-snug">
                  {product.name}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="cursor-pointer p-2 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-100"
                id="close-modal-x"
                aria-label="Close details"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {/* Price tag */}
            <div className="flex items-baseline gap-2 pt-2 border-t border-slate-50">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {formatIDR(product.price)}
              </span>
              <span className="text-xs text-sky-400 font-bold bg-sky-50 px-2 py-0.5 rounded-md border border-sky-100">
                STOK REAL-TIME
              </span>
            </div>

            {/* Preorder estimate warning */}
            {product.isPreOrder && (
              <div className="p-4 bg-violet-50/70 border border-violet-100 rounded-2xl flex items-start gap-3 text-xs text-violet-700">
                <Calendar className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Estimasi Pengiriman Pre-Order</p>
                  <p className="text-violet-600/95 leading-relaxed">{product.preOrderEstimate}</p>
                </div>
              </div>
            )}

            {/* Stock meter */}
            {!product.isPreOrder && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-500">Ketersediaan:</span>
                {product.stock === 0 ? (
                  <span className="text-rose-500 font-bold bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">Stock Kosong</span>
                ) : (
                  <span className="text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                    Ready Stock ({product.stock} pcs tersisa)
                  </span>
                )}
              </div>
            )}

            {/* Detailed Description */}
            <div className="space-y-2">
              <h4 className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">Deskripsi Resmi</h4>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                {product.description}
              </p>
            </div>

            {/* Features lists */}
            {product.features && product.features.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs uppercase font-extrabold text-slate-400 font-mono tracking-wider">Inclusions (Isi Produk)</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                  {product.features.map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100/50">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                      <span className="truncate">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>

          {/* Action Zone / Quantity modifiers */}
          <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            
            {/* Quantity adjustment */}
            <div className="flex items-center justify-between gap-3 bg-slate-50 p-1.5 border border-slate-100 rounded-2xl">
              <span className="text-xs pl-2.5 text-slate-400 font-bold select-none text-[10px] uppercase font-mono tracking-wider">Kuantiti</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={decrementQty}
                  disabled={quantity <= 1}
                  className="w-8 h-8 rounded-xl bg-white border border-slate-100 hover:border-sky-300 text-slate-600 hover:text-sky-500 disabled:opacity-50 transition-all flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-xs font-bold text-slate-800 font-mono">
                  {quantity}
                </span>
                <button
                  onClick={incrementQty}
                  className="w-8 h-8 rounded-xl bg-white border border-slate-100 hover:border-sky-300 text-slate-600 hover:text-sky-500 transition-all flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch gap-2.5 flex-1 justify-end">
              <div className="text-[10px] text-slate-400 flex items-center gap-1 opacity-85 justify-center sm:justify-start">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Original & Safe Checkout</span>
              </div>
              <button
                onClick={() => {
                  onAddToCart(product, quantity);
                  onClose();
                }}
                className="cursor-pointer bg-sky-400 hover:bg-sky-500 text-white text-xs font-bold px-6 py-3.5 rounded-2xl shadow-xl shadow-sky-100/50 hover:shadow-2xl hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
                id="add-to-cart-submit"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                Masukkan Keranjang Belanja
              </button>
            </div>

          </div>

        </div>
      </motion.div>
    </div>
  );
}
