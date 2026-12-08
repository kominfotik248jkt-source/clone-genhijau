import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Gem,
  Headphones,
  Heart,
  Home,
  Leaf,
  Menu,
  Recycle,
  Search,
  Settings,
  ShoppingCart,
  Sprout,
  Truck,
  X,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CATALOG_PRODUCTS,
  DEFAULT_SITE_CONTENT,
  PRODUCT_CATEGORIES,
  WASTE_STATS_PERIODS,
  formatRupiah,
  type Product,
  type ProductCategory,
  type ProductVariant,
  type SiteContent,
  type WasteStatsPeriod,
} from './data/genHijauData';
import { auth } from './lib/firebase';
import { checkIsUserAdmin, fetchPublicStoreData } from './services/cmsService';
import { GenHijauLogo } from './components/GenHijauLogo';
import { ProductArtwork } from './components/ProductArtwork';
import { WasteStatsSection } from './components/WasteStatsSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { AdminDashboard } from './components/AdminDashboard';

type SortOption = 'terlaris' | 'harga-terendah' | 'harga-tertinggi';

export default function App() {
  // Storefront Live Data from Firestore (initialized with defaults until loaded)
  const [products, setProducts] = useState<Product[]>(CATALOG_PRODUCTS);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [wasteStats, setWasteStats] = useState<WasteStatsPeriod[]>(WASTE_STATS_PERIODS);
  const [isSeeded, setIsSeeded] = useState(true);

  // Auth & Admin View State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);

  // Storefront Filter & Cart State
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('Semua Produk');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('terlaris');
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadStoreData = useCallback(async () => {
    try {
      const loaded = await fetchPublicStoreData();
      setProducts(loaded.products);
      setSiteContent(loaded.siteContent);
      setWasteStats(loaded.wasteStats);
      setIsSeeded(loaded.isSeeded);
    } catch (error) {
      console.error('Gagal memuat data toko dari Firestore:', error);
    }
  }, []);

  useEffect(() => {
    void loadStoreData();
  }, [loadStoreData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminStatus = await checkIsUserAdmin(currentUser);
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const isFiltering = activeCategory !== 'Semua Produk' || q.length > 0 || showAllProducts;

    const baseList = isFiltering
      ? products
      : products.filter((p) => p.featured).length > 0
      ? products.filter((p) => p.featured)
      : products.slice(0, 5);

    const list = baseList.filter((product) => {
      const matchesCategory =
        activeCategory === 'Semua Produk' || product.category === activeCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.shortDesc.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.wasteOrigin.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    if (!isFiltering && sortBy === 'terlaris') {
      return list;
    }

    return [...list].sort((a, b) => {
      const priceA = a.variants[0]?.price ?? 0;
      const priceB = b.variants[0]?.price ?? 0;
      if (sortBy === 'harga-terendah') {
        return priceA - priceB;
      }
      if (sortBy === 'harga-tertinggi') {
        return priceB - priceA;
      }
      return b.soldCount - a.soldCount;
    });
  }, [products, activeCategory, searchQuery, sortBy, showAllProducts]);

  const handleAddToCart = (
    product: Product,
    variant: ProductVariant,
    quantity = 1
  ) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (i) => i.product.id === product.id && i.variant.label === variant.label
      );
      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                quantity: Math.min(variant.stock, item.quantity + quantity),
              }
            : item
        );
      }
      return [...prev, { product, variant, quantity }];
    });

    setToastMessage(`${product.name} (${variant.label}) masuk keranjang`);
    window.setTimeout(() => {
      setToastMessage((current) =>
        current === `${product.name} (${variant.label}) masuk keranjang`
          ? null
          : current
      );
    }, 2500);
  };

  const handleUpdateQuantity = (
    productId: string,
    variantLabel: string,
    delta: number
  ) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.variant.label === variantLabel) {
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            return { ...item, quantity: Math.min(item.variant.stock, nextQty) };
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveItem = (productId: string, variantLabel: string) => {
    setCartItems((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.variant.label === variantLabel)
      )
    );
  };

  if (isAdminView) {
    return (
      <AdminDashboard
        user={user}
        authReady={authReady}
        isAdmin={isAdmin}
        isSeeded={isSeeded}
        products={products}
        siteContent={siteContent}
        wasteStats={wasteStats}
        onRefreshStore={loadStoreData}
        onExitAdmin={() => setIsAdminView(false)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111815]">
      {/* Top Dark Green Utility Bar */}
      <div className="bg-[#0B461E] text-white text-xs">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <Leaf className="w-3.5 h-3.5 text-[#7AE058] shrink-0" />
            <span className="truncate font-medium">{siteContent.topTagline}</span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0 text-white/90">
            <a
              href="#kontak"
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Butuh Bantuan?</span>
            </a>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">|</span>
            <a href="#tentang" className="hidden sm:inline hover:text-white transition-colors">
              Tentang Kami
            </a>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => setIsAdminView(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold transition-colors cursor-pointer"
            >
              <Settings className="w-3 h-3" />
              <span>Dashboard Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E3ECE3] shadow-xs">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          {/* Brand Logo + Wordmark */}
          <a
            href="#beranda"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-[#156228] rounded-lg"
          >
            <GenHijauLogo className="w-11 h-11 shrink-0" />
            <div className="leading-tight">
              <div className="font-display text-xl font-extrabold tracking-tight whitespace-nowrap">
                <span className="text-[#156228]">{siteContent.brandPrefix}</span>{' '}
                <span className="text-[#E67E22]">{siteContent.brandAccent}</span>
              </div>
              <div className="text-[10px] font-bold tracking-wider text-[#111815] uppercase whitespace-nowrap">
                {siteContent.schoolName}
              </div>
            </div>
          </a>

          {/* Center Navigation Pills */}
          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-1.5 text-sm font-semibold"
          >
            <a
              href="#beranda"
              className="px-4 py-2 rounded-full bg-[#156228] text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </a>
            <a
              href="#katalog"
              className="px-4 py-2 rounded-full bg-[#F4F7F4] hover:bg-[#E7F0E7] text-[#111815] inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Produk</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#526059]" />
            </a>
            <a
              href="#statistik"
              className="px-4 py-2 rounded-full bg-[#F4F7F4] hover:bg-[#E7F0E7] text-[#111815] transition-colors whitespace-nowrap shrink-0"
            >
              Statistik
            </a>
            <a
              href="#tentang"
              className="px-4 py-2 rounded-full bg-[#F4F7F4] hover:bg-[#E7F0E7] text-[#111815] transition-colors whitespace-nowrap shrink-0"
            >
              Tentang Kami
            </a>
            <a
              href="#program"
              className="px-4 py-2 rounded-full bg-[#F4F7F4] hover:bg-[#E7F0E7] text-[#111815] transition-colors whitespace-nowrap shrink-0"
            >
              Program
            </a>
            <a
              href="#galeri"
              className="px-4 py-2 rounded-full bg-[#F4F7F4] hover:bg-[#E7F0E7] text-[#111815] transition-colors whitespace-nowrap shrink-0"
            >
              Galeri
            </a>
          </nav>

          {/* Right Search + Cart Button */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative hidden sm:block">
              <Search
                className="w-4 h-4 text-[#526059] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim()) {
                    const el = document.getElementById('katalog');
                    if (el && window.scrollY < 200) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }
                }}
                placeholder="Cari produk..."
                aria-label="Cari produk"
                className="w-44 md:w-52 h-10 pl-9 pr-3 text-sm bg-[#F4F7F4] border border-[#DCE7DC] rounded-full focus:outline-none focus:border-[#156228] focus:bg-white transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Buka keranjang belanja (${totalCartCount} item)`}
              className="relative w-10 h-10 rounded-full bg-[#F4F7F4] hover:bg-[#E7F0E7] border border-[#DCE7DC] flex items-center justify-center text-[#111815] transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                {totalCartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              aria-label={isMobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden w-10 h-10 rounded-full border border-[#DCE7DC] flex items-center justify-center text-[#111815] hover:bg-[#F4F7F4] cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Nav */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E3ECE3] bg-white px-4 py-4 space-y-3">
            <div className="relative sm:hidden">
              <Search className="w-4 h-4 text-[#526059] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk..."
                aria-label="Cari produk seluler"
                className="w-full h-10 pl-9 pr-3 text-sm bg-[#F4F7F4] border border-[#DCE7DC] rounded-full focus:outline-none focus:border-[#156228]"
              />
            </div>
            <nav aria-label="Navigasi seluler" className="grid grid-cols-2 gap-2 text-sm font-semibold">
              <a
                href="#beranda"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl bg-[#156228] text-white text-center"
              >
                Beranda
              </a>
              <a
                href="#katalog"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl bg-[#F4F7F4] text-[#111815] text-center"
              >
                Produk
              </a>
              <a
                href="#statistik"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl bg-[#F4F7F4] text-[#111815] text-center"
              >
                Statistik
              </a>
              <a
                href="#tentang"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl bg-[#F4F7F4] text-[#111815] text-center"
              >
                Tentang Kami
              </a>
              <a
                href="#program"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl bg-[#F4F7F4] text-[#111815] text-center"
              >
                Program
              </a>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsAdminView(true);
                }}
                className="px-3 py-2 rounded-xl bg-[#E67E22] text-white text-center cursor-pointer"
              >
                Dashboard Admin
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Vibrant Botanical Hero Banner */}
        <section
          id="beranda"
          className="relative overflow-hidden bg-gradient-to-br from-[#6FC8F2] via-[#D6F5D2] to-[#309A3F] border-b border-[#BFE2BF]"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_28%_22%,rgba(255,255,255,0.85),transparent_55%)] pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-[#217F33]/85 via-[#43AD48]/45 to-transparent pointer-events-none"
          />

          <div className="relative max-w-[1260px] mx-auto px-4 sm:px-6 py-9 md:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/85 backdrop-blur-xs p-2 shadow-lg shrink-0 flex items-center justify-center">
                    <GenHijauLogo className="w-full h-full" />
                  </div>
                  <div>
                    <div className="inline-block px-3 py-1 rounded-full bg-[#156228] text-white text-xs sm:text-sm font-bold tracking-wide shadow-xs mb-1.5">
                      {siteContent.heroKicker}
                    </div>
                    <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-[#115E24] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)] leading-none">
                      {siteContent.heroTitle}
                    </h1>
                  </div>
                </div>

                <div>
                  <div className="inline-flex items-center px-5 py-1.5 rounded-full bg-gradient-to-r from-[#0E5122] to-[#1E8238] text-white font-display text-lg sm:text-xl font-bold shadow-md">
                    {siteContent.schoolName}
                  </div>
                  <p className="mt-3 text-sm sm:text-base font-bold italic text-[#111815] max-w-lg leading-snug drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                    &ldquo;{siteContent.heroQuote}&rdquo;
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                  <div className="bg-white/95 rounded-full px-3 py-2 shadow-sm border border-white flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#E8F6E8] text-[#156228] flex items-center justify-center shrink-0">
                      <Recycle className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-bold text-[#111815] leading-tight">
                      Daur Ulang Sampah
                    </span>
                  </div>

                  <div className="bg-white/95 rounded-full px-3 py-2 shadow-sm border border-white flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#E8F6E8] text-[#156228] flex items-center justify-center shrink-0">
                      <Sprout className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-bold text-[#111815] leading-tight">
                      Ramah Lingkungan
                    </span>
                  </div>

                  <div className="bg-white/95 rounded-full px-3 py-2 shadow-sm border border-white flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#E8F6E8] text-[#156228] flex items-center justify-center shrink-0">
                      <Gem className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-bold text-[#111815] leading-tight">
                      Berkualitas
                    </span>
                  </div>

                  <div className="bg-white/95 rounded-full px-3 py-2 shadow-sm border border-white flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#E8F6E8] text-[#156228] flex items-center justify-center shrink-0">
                      <Heart className="w-4 h-4 fill-[#156228]" />
                    </span>
                    <span className="text-[11px] font-bold text-[#111815] leading-tight">
                      Generasi Hijau
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 relative">
                <div className="relative rounded-2xl overflow-hidden border-4 border-white/85 shadow-xl aspect-[16/10] bg-[#E8F4E8]">
                  <img
                    src={siteContent.heroImage}
                    alt={`Etalase produk kreatif ${siteContent.schoolName}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-[#0B461E]/90 text-white text-[11px] font-bold uppercase tracking-wide shadow-sm">
                    {siteContent.schoolName}
                  </div>
                </div>

                <a
                  href="#katalog"
                  className="inline-flex flex-col items-center justify-center px-5 py-2.5 rounded-2xl bg-gradient-to-br from-[#156228] to-[#0B461E] text-white border-2 border-[#A7E97F] shadow-lg -rotate-2 hover:rotate-0 transition-transform mt-3 sm:mt-0 sm:absolute sm:-bottom-3 sm:-right-2"
                >
                  <span className="text-xs font-extrabold leading-tight">
                    {siteContent.heroBadgeLine1}
                  </span>
                  <span className="text-[11px] font-semibold text-[#FBBF24]">
                    {siteContent.heroBadgeLine2}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Katalog Produk Section */}
        <section id="katalog" className="py-10 md:py-14 bg-white">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="flex items-center gap-2 shrink-0">
                  <Leaf className="w-6 h-6 text-[#1F8A38]" />
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                    <span className="text-[#156228]">
                      {siteContent.catalogHeadingPrefix}
                    </span>{' '}
                    <span className="text-[#E67E22]">
                      {siteContent.catalogHeadingAccent}
                    </span>
                  </h2>
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#374151] flex items-center gap-1.5">
                  <span>{siteContent.catalogSubtitle}</span>
                  <Check className="w-4 h-4 text-[#1F8A38] shrink-0" />
                </p>
                <div className="hidden xl:block flex-1 h-[1.5px] bg-[#1F8A38]/40 min-w-[40px]" />
              </div>

              <button
                type="button"
                onClick={() => {
                  if (showAllProducts && activeCategory === 'Semua Produk' && !searchQuery) {
                    setShowAllProducts(false);
                  } else {
                    setActiveCategory('Semua Produk');
                    setSearchQuery('');
                    setShowAllProducts(true);
                  }
                }}
                className="h-10 px-5 rounded-full bg-[#156228] hover:bg-[#1F8A38] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer shadow-xs"
              >
                <span>
                  {showAllProducts ? 'Tampilkan Produk Unggulan' : 'Lihat Semua Produk'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-6">
              <div
                role="tablist"
                aria-label="Filter kategori produk"
                className="flex flex-wrap items-center gap-1.5"
              >
                {PRODUCT_CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#156228] text-white border-[#156228]'
                          : 'bg-[#F4F7F4] text-[#374151] border-[#DCE7DC] hover:border-[#156228]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs text-[#526059] tabular-nums">
                  {filteredProducts.length} produk
                </span>
                <select
                  aria-label="Urutkan produk"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-9 px-3 text-xs font-semibold bg-[#F4F7F4] border border-[#DCE7DC] rounded-full text-[#111815] focus:outline-none focus:border-[#156228] cursor-pointer"
                >
                  <option value="terlaris">Urutkan: Terlaris</option>
                  <option value="harga-terendah">Harga: Terendah</option>
                  <option value="harga-tertinggi">Harga: Tertinggi</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-14 text-center bg-[#F4F8F4] border border-[#DCE7DC] rounded-2xl px-6">
                <p className="text-base font-bold text-[#111815]">
                  Produk tidak ditemukan
                </p>
                <p className="text-xs text-[#526059] mt-1">
                  Coba ubah kata kunci pencarian atau pilih kategori semua produk.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('Semua Produk');
                    setSearchQuery('');
                    setShowAllProducts(true);
                  }}
                  className="mt-4 px-5 py-2 bg-[#156228] text-white text-xs font-semibold rounded-full hover:bg-[#1F8A38] transition-colors cursor-pointer"
                >
                  Tampilkan Semua Produk
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {filteredProducts.map((product) => {
                  const defaultVariant = product.variants[0] ?? {
                    label: 'Standar',
                    price: 0,
                    stock: 0,
                  };
                  return (
                    <article
                      key={product.id}
                      className="group bg-white border border-[#DCE7DC] rounded-2xl p-3 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          aria-label={`Lihat detail ${product.name}`}
                          className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#EFF4EE] block cursor-pointer"
                        >
                          <ProductArtwork
                            image={product.image}
                            svgIllustration={product.svgIllustration}
                            alt={product.name}
                            className="transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                          <div className="absolute top-2 right-2 w-12 h-12 rounded-full bg-[#156228] text-white text-[10px] font-bold flex items-center justify-center text-center leading-tight p-1 shadow-md border-2 border-white/85">
                            {product.stampBadge}
                          </div>
                        </button>

                        <div className="pt-3.5 px-1 text-center space-y-1">
                          <h3 className="text-sm font-bold text-[#111815] leading-snug">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="hover:text-[#156228] transition-colors cursor-pointer"
                            >
                              {product.name}
                            </button>
                          </h3>
                          <p className="text-xs text-[#526059] leading-relaxed line-clamp-2 min-h-[2.4rem]">
                            {product.shortDesc}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2.5 text-center space-y-2.5">
                        <div className="font-mono text-base font-extrabold text-[#E67E22] tabular-nums">
                          {formatRupiah(defaultVariant.price)}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product, defaultVariant, 1)}
                          className="w-full h-9 px-3 rounded-full bg-[#156228] hover:bg-[#1F8A38] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Beli Sekarang</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Bottom Green Trust & Slogan Bar */}
        <section className="bg-gradient-to-r from-[#0B461E] via-[#156228] to-[#0E5122] text-white border-y border-[#0A3B19]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8 w-full lg:w-auto">
              <div className="flex items-center gap-3">
                <Sprout className="w-8 h-8 text-[#9EE870] shrink-0" />
                <div className="text-xs font-semibold leading-snug">
                  Belanja Mudah
                  <div className="text-white/90">&amp; Aman</div>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:border-l sm:border-white/20 sm:pl-6">
                <Truck className="w-8 h-8 text-[#9EE870] shrink-0" />
                <div className="text-xs font-semibold leading-snug">
                  Pengiriman
                  <div className="text-white/90">Seluruh Indonesia</div>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:border-l sm:border-white/20 sm:pl-6">
                <BadgeCheck className="w-8 h-8 text-[#9EE870] shrink-0" />
                <div className="text-xs font-semibold leading-snug">
                  Produk Berkualitas
                  <div className="text-white/90">Hasil Karya Siswa</div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-[#093A18]/60 px-5 py-3 rounded-2xl border border-white/15 shrink-0">
              <Leaf className="w-7 h-7 text-[#86EFAC] shrink-0" />
              <div className="font-display text-base sm:text-lg font-extrabold leading-tight">
                {siteContent.sloganLine1}
                <div className="text-[#FBBF24]">{siteContent.sloganLine2}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Statistik Sampah Berhasil Diolah */}
        <WasteStatsSection periods={wasteStats} />

        {/* Tentang Kami & Program Pilah Olah */}
        <section id="tentang" className="py-14 md:py-20 bg-white border-b border-[#DCE7DC]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6">
            <div id="program" className="max-w-2xl pb-8">
              <p className="text-xs font-semibold tracking-wide text-[#156228] mb-1.5">
                Tentang Gen Hijau 248 · Program Adiwiyata
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111815]">
                {siteContent.aboutTitle}
              </h2>
              <p className="text-sm text-[#526059] mt-2 leading-relaxed">
                {siteContent.aboutDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {siteContent.programSteps.map((item, idx) => (
                <div
                  key={`${item.step}-${idx}`}
                  className="bg-[#F4F8F4] border border-[#DCE7DC] rounded-2xl p-5 space-y-2.5"
                >
                  <div className="font-mono text-sm font-bold text-[#156228] tabular-nums">
                    {item.step}.
                  </div>
                  <h3 className="text-base font-bold text-[#111815]">{item.title}</h3>
                  <p className="text-xs text-[#526059] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Galeri Kegiatan */}
        <section id="galeri" className="py-14 md:py-20 bg-[#F4F8F4] border-b border-[#DCE7DC]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#156228] mb-1.5">
                  Dokumentasi Kegiatan
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111815]">
                  Galeri Karya <span className="text-[#E67E22]">Siswa 248</span>
                </h2>
              </div>
              <a
                href="#katalog"
                className="text-xs font-bold text-[#156228] hover:underline inline-flex items-center gap-1"
              >
                <span>Pesan Produk di Katalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {siteContent.galleryItems.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="bg-white border border-[#DCE7DC] rounded-2xl overflow-hidden shadow-xs"
                >
                  <div className="aspect-[16/10] bg-[#EFF4EE]">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-1.5">
                    <h3 className="text-sm font-bold text-[#111815]">{item.title}</h3>
                    <p className="text-xs text-[#526059] leading-relaxed">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer & Kontak */}
      <footer id="kontak" className="bg-[#0B461E] text-white py-12">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="space-y-3 max-w-md">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-white p-1 shrink-0">
                <GenHijauLogo className="w-full h-full" />
              </div>
              <div>
                <div className="font-display text-lg font-extrabold tracking-tight">
                  {siteContent.brandPrefix}{' '}
                  <span className="text-[#FBBF24]">{siteContent.brandAccent}</span>
                </div>
                <div className="text-[11px] font-semibold text-white/80 uppercase">
                  {siteContent.schoolName}
                </div>
              </div>
            </div>
            <p className="text-xs text-white/80 leading-relaxed">
              {siteContent.schoolAddress}
            </p>
            <p className="text-xs text-white/80">{siteContent.serviceHours}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-white/85">
            <a href="#beranda" className="hover:text-white">
              Beranda
            </a>
            <a href="#katalog" className="hover:text-white">
              Katalog Produk
            </a>
            <a href="#statistik" className="hover:text-white">
              Statistik Sampah
            </a>
            <button
              type="button"
              onClick={() => setIsAdminView(true)}
              className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            >
              Dashboard Admin
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="px-4 py-2 rounded-full bg-[#E67E22] hover:bg-[#D97706] text-white transition-colors cursor-pointer"
            >
              Keranjang ({totalCartCount})
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-sm bg-[#0B461E] text-white text-xs font-semibold px-4 py-3 rounded-full shadow-lg flex items-center gap-3 border border-white/20"
        >
          <Check className="w-4 h-4 text-[#86EFAC] shrink-0" />
          <span className="truncate">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="text-[#FBBF24] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat
          </button>
        </div>
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        whatsappNumber={siteContent.whatsappNumber}
        schoolName={siteContent.schoolName}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
