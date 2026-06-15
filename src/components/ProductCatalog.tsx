import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Disc, Film, Sparkles, ShoppingBag, DollarSign, Filter, ArrowUpDown, RefreshCw } from 'lucide-react';
import { Product, ProductCategory } from '../types';
import ProductCard from './ProductCard';
import { KPOP_GROUPS } from '../data';

interface ProductCatalogProps {
  products: Product[];
  onViewDetails: (p: Product) => void;
  onOpenRestockModal: (p: Product) => void;
  onSimulateRestock: (id: string, qty: number) => void;
}

export default function ProductCatalog({
  products,
  onViewDetails,
  onOpenRestockModal,
  onSimulateRestock
}: ProductCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [selectedGroup, setSelectedGroup] = useState<string>('All Groups');
  const [maxPrice, setMaxPrice] = useState<number>(1500000); // 1.5jt cap
  const [sortBy, setSortBy] = useState<'default' | 'priceAsc' | 'priceDesc' | 'stockDesc'>('default');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ready' | 'preorder'>('all');

  // Format IDR helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((prod) => {
        // Search filter matching name, description, group
        const matchesSearch = 
          prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
          prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          prod.group.toLowerCase().includes(searchQuery.toLowerCase());
          
        // Category filter
        const matchesCategory = selectedCategory === 'all' || prod.category === selectedCategory;
        
        // Group filter
        const matchesGroup = selectedGroup === 'All Groups' || prod.group === selectedGroup;
        
        // Price filter
        const matchesPrice = prod.price <= maxPrice;

        // Status Filter
        const matchesStatus = 
          statusFilter === 'all' || 
          (statusFilter === 'ready' && !prod.isPreOrder && prod.stock > 0) ||
          (statusFilter === 'preorder' && prod.isPreOrder);

        return matchesSearch && matchesCategory && matchesGroup && matchesPrice && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'priceAsc') return a.price - b.price;
        if (sortBy === 'priceDesc') return b.price - a.price;
        if (sortBy === 'stockDesc') return b.stock - a.stock;
        return 0; // Default ordering
      });
  }, [products, searchQuery, selectedCategory, selectedGroup, maxPrice, sortBy, statusFilter]);

  const categories: { value: ProductCategory | 'all'; label: string; icon: any }[] = [
    { value: 'all', label: 'All Merch', icon: ShoppingBag },
    { value: 'album', label: 'Albums', icon: Disc },
    { value: 'photocard', label: 'Photocards', icon: Film },
    { value: 'lightstick', label: 'Lightsticks', icon: Sparkles },
    { value: 'merchandise', label: 'Official Merch', icon: Filter }
  ];

  return (
    <div className="space-y-6" id="product-catalog-section">
      
      {/* Banner Area */}
      <div className="bg-gradient-to-r from-sky-100/50 via-sky-50 to-pink-50/40 rounded-3xl p-6 sm:p-8 border border-sky-100 flex flex-col items-center justify-center text-center">
        <span className="text-xs font-bold font-mono uppercase tracking-widest text-sky-400 bg-white shadow-sm px-3.5 py-1.5 rounded-full border border-sky-100">
          🌱 K-POP STALWART COLLECTIBLES
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight mt-3">
          Temukan Album & Photocard Idola Favoritmu
        </h2>
        <p className="text-slate-500 text-xs sm:text-sm mt-2 max-w-xl leading-relaxed">
          Stok real-time dari band idol populer, jaminan originalitas, pendaftaran restock otomatis, serta sistem pre-order termudah di Indonesia.
        </p>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-white border border-sky-50 shadow-sm p-4 rounded-3xl space-y-4" id="filters-workspace">
        
        {/* Row 1: Search & Sorting */}
        <div className="flex flex-col lg:flex-row gap-3">
          
          {/* Search box with Icon */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari album, photocard, grup idol favoritmu (BTS, NCT, dll)..."
              className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-100 hover:border-slate-200 focus:border-sky-300 rounded-2xl pl-10 pr-4 py-2.5 text-xs transition-all select-all font-medium"
              id="search-input-box"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 rounded-2xl p-1.5 px-3">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-transparent border-none outline-none text-xs text-slate-600 font-medium py-1"
                id="sorting-select"
              >
                <option value="default">Urutkan: Default</option>
                <option value="priceAsc">Harga: Terendah</option>
                <option value="priceDesc">Harga: Tertinggi</option>
                <option value="stockDesc">Stok: Terbanyak</option>
              </select>
            </div>

            {/* Status Option filter */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-2xl p-1 text-[11px] font-semibold text-slate-500">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === 'all' ? 'bg-white shadow-sm text-slate-800' : ''
                }`}
              >
                Semua
              </button>
              <button
                onClick={() => setStatusFilter('ready')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === 'ready' ? 'bg-white shadow-sm text-slate-800' : ''
                }`}
              >
                Ready Stock
              </button>
              <button
                onClick={() => setStatusFilter('preorder')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === 'preorder' ? 'bg-white shadow-sm text-sky-500 font-bold' : ''
                }`}
              >
                Pre-Order
              </button>
            </div>
          </div>

        </div>

        {/* Row 2: Category bubble slide */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none" id="categories-track">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSel = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`flex items-center gap-1.5 py-2 px-3 rounded-2xl text-[11px] sm:text-xs font-semibold cursor-pointer shrink-0 transition-all ${
                  isSel
                    ? 'bg-sky-400 text-white shadow-md shadow-sky-100/50 scale-[1.02]'
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800 border border-slate-100'
                }`}
                id={`cat-filter-${cat.value}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Row 3: Advanced filtering (Sliders, Groups filter) */}
        <div className="pt-3 border-t border-slate-50 flex flex-col md:flex-row items-stretch md:items-center gap-4 justify-between">
          
          {/* Price Range Slider */}
          <div className="flex-1 max-w-md flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filter Budget
              </span>
              <span className="font-extrabold text-sky-500 font-mono">
                {formatIDR(maxPrice)}
              </span>
            </div>
            <input
              type="range"
              min="100000"
              max="1500000"
              step="50000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-sky-400"
              id="price-range-slider"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>Rp 100rb</span>
              <span>Rp 800rb</span>
              <span>Rp 1.5jt</span>
            </div>
          </div>

          {/* Group Selector dropdown */}
          <div className="flex items-center gap-2 max-sm:w-full shrink-0">
            <span className="text-xs text-slate-400 font-semibold max-sm:hidden">Idol Group:</span>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full sm:w-48 bg-slate-50 border border-slate-100 focus:border-sky-300 rounded-xl p-2 px-3 text-xs text-slate-600 font-semibold"
              id="group-select-filter"
            >
              {KPOP_GROUPS.map((grp) => (
                <option key={grp} value={grp}>{grp}</option>
              ))}
            </select>
          </div>

        </div>

      </div>

      {/* PRODUCTS DISPLAY GRID */}
      <div className="space-y-4" id="products-grid-section">
        <div className="flex justify-between items-center px-1">
          <p className="text-xs font-semibold text-slate-400">
            Menampilkan <span className="text-slate-700 font-bold">{filteredProducts.length}</span> produk K-Pop
          </p>
          
          {/* Demo helper to restock out of stock items directly in UI */}
          <div className="text-[10px] text-slate-400 bg-slate-50 px-2 py-1 rounded-md flex items-center gap-1">
            <span>Stok kosong? Hubungi admin / simulasi restock via modal-nya</span>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border rounded-3xl p-16 text-center shadow-inner space-y-3" id="no-products-fallback">
            <div className="w-14 h-14 bg-rose-50 text-rose-400 rounded-full flex items-center justify-center mx-auto">
              🌸
            </div>
            <h3 className="text-slate-800 font-semibold text-sm">Yah, produk tidak ditemukan...</h3>
            <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
              Coba atur ulang budget filter, kata pencarian, atau ganti pilihan grup idol K-Pop chingu ya!
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedGroup('All Groups');
                setMaxPrice(1500000);
                setStatusFilter('all');
              }}
              className="cursor-pointer text-xs mt-3 bg-sky-50 text-sky-500 font-semibold px-4 py-2 rounded-full hover:bg-sky-100 transition-colors"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6" id="products-catalog-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={onViewDetails}
                onOpenRestockModal={onOpenRestockModal}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
