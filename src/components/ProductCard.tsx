import React from 'react';
import { Sparkles, Calendar, Bell, ChevronRight, Package, Image } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onViewDetails: (product: Product) => void;
  onOpenRestockModal: (product: Product) => void;
}

export default function ProductCard({ product, onViewDetails, onOpenRestockModal }: ProductCardProps) {
  // Format price into elegant Indonesian Rupiah representation (e.g. Rp 950.000)
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  return (
    <div 
      className="bg-white border border-sky-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group"
      id={`product-card-${product.id}`}
    >
      {/* Product Image Stage */}
      <div className="relative pt-[100%] bg-slate-50 overflow-hidden shrink-0">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ease-out"
          onError={(e) => {
            // Fallback gracefully to solid color with custom text inside in case image is unreachable
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
        {/* Absolute fallback container designed if image fails to load */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-sky-50 text-slate-400 gap-2">
          <Package className="w-8 h-8 text-sky-400 animate-pulse" />
          <span className="text-[9px] font-mono text-center uppercase tracking-wider">{product.group}</span>
        </div>

        {/* Category sticker */}
        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm shadow-sm text-sky-500 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full border border-sky-100">
          {product.category}
        </span>

        {/* Group title tag */}
        <span className="absolute top-3 right-3 bg-gradient-to-r from-sky-400 to-indigo-400 text-white text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full shadow-sm">
          {product.group}
        </span>

        {/* Badges Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5">
          {product.isPreOrder && (
            <span className="bg-violet-100/90 backdrop-blur-sm text-violet-700 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1 border border-violet-200">
              <Calendar className="w-3 h-3" />
              Pre-Order
            </span>
          )}
          
          {product.stock === 0 ? (
            <span className="bg-rose-100/95 backdrop-blur-sm text-rose-600 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1 border border-rose-200">
              Habis / Sold Out
            </span>
          ) : product.stock <= 3 && !product.isPreOrder ? (
            <span className="bg-amber-100/95 backdrop-blur-sm text-amber-700 text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1 border border-amber-200 animate-pulse">
              Stok Tinggal {product.stock}!
            </span>
          ) : (
            <span className="bg-emerald-50/95 backdrop-blur-sm text-emerald-600 text-[9px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md border border-emerald-100">
              Ready {product.stock} pcs
            </span>
          )}
        </div>
      </div>

      {/* Product Information */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          <p className="text-[10px] font-mono uppercase text-slate-400 font-semibold tracking-wide">
            {product.group} K-pop Goods
          </p>
          <h3 className="text-slate-800 text-xs sm:text-sm font-semibold line-clamp-2 leading-snug group-hover:text-sky-500 transition-colors">
            {product.name}
          </h3>
          <p className="text-sm font-extrabold text-slate-900 tracking-tight">
            {formatIDR(product.price)}
          </p>
        </div>

        {/* Buttons actions */}
        <div className="mt-4 pt-3 border-t border-slate-50 flex gap-2">
          {product.stock === 0 ? (
            <button
              onClick={() => onOpenRestockModal(product)}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-rose-50 text-rose-500 hover:bg-rose-100 transition-colors text-xs font-semibold cursor-pointer border border-rose-100"
              id="restock-notify-trigger"
              aria-label="Notify me when restocked"
            >
              <Bell className="w-3.5 h-3.5 fill-rose-100" />
              Notifikasi Restock
            </button>
          ) : (
            <button
              onClick={() => onViewDetails(product)}
              className="cursor-pointer w-full flex items-center justify-center gap-1 py-2.5 rounded-2xl bg-slate-50 hover:bg-sky-50 text-slate-700 hover:text-sky-500 transition-colors text-xs font-semibold border border-slate-100 hover:border-sky-100 shadow-sm"
              id={`view-details-${product.id}`}
            >
              Detail & Beli
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
