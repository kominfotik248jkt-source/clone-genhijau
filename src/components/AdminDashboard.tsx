import { useEffect, useState, type FormEvent } from 'react';
import {
  BarChart3,
  Check,
  Database,
  Edit3,
  FileText,
  LogOut,
  Package,
  Plus,
  Save,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  EDITABLE_PRODUCT_CATEGORIES,
  SCHEMA_LIMITS,
  STUDIO_IMAGE_PRESETS,
  formatRupiah,
  type Product,
  type ProductVariant,
  type SiteContent,
  type SvgIllustrationType,
  type WasteStatsPeriod,
} from '../data/genHijauData';
import { auth } from '../lib/firebase';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  addAdminUser,
  deleteProductFromFirestore,
  fetchAdminsList,
  removeAdminUser,
  saveProductToFirestore,
  saveSiteContentToFirestore,
  saveWasteStatsToFirestore,
  seedInitialDataToFirestore,
  type AdminUserRecord,
} from '../services/cmsService';
import { GenHijauLogo } from './GenHijauLogo';
import { ProductArtwork } from './ProductArtwork';

type AdminTab = 'produk' | 'konten' | 'statistik' | 'admin';

const SVG_ILLUSTRATION_OPTIONS: { value: '' | SvgIllustrationType; label: string }[] = [
  { value: '', label: 'Tanpa Ilustrasi SVG (Gunakan Foto)' },
  { value: 'tumbler-gen-hijau', label: 'Ilustrasi Tumbler Gen Hijau' },
  { value: 'pot-tanaman-daur-ulang', label: 'Ilustrasi Pot Tanaman Daur Ulang' },
  { value: 'keranjang-serbaguna', label: 'Ilustrasi Keranjang Serbaguna' },
  { value: 'pot-hdpe', label: 'Ilustrasi Pot Terrazzo HDPE' },
  { value: 'pouch-anyaman', label: 'Ilustrasi Pouch Anyaman' },
  { value: 'kartu-bibit', label: 'Ilustrasi Kartu Bibit' },
  { value: 'pupuk-cair', label: 'Ilustrasi Pupuk Cair (POC)' },
];

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isSeeded: boolean;
  products: Product[];
  siteContent: SiteContent;
  wasteStats: WasteStatsPeriod[];
  onRefreshStore: () => Promise<void>;
  onExitAdmin: () => void;
}

export function AdminDashboard({
  user,
  authReady,
  isAdmin,
  isSeeded,
  products,
  siteContent,
  wasteStats,
  onRefreshStore,
  onExitAdmin,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('produk');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Product Editor State
  const [searchProduct, setSearchProduct] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Site Content Draft State
  const [contentDraft, setContentDraft] = useState<SiteContent>(siteContent);
  useEffect(() => {
    setContentDraft(siteContent);
  }, [siteContent]);

  // Waste Stats Draft State
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>(
    wasteStats[0]?.id ?? 'tahun-ajaran'
  );
  const [statsDraft, setStatsDraft] = useState<WasteStatsPeriod | null>(
    wasteStats[0] ?? null
  );
  useEffect(() => {
    const found =
      wasteStats.find((s) => s.id === selectedPeriodId) ?? wasteStats[0] ?? null;
    setStatsDraft(found ? structuredClone(found) : null);
  }, [wasteStats, selectedPeriodId]);

  // Admin Registry State
  const [adminsList, setAdminsList] = useState<AdminUserRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  useEffect(() => {
    if (isAdmin && activeTab === 'admin') {
      void fetchAdminsList()
        .then(setAdminsList)
        .catch((err) =>
          setErrorMessage(
            err instanceof Error ? err.message : 'Gagal memuat daftar admin.'
          )
        );
    }
  }, [isAdmin, activeTab]);

  const showSuccess = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Gagal masuk dengan Google. Pastikan popup tidak diblokir.'
      );
    }
  };

  const handleSeedDatabase = async () => {
    if (!user) return;
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await seedInitialDataToFirestore(user.uid);
      await onRefreshStore();
      showSuccess('Semua data awal produk, konten web, dan statistik berhasil disimpan ke database.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal menyinkronkan data awal.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const openNewProductForm = () => {
    setIsCreatingNew(true);
    setEditingProduct({
      id: `produk-${Date.now()}`,
      name: '',
      category: 'Tas & Tekstil',
      shortDesc: '',
      description: '',
      wasteOrigin: '',
      craftTeam: 'Tim Gen Hijau SMPN 248 Jakarta',
      dimensions: '',
      image: STUDIO_IMAGE_PRESETS[1].path,
      stampBadge: 'Eco Friendly',
      featured: false,
      soldCount: 0,
      variants: [{ label: 'Standar', price: 25000, stock: 20 }],
    });
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !editingProduct) return;
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await saveProductToFirestore(editingProduct, user.uid);
      await onRefreshStore();
      setEditingProduct(null);
      setIsCreatingNew(false);
      showSuccess(`Produk "${editingProduct.name}" berhasil disimpan.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal menyimpan produk.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    if (!user) return;
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await saveProductToFirestore(
        { ...product, featured: !product.featured },
        user.uid
      );
      await onRefreshStore();
      showSuccess(
        `Status unggulan "${product.name}" diperbarui.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal mengubah status produk.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await deleteProductFromFirestore(productId);
      await onRefreshStore();
      setConfirmDeleteId(null);
      showSuccess('Produk berhasil dihapus dari katalog.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal menghapus produk.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSiteContent = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await saveSiteContentToFirestore(contentDraft, user.uid);
      await onRefreshStore();
      showSuccess('Seluruh perubahan konten website berhasil disimpan.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal menyimpan konten website.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveStats = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !statsDraft) return;
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await saveWasteStatsToFirestore(statsDraft, user.uid);
      await onRefreshStore();
      showSuccess(`Statistik "${statsDraft.label}" berhasil diperbarui.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal menyimpan statistik sampah.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !newAdminUid.trim() || !newAdminEmail.trim()) return;
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await addAdminUser(newAdminUid, newAdminEmail, newAdminName, user.uid);
      const updated = await fetchAdminsList();
      setAdminsList(updated);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      showSuccess('Pengelola admin baru berhasil ditambahkan.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal menambahkan admin.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await removeAdminUser(uid);
      setAdminsList((prev) => prev.filter((a) => a.uid !== uid));
      showSuccess('Akses admin berhasil dicabut.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal menghapus admin.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Auth Loading / Gate Screen
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F4F8F4] flex items-center justify-center p-6">
        <div className="text-sm font-medium text-[#526059]">
          Memeriksa sesi pengelola Gen Hijau 248...
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F4F8F4] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#DCE7DC] rounded-2xl p-7 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <GenHijauLogo className="w-12 h-12 shrink-0" />
            <div>
              <h1 className="font-display text-xl font-bold text-[#111815]">
                Dashboard Admin Gen Hijau
              </h1>
              <p className="text-xs text-[#526059]">
                SMP Negeri 248 Jakarta · Manajemen Katalog &amp; Konten
              </p>
            </div>
          </div>

          {!user ? (
            <div className="space-y-4">
              <p className="text-xs text-[#526059] leading-relaxed">
                Masuk dengan akun Google pengelola sekolah (
                <strong className="text-[#111815]">{BOOTSTRAPPED_ADMIN_EMAIL}</strong>
                ) untuk mengedit produk, harga, statistik sampah, dan seluruh isi website.
              </p>
              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {errorMessage}
                </div>
              )}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full h-11 rounded-full bg-[#156228] hover:bg-[#1F8A38] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Masuk dengan Google
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5 text-xs">
                <div className="font-bold text-amber-900">
                  Akun belum terdaftar sebagai Admin
                </div>
                <p className="text-amber-800 leading-relaxed">
                  Anda masuk sebagai <strong>{user.email}</strong>. Hubungi pengelola utama ({BOOTSTRAPPED_ADMIN_EMAIL}) dan berikan UID berikut untuk diaktifkan:
                </p>
                <div className="font-mono text-[11px] bg-white px-2.5 py-1.5 rounded border border-amber-200 text-[#111815] break-all select-all">
                  {user.uid}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="w-full h-10 rounded-full border border-[#D5E1D5] text-xs font-semibold text-[#111815] hover:bg-[#F4F8F4] cursor-pointer"
              >
                Ganti Akun Google
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full text-xs font-semibold text-[#156228] hover:underline cursor-pointer"
          >
            ← Kembali ke Etalase Website
          </button>
        </div>
      </div>
    );
  }

  const filteredAdminProducts = products.filter((p) => {
    const q = searchProduct.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const breadcrumbLabels: Record<AdminTab, string> = {
    produk: 'Kelola Produk & Harga',
    konten: 'Edit Konten Website',
    statistik: 'Statistik Sampah Terolah',
    admin: 'Pengelola Akses Admin',
  };

  return (
    <div className="min-h-screen bg-[#F4F7F4] text-[#111815] flex flex-col lg:flex-row">
      {/* Left Sidebar (260px desktop) */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#DCE7DC] flex flex-col justify-between shrink-0">
        <div>
          <div className="p-5 border-b border-[#E8EFE8] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <GenHijauLogo className="w-9 h-9 shrink-0" />
              <div>
                <div className="font-display text-sm font-extrabold text-[#156228]">
                  ADMIN GEN HIJAU
                </div>
                <div className="text-[11px] text-[#526059]">SMPN 248 Jakarta</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="lg:hidden px-3 py-1.5 rounded-lg border border-[#DCE7DC] text-xs font-semibold text-[#156228] cursor-pointer"
            >
              Etalase
            </button>
          </div>

          <nav
            aria-label="Menu Dashboard Admin"
            className="p-3 flex lg:flex-col gap-1 overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveTab('produk')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'produk'
                  ? 'bg-[#156228] text-white'
                  : 'text-[#374151] hover:bg-[#F4F8F4]'
              }`}
            >
              <Package className="w-4 h-4 shrink-0" />
              <span>Kelola Produk ({products.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('konten')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'konten'
                  ? 'bg-[#156228] text-white'
                  : 'text-[#374151] hover:bg-[#F4F8F4]'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Konten Website</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('statistik')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'statistik'
                  ? 'bg-[#156228] text-white'
                  : 'text-[#374151] hover:bg-[#F4F8F4]'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>Statistik Sampah</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-[#156228] text-white'
                  : 'text-[#374151] hover:bg-[#F4F8F4]'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Pengelola Admin</span>
            </button>
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-[#E8EFE8] space-y-2.5">
          <div className="text-[11px] text-[#526059] truncate">
            Masuk sebagai <strong className="text-[#111815]">{user.email}</strong>
          </div>
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full h-9 px-3 rounded-lg bg-[#EFF4EE] hover:bg-[#DCE7DC] text-[#156228] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Lihat Etalase Web</span>
          </button>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="w-full h-9 px-3 rounded-lg border border-[#DCE7DC] hover:bg-[#F4F8F4] text-[#526059] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb & Action Bar */}
        <header className="bg-white border-b border-[#DCE7DC] px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-[#526059] hidden sm:inline">Dashboard Admin</span>
            <span className="text-[#526059] hidden sm:inline">/</span>
            <h1 className="font-display font-bold text-[#111815] truncate">
              {breadcrumbLabels[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!isSeeded && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSeedDatabase}
                className="h-9 px-3.5 rounded-lg bg-[#E67E22] hover:bg-[#D97706] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Simpan Data Awal ke Database</span>
              </button>
            )}
            {activeTab === 'produk' && (
              <button
                type="button"
                onClick={openNewProductForm}
                className="h-9 px-4 rounded-lg bg-[#156228] hover:bg-[#1F8A38] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Produk</span>
              </button>
            )}
          </div>
        </header>

        {/* Feedback Banners */}
        <div className="px-6 pt-5 space-y-3">
          {!isSeeded && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
              <span>
                Database Firestore masih kosong dan sedang menampilkan data bawaan. Klik <strong>Simpan Data Awal ke Database</strong> agar seluruh produk, konten web, dan statistik tersinkron secara permanen.
              </span>
            </div>
          )}
          {statusMessage && (
            <div className="p-3.5 rounded-xl bg-[#EFF4EE] border border-[#156228]/30 text-xs font-semibold text-[#156228] flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Tab Workspace */}
        <main className="p-6 flex-1">
          {/* TAB 1: KELOLA PRODUK */}
          {activeTab === 'produk' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <input
                  type="search"
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                  placeholder="Cari nama atau kategori produk..."
                  className="w-full sm:w-72 h-10 px-3.5 text-sm bg-white border border-[#DCE7DC] rounded-xl focus:outline-none focus:border-[#156228]"
                />
                <span className="text-xs text-[#526059] tabular-nums">
                  Menampilkan {filteredAdminProducts.length} produk
                </span>
              </div>

              <div className="bg-white border border-[#DCE7DC] rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E8EFE8] bg-[#F8FAF8] text-[#526059]">
                        <th className="py-3 px-4 font-semibold">Produk</th>
                        <th className="py-3 px-4 font-semibold">Kategori</th>
                        <th className="py-3 px-4 font-semibold text-right">Harga Mulai</th>
                        <th className="py-3 px-4 font-semibold text-right">Total Stok</th>
                        <th className="py-3 px-4 font-semibold text-center">Unggulan</th>
                        <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EFE8]">
                      {filteredAdminProducts.map((product) => {
                        const firstPrice = product.variants[0]?.price ?? 0;
                        const totalStock = product.variants.reduce(
                          (s, v) => s + (v.stock || 0),
                          0
                        );
                        return (
                          <tr key={product.id} className="hover:bg-[#F8FAF8]">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-9 rounded-lg overflow-hidden bg-[#EFF4EE] border border-[#DCE7DC] shrink-0">
                                  <ProductArtwork
                                    image={product.image}
                                    svgIllustration={product.svgIllustration}
                                    alt={product.name}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-[#111815] truncate max-w-[200px]">
                                    {product.name}
                                  </div>
                                  <div className="text-[11px] text-[#526059] truncate max-w-[200px]">
                                    {product.stampBadge} · {product.variants.length} varian
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-[#374151] whitespace-nowrap">
                              {product.category}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-bold text-[#E67E22] tabular-nums whitespace-nowrap">
                              {formatRupiah(firstPrice)}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-semibold text-[#111815] tabular-nums">
                              {totalStock}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => void handleToggleFeatured(product)}
                                title="Tampilkan di baris unggulan beranda"
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                                  product.featured
                                    ? 'bg-[#EFF4EE] text-[#156228]'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <Star
                                  className={`w-3 h-3 ${
                                    product.featured ? 'fill-[#156228]' : ''
                                  }`}
                                />
                                <span>{product.featured ? 'Ya' : 'Tidak'}</span>
                              </button>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsCreatingNew(false);
                                    setEditingProduct(structuredClone(product));
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg border border-[#DCE7DC] hover:border-[#156228] text-[#111815] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>

                                {confirmDeleteId === product.id ? (
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={isSaving}
                                      onClick={() => void handleDeleteProduct(product.id)}
                                      className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
                                    >
                                      Hapus Ya
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="px-2 py-1.5 rounded-lg border border-[#DCE7DC] text-[#526059] cursor-pointer"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(product.id)}
                                    aria-label={`Hapus ${product.name}`}
                                    className="p-1.5 rounded-lg border border-[#DCE7DC] hover:border-red-300 text-[#526059] hover:text-red-600 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KONTEN WEBSITE */}
          {activeTab === 'konten' && (
            <form onSubmit={handleSaveSiteContent} className="space-y-6 max-w-4xl">
              {/* Identitas & Header */}
              <section className="bg-white border border-[#DCE7DC] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#111815] border-b border-[#E8EFE8] pb-3">
                  1. Identitas Sekolah &amp; Bilah Atas
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">Tagline Bilah Atas</label>
                    <input
                      type="text"
                      required
                      maxLength={SCHEMA_LIMITS.topTaglineMax}
                      value={contentDraft.topTagline}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, topTagline: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Kata Pertama Brand</label>
                    <input
                      type="text"
                      required
                      maxLength={30}
                      value={contentDraft.brandPrefix}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, brandPrefix: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Kata Kedua Brand (Oranye)</label>
                    <input
                      type="text"
                      required
                      maxLength={30}
                      value={contentDraft.brandAccent}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, brandAccent: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Nama Sekolah</label>
                    <input
                      type="text"
                      required
                      maxLength={SCHEMA_LIMITS.schoolNameMax}
                      value={contentDraft.schoolName}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, schoolName: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">No. WhatsApp Pemesanan (628...)</label>
                    <input
                      type="text"
                      required
                      maxLength={SCHEMA_LIMITS.whatsappMax}
                      value={contentDraft.whatsappNumber}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, whatsappNumber: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono"
                    />
                  </div>
                </div>
              </section>

              {/* Banner Hero */}
              <section className="bg-white border border-[#DCE7DC] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#111815] border-b border-[#E8EFE8] pb-3">
                  2. Banner Hero &amp; Slogan
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold mb-1">Label Atas Hero</label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={contentDraft.heroKicker}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, heroKicker: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Judul Utama Hero</label>
                    <input
                      type="text"
                      required
                      maxLength={SCHEMA_LIMITS.heroTitleMax}
                      value={contentDraft.heroTitle}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, heroTitle: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">Kutipan Slogan Hero</label>
                    <input
                      type="text"
                      required
                      maxLength={SCHEMA_LIMITS.heroQuoteMax}
                      value={contentDraft.heroQuote}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, heroQuote: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Lencana Pojok Baris 1</label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={contentDraft.heroBadgeLine1}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, heroBadgeLine1: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Lencana Pojok Baris 2</label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={contentDraft.heroBadgeLine2}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, heroBadgeLine2: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="block font-semibold">URL / Path Foto Hero</label>
                    <input
                      type="text"
                      required
                      maxLength={SCHEMA_LIMITS.imageMax}
                      value={contentDraft.heroImage}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, heroImage: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono text-[11px]"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {STUDIO_IMAGE_PRESETS.map((preset) => (
                        <button
                          key={preset.path}
                          type="button"
                          onClick={() =>
                            setContentDraft({ ...contentDraft, heroImage: preset.path })
                          }
                          className="px-2.5 py-1 rounded-md bg-[#F4F8F4] border border-[#DCE7DC] text-[11px] hover:border-[#156228] cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Header Katalog & Slogan Hijau */}
              <section className="bg-white border border-[#DCE7DC] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#111815] border-b border-[#E8EFE8] pb-3">
                  3. Judul Katalog &amp; Bilah Slogan Hijau
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold mb-1">Judul Katalog (Hijau)</label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={contentDraft.catalogHeadingPrefix}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          catalogHeadingPrefix: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Judul Katalog (Oranye)</label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={contentDraft.catalogHeadingAccent}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          catalogHeadingAccent: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">Subjudul Katalog</label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={contentDraft.catalogSubtitle}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          catalogSubtitle: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Slogan Bawah Baris 1</label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={contentDraft.sloganLine1}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, sloganLine1: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Slogan Bawah Baris 2</label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={contentDraft.sloganLine2}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, sloganLine2: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                </div>
              </section>

              {/* Tentang Kami, Program & Galeri */}
              <section className="bg-white border border-[#DCE7DC] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#111815] border-b border-[#E8EFE8] pb-3">
                  4. Tentang Kami, Langkah Program, Galeri &amp; Footer
                </h2>
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold mb-1">Judul Bagian Tentang &amp; Program</label>
                    <input
                      type="text"
                      required
                      maxLength={SCHEMA_LIMITS.aboutTitleMax}
                      value={contentDraft.aboutTitle}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, aboutTitle: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Deskripsi Program</label>
                    <textarea
                      rows={2}
                      required
                      maxLength={SCHEMA_LIMITS.aboutDescriptionMax}
                      value={contentDraft.aboutDescription}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          aboutDescription: e.target.value,
                        })
                      }
                      className="w-full p-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>

                  {/* Program Steps */}
                  <div className="space-y-2.5 pt-2">
                    <div className="font-semibold text-[#111815]">Langkah Program Pilah Olah</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {contentDraft.programSteps.map((st, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg bg-[#F8FAF8] border border-[#DCE7DC] space-y-2"
                        >
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={st.step}
                              maxLength={10}
                              onChange={(e) => {
                                const next = [...contentDraft.programSteps];
                                next[idx] = { ...st, step: e.target.value };
                                setContentDraft({ ...contentDraft, programSteps: next });
                              }}
                              className="w-14 h-8 px-2 border border-[#DCE7DC] rounded bg-white font-mono"
                            />
                            <input
                              type="text"
                              value={st.title}
                              maxLength={100}
                              onChange={(e) => {
                                const next = [...contentDraft.programSteps];
                                next[idx] = { ...st, title: e.target.value };
                                setContentDraft({ ...contentDraft, programSteps: next });
                              }}
                              className="flex-1 h-8 px-2 border border-[#DCE7DC] rounded bg-white font-semibold"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={st.desc}
                            maxLength={260}
                            onChange={(e) => {
                              const next = [...contentDraft.programSteps];
                              next[idx] = { ...st, desc: e.target.value };
                              setContentDraft({ ...contentDraft, programSteps: next });
                            }}
                            className="w-full p-2 border border-[#DCE7DC] rounded bg-white resize-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Gallery Items */}
                  <div className="space-y-2.5 pt-2">
                    <div className="font-semibold text-[#111815]">Item Galeri Karya Siswa</div>
                    <div className="space-y-3">
                      {contentDraft.galleryItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg bg-[#F8FAF8] border border-[#DCE7DC] grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                        >
                          <input
                            type="text"
                            value={item.title}
                            maxLength={120}
                            placeholder="Judul galeri"
                            onChange={(e) => {
                              const next = [...contentDraft.galleryItems];
                              next[idx] = { ...item, title: e.target.value };
                              setContentDraft({ ...contentDraft, galleryItems: next });
                            }}
                            className="h-9 px-2.5 border border-[#DCE7DC] rounded bg-white font-semibold"
                          />
                          <input
                            type="text"
                            value={item.caption}
                            maxLength={240}
                            placeholder="Keterangan singkat"
                            onChange={(e) => {
                              const next = [...contentDraft.galleryItems];
                              next[idx] = { ...item, caption: e.target.value };
                              setContentDraft({ ...contentDraft, galleryItems: next });
                            }}
                            className="h-9 px-2.5 border border-[#DCE7DC] rounded bg-white"
                          />
                          <input
                            type="text"
                            value={item.image}
                            maxLength={SCHEMA_LIMITS.imageMax}
                            placeholder="URL/path gambar"
                            onChange={(e) => {
                              const next = [...contentDraft.galleryItems];
                              next[idx] = { ...item, image: e.target.value };
                              setContentDraft({ ...contentDraft, galleryItems: next });
                            }}
                            className="h-9 px-2.5 border border-[#DCE7DC] rounded bg-white font-mono text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block font-semibold mb-1">Alamat Sekolah</label>
                      <input
                        type="text"
                        required
                        maxLength={SCHEMA_LIMITS.schoolAddressMax}
                        value={contentDraft.schoolAddress}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, schoolAddress: e.target.value })
                        }
                        className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Jam Layanan Koperasi</label>
                      <input
                        type="text"
                        required
                        maxLength={SCHEMA_LIMITS.serviceHoursMax}
                        value={contentDraft.serviceHours}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, serviceHours: e.target.value })
                        }
                        className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-11 px-6 rounded-full bg-[#156228] hover:bg-[#1F8A38] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Menyimpan...' : 'Simpan Konten Website'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: STATISTIK SAMPAH */}
          {activeTab === 'statistik' && statsDraft && (
            <form onSubmit={handleSaveStats} className="space-y-6 max-w-4xl">
              <div className="flex flex-wrap items-center gap-2">
                {wasteStats.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPeriodId(p.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                      selectedPeriodId === p.id
                        ? 'bg-[#156228] text-white border-[#156228]'
                        : 'bg-white text-[#374151] border-[#DCE7DC]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <section className="bg-white border border-[#DCE7DC] rounded-xl p-6 space-y-4 text-xs">
                <h2 className="text-base font-bold text-[#111815] border-b border-[#E8EFE8] pb-3">
                  Ringkasan Angka Olahan Sampah
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold mb-1">Label Periode</label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={statsDraft.label}
                      onChange={(e) =>
                        setStatsDraft({ ...statsDraft, label: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold mb-1">Keterangan Waktu</label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={statsDraft.timeframe}
                      onChange={(e) =>
                        setStatsDraft({ ...statsDraft, timeframe: e.target.value })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Total Terolah (kg)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={statsDraft.totalKg}
                      onChange={(e) =>
                        setStatsDraft({ ...statsDraft, totalKg: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Organik (kg)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={statsDraft.organikKg}
                      onChange={(e) =>
                        setStatsDraft({ ...statsDraft, organikKg: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Plastik &amp; Ecobrick (kg)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={statsDraft.plastikKg}
                      onChange={(e) =>
                        setStatsDraft({ ...statsDraft, plastikKg: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Kertas &amp; Tekstil (kg)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={statsDraft.kertasTekstilKg}
                      onChange={(e) =>
                        setStatsDraft({
                          ...statsDraft,
                          kertasTekstilKg: Number(e.target.value),
                        })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Reduksi Emisi (kg CO₂e)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={statsDraft.co2ReducedKg}
                      onChange={(e) =>
                        setStatsDraft({
                          ...statsDraft,
                          co2ReducedKg: Number(e.target.value),
                        })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Rombel Aktif</label>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      required
                      value={statsDraft.activeClasses}
                      onChange={(e) =>
                        setStatsDraft({
                          ...statsDraft,
                          activeClasses: Number(e.target.value),
                        })
                      }
                      className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono"
                    />
                  </div>
                </div>
              </section>

              {/* Monthly Table Editor */}
              <section className="bg-white border border-[#DCE7DC] rounded-xl p-6 space-y-4 text-xs">
                <h2 className="text-base font-bold text-[#111815] border-b border-[#E8EFE8] pb-3">
                  Data Grafik Bulanan (kg)
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-[#E8EFE8] text-[#526059]">
                        <th className="py-2 px-2 text-left">Bulan</th>
                        <th className="py-2 px-2 text-left">Organik (kg)</th>
                        <th className="py-2 px-2 text-left">Plastik (kg)</th>
                        <th className="py-2 px-2 text-left">Kertas &amp; Tekstil (kg)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EFE8]">
                      {statsDraft.monthly.map((m, idx) => (
                        <tr key={idx}>
                          <td className="py-2 px-2">
                            <input
                              type="text"
                              value={m.month}
                              maxLength={16}
                              onChange={(e) => {
                                const next = [...statsDraft.monthly];
                                next[idx] = { ...m, month: e.target.value };
                                setStatsDraft({ ...statsDraft, monthly: next });
                              }}
                              className="w-20 h-8 px-2 border border-[#DCE7DC] rounded font-semibold"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min={0}
                              value={m.organikKg}
                              onChange={(e) => {
                                const next = [...statsDraft.monthly];
                                next[idx] = { ...m, organikKg: Number(e.target.value) };
                                setStatsDraft({ ...statsDraft, monthly: next });
                              }}
                              className="w-24 h-8 px-2 border border-[#DCE7DC] rounded font-mono"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min={0}
                              value={m.plastikKg}
                              onChange={(e) => {
                                const next = [...statsDraft.monthly];
                                next[idx] = { ...m, plastikKg: Number(e.target.value) };
                                setStatsDraft({ ...statsDraft, monthly: next });
                              }}
                              className="w-24 h-8 px-2 border border-[#DCE7DC] rounded font-mono"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min={0}
                              value={m.kertasTekstilKg}
                              onChange={(e) => {
                                const next = [...statsDraft.monthly];
                                next[idx] = {
                                  ...m,
                                  kertasTekstilKg: Number(e.target.value),
                                };
                                setStatsDraft({ ...statsDraft, monthly: next });
                              }}
                              className="w-24 h-8 px-2 border border-[#DCE7DC] rounded font-mono"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-11 px-6 rounded-full bg-[#156228] hover:bg-[#1F8A38] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Menyimpan...' : 'Simpan Statistik'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: PENGELOLA ADMIN */}
          {activeTab === 'admin' && (
            <div className="space-y-6 max-w-2xl">
              <div className="bg-white border border-[#DCE7DC] rounded-xl p-6 space-y-3 text-xs">
                <div className="flex items-center gap-2 text-sm font-bold text-[#156228]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Utama Terverifikasi</span>
                </div>
                <p className="text-[#526059]">
                  Email <strong className="text-[#111815]">{BOOTSTRAPPED_ADMIN_EMAIL}</strong> memiliki hak akses penuh secara bawaan. Tambahkan UID akun Google guru/staf lain di bawah ini agar dapat ikut mengelola katalog.
                </p>
              </div>

              <form
                onSubmit={handleAddAdmin}
                className="bg-white border border-[#DCE7DC] rounded-xl p-6 space-y-4 text-xs"
              >
                <h2 className="text-sm font-bold text-[#111815]">
                  Tambah Pengelola Baru
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="Firebase UID"
                    className="h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono"
                  />
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="Email Google"
                    className="h-10 px-3 border border-[#DCE7DC] rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Nama Guru / Pengurus"
                    className="h-10 px-3 border border-[#DCE7DC] rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-10 px-5 rounded-full bg-[#156228] hover:bg-[#1F8A38] text-white font-bold cursor-pointer"
                >
                  Tambah Admin
                </button>
              </form>

              <div className="bg-white border border-[#DCE7DC] rounded-xl divide-y divide-[#E8EFE8] text-xs">
                <div className="p-4 font-bold text-[#111815]">
                  Daftar Admin Tambahan ({adminsList.length})
                </div>
                {adminsList.length === 0 ? (
                  <div className="p-4 text-[#526059]">
                    Belum ada admin tambahan yang didaftarkan.
                  </div>
                ) : (
                  adminsList.map((adm) => (
                    <div
                      key={adm.uid}
                      className="p-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#111815]">{adm.name}</div>
                        <div className="text-[#526059] truncate">
                          {adm.email} · <span className="font-mono">{adm.uid}</span>
                        </div>
                      </div>
                      {adm.uid !== user.uid && (
                        <button
                          type="button"
                          onClick={() => void handleRemoveAdmin(adm.uid)}
                          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
                        >
                          Cabut
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Editor Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingProduct(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-2xl border border-[#DCE7DC] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E8EFE8] flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#111815]">
                {isCreatingNew ? 'Tambah Produk Baru' : `Edit Produk: ${editingProduct.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="w-9 h-9 rounded-full border border-[#DCE7DC] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              id="product-editor-form"
              onSubmit={handleSaveProduct}
              className="p-6 overflow-y-auto space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Nama Produk *</label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.productNameMax}
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Kategori *</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as Product['category'],
                      })
                    }
                    className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg bg-white"
                  >
                    {EDITABLE_PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Deskripsi Singkat Kartu *</label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.shortDescMax}
                    value={editingProduct.shortDesc}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, shortDesc: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Deskripsi Lengkap *</label>
                  <textarea
                    rows={3}
                    required
                    maxLength={SCHEMA_LIMITS.descriptionMax}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, description: e.target.value })
                    }
                    className="w-full p-3 border border-[#DCE7DC] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Asal Bahan Terolah *</label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.wasteOriginMax}
                    value={editingProduct.wasteOrigin}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, wasteOrigin: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Tim Pembuat *</label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.craftTeamMax}
                    value={editingProduct.craftTeam}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, craftTeam: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Ukuran / Kemasan *</label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.dimensionsMax}
                    value={editingProduct.dimensions}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, dimensions: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Label Stempel Bulat *</label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.stampBadgeMax}
                    value={editingProduct.stampBadge}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, stampBadge: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label className="block font-semibold">URL / Path Foto Produk</label>
                  <input
                    type="text"
                    maxLength={SCHEMA_LIMITS.imageMax}
                    value={editingProduct.image ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        image: e.target.value || undefined,
                      })
                    }
                    placeholder="/src/assets/images/..."
                    className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg font-mono text-[11px]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {STUDIO_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.path}
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            image: preset.path,
                          })
                        }
                        className="px-2 py-1 rounded bg-[#F4F8F4] border border-[#DCE7DC] text-[11px] hover:border-[#156228] cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Ilustrasi SVG Bawaan (Opsional)</label>
                  <select
                    value={editingProduct.svgIllustration ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        svgIllustration:
                          (e.target.value as SvgIllustrationType) || undefined,
                      })
                    }
                    className="w-full h-10 px-3 border border-[#DCE7DC] rounded-lg bg-white"
                  >
                    {SVG_ILLUSTRATION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-4 pt-5">
                  <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.featured}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          featured: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#156228]"
                    />
                    <span>Tampilkan di Etalase Unggulan</span>
                  </label>
                </div>
              </div>

              {/* Variants Editor */}
              <div className="pt-3 border-t border-[#E8EFE8] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#111815]">
                    Varian &amp; Harga (Maks 6)
                  </span>
                  {editingProduct.variants.length < SCHEMA_LIMITS.variantsMax && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          variants: [
                            ...editingProduct.variants,
                            { label: 'Varian Baru', price: 20000, stock: 10 },
                          ],
                        })
                      }
                      className="px-3 py-1 rounded-full bg-[#EFF4EE] text-[#156228] font-semibold cursor-pointer"
                    >
                      + Varian
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {editingProduct.variants.map((v: ProductVariant, idx: number) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        required
                        value={v.label}
                        placeholder="Nama varian"
                        onChange={(e) => {
                          const next = [...editingProduct.variants];
                          next[idx] = { ...v, label: e.target.value };
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                        className="col-span-5 h-9 px-2.5 border border-[#DCE7DC] rounded-lg"
                      />
                      <input
                        type="number"
                        required
                        min={0}
                        value={v.price}
                        placeholder="Harga Rp"
                        onChange={(e) => {
                          const next = [...editingProduct.variants];
                          next[idx] = { ...v, price: Number(e.target.value) };
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                        className="col-span-3 h-9 px-2.5 border border-[#DCE7DC] rounded-lg font-mono"
                      />
                      <input
                        type="number"
                        required
                        min={0}
                        value={v.stock}
                        placeholder="Stok"
                        onChange={(e) => {
                          const next = [...editingProduct.variants];
                          next[idx] = { ...v, stock: Number(e.target.value) };
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                        className="col-span-3 h-9 px-2.5 border border-[#DCE7DC] rounded-lg font-mono"
                      />
                      {editingProduct.variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = editingProduct.variants.filter(
                              (_, i) => i !== idx
                            );
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="col-span-1 h-9 flex items-center justify-center text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </form>

            <div className="px-6 py-4 border-t border-[#E8EFE8] bg-[#F8FAF8] flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="h-10 px-4 rounded-full border border-[#DCE7DC] text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                form="product-editor-form"
                disabled={isSaving}
                className="h-10 px-5 rounded-full bg-[#156228] hover:bg-[#1F8A38] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Menyimpan...' : 'Simpan Produk'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
