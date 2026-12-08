export type ProductCategory =
  | 'Semua Produk'
  | 'Kompos & Eco-Enzyme'
  | 'Kerajinan Plastik'
  | 'Kertas & Alat Tulis'
  | 'Tas & Tekstil';

export const EDITABLE_PRODUCT_CATEGORIES: Exclude<ProductCategory, 'Semua Produk'>[] = [
  'Tas & Tekstil',
  'Kerajinan Plastik',
  'Kertas & Alat Tulis',
  'Kompos & Eco-Enzyme',
];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Semua Produk',
  ...EDITABLE_PRODUCT_CATEGORIES,
];

export interface ProductVariant {
  label: string;
  price: number;
  stock: number;
}

export type SvgIllustrationType =
  | 'tumbler-gen-hijau'
  | 'pot-tanaman-daur-ulang'
  | 'keranjang-serbaguna'
  | 'pot-hdpe'
  | 'pouch-anyaman'
  | 'kartu-bibit'
  | 'pupuk-cair';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'Semua Produk'>;
  shortDesc: string;
  description: string;
  wasteOrigin: string;
  craftTeam: string;
  dimensions: string;
  image?: string;
  svgIllustration?: SvgIllustrationType;
  stampBadge: string;
  featured: boolean;
  soldCount: number;
  variants: ProductVariant[];
}

export interface MonthlyWasteRecord {
  month: string;
  organikKg: number;
  plastikKg: number;
  kertasTekstilKg: number;
}

export interface WasteStreamBreakdown {
  id: string;
  label: string;
  weightKg: number;
  sharePercent: number;
  outputSummary: string;
  productsCreated: string;
  colorHex: string;
}

export interface WasteStatsPeriod {
  id: string;
  label: string;
  timeframe: string;
  totalKg: number;
  organikKg: number;
  plastikKg: number;
  kertasTekstilKg: number;
  co2ReducedKg: number;
  activeClasses: number;
  monthly: MonthlyWasteRecord[];
  streams: WasteStreamBreakdown[];
}

export interface ProgramStep {
  step: string;
  title: string;
  desc: string;
}

export interface GalleryItem {
  title: string;
  caption: string;
  image: string;
}

export interface SiteContent {
  topTagline: string;
  brandPrefix: string;
  brandAccent: string;
  schoolName: string;
  heroKicker: string;
  heroTitle: string;
  heroQuote: string;
  heroImage: string;
  heroBadgeLine1: string;
  heroBadgeLine2: string;
  catalogHeadingPrefix: string;
  catalogHeadingAccent: string;
  catalogSubtitle: string;
  sloganLine1: string;
  sloganLine2: string;
  aboutTitle: string;
  aboutDescription: string;
  schoolAddress: string;
  serviceHours: string;
  whatsappNumber: string;
  programSteps: ProgramStep[];
  galleryItems: GalleryItem[];
}

export const SCHEMA_LIMITS = {
  productNameMax: 120,
  shortDescMax: 160,
  descriptionMax: 1200,
  wasteOriginMax: 180,
  craftTeamMax: 120,
  dimensionsMax: 120,
  imageMax: 500,
  stampBadgeMax: 30,
  variantsMax: 6,
  topTaglineMax: 120,
  schoolNameMax: 80,
  heroTitleMax: 80,
  heroQuoteMax: 220,
  aboutTitleMax: 120,
  aboutDescriptionMax: 600,
  schoolAddressMax: 240,
  serviceHoursMax: 160,
  whatsappMax: 30,
} as const;

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Etalase Studio Gen Hijau (Hero)',
    path: '/src/assets/images/hero_gen_hijau_studio_1796704397214.jpg',
  },
  {
    label: 'Tas Tote Denim Perca',
    path: '/src/assets/images/prod_tas_upcycle_1796704398845.jpg',
  },
  {
    label: 'Buku Catatan Kertas Daur Ulang',
    path: '/src/assets/images/prod_kertas_daur_ulang_1796704399805.jpg',
  },
  {
    label: 'Pupuk Kompos Organik',
    path: '/src/assets/images/prod_kompos_organik_1796704395951.jpg',
  },
  {
    label: 'Eco-Enzyme Jeruk Kasturi',
    path: '/src/assets/images/prod_eco_enzyme_1796704396359.jpg',
  },
  {
    label: 'Kursi Ottoman Ecobrick',
    path: '/src/assets/images/prod_kursi_ecobrick_1796704398157.jpg',
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  topTagline: 'Generasi Peduli dan Berbudaya Lingkungan',
  brandPrefix: 'GEN',
  brandAccent: 'HIJAU',
  schoolName: 'SMP Negeri 248 Jakarta',
  heroKicker: 'Produk Hasil Pilah Olah Sampah',
  heroTitle: 'Gen Hijau',
  heroQuote: 'Dari Sampah Menjadi Produk Bernilai, Untuk Masa Depan yang Lebih Hijau',
  heroImage: '/src/assets/images/hero_gen_hijau_studio_1796704397214.jpg',
  heroBadgeLine1: 'Dukung Produk Lokal',
  heroBadgeLine2: 'Ramah Lingkungan!',
  catalogHeadingPrefix: 'Katalog',
  catalogHeadingAccent: 'Produk',
  catalogSubtitle: 'Produk kreatif dan ramah lingkungan hasil karya Gen Hijau SMP Negeri 248 Jakarta',
  sloganLine1: 'Bersama Gen Hijau,',
  sloganLine2: 'Kita Jaga Lingkungan!',
  aboutTitle: 'Alur Pilah Olah Sampah SMP Negeri 248 Jakarta',
  aboutDescription:
    'Gerakan sekolah hijau yang mengintegrasikan bank sampah kelas, komposting organik, dan kewirausahaan siswa untuk menciptakan lingkungan belajar bebas timbulan sampah.',
  schoolAddress:
    'Jl. Kamal Raya No. 248, Cengkareng Timur, Kec. Cengkareng, Kota Jakarta Barat, DKI Jakarta 11730.',
  serviceHours: 'Layanan Koperasi & Bank Sampah: Senin – Jumat, 07.30 – 14.30 WIB.',
  whatsappNumber: '6281202480248',
  programSteps: [
    {
      step: '01',
      title: 'Pemilahan Harian Kelas',
      desc: '24 rombel memilah sampah organik, plastik PET/HDPE, dan kertas bekas setiap hari.',
    },
    {
      step: '02',
      title: 'Penimbangan Bank Sampah',
      desc: 'Setoran ditimbang setiap Jumat pagi dan dicatat dalam neraca sampah Gen Hijau.',
    },
    {
      step: '03',
      title: 'Produksi Karya Siswa',
      desc: 'Bahan terpilah diolah di rumah kompos dan ruang prakarya menjadi produk bernilai jual.',
    },
    {
      step: '04',
      title: 'Pemasaran & Dana Adiwiyata',
      desc: 'Hasil penjualan mendukung taman sekolah, biopori, dan pembibitan tanaman hijau.',
    },
  ],
  galleryItems: [
    {
      title: 'Pengolahan Kompos Organik Taman & Kantin',
      caption: '410 kg kompos matang dipanen siswa dari daun gugur & sisa sayur.',
      image: '/src/assets/images/prod_kompos_organik_1796704395951.jpg',
    },
    {
      title: 'Fermentasi Eco-Enzyme Jeruk Kasturi 90 Hari',
      caption: 'Kulit buah segar kantin diolah ekskul KIR menjadi pembersih alami.',
      image: '/src/assets/images/prod_eco_enzyme_1796704396359.jpg',
    },
    {
      title: 'Perakitan Kursi Ottoman Ecobrick P5',
      caption: '18 botol PET padat disusun menjadi furnitur sekolah tahan beban 95 kg.',
      image: '/src/assets/images/prod_kursi_ecobrick_1796704398157.jpg',
    },
  ],
};

export const WASTE_STATS_PERIODS: WasteStatsPeriod[] = [
  {
    id: 'tahun-ajaran',
    label: 'Tahun Ajaran 2025/2026',
    timeframe: 'Jul 2025 – Jun 2026 · 24 Rombel Aktif',
    totalKg: 1840,
    organikKg: 890,
    plastikKg: 620,
    kertasTekstilKg: 330,
    co2ReducedKg: 2410,
    activeClasses: 24,
    monthly: [
      { month: 'Jul', organikKg: 64, plastikKg: 42, kertasTekstilKg: 22 },
      { month: 'Agu', organikKg: 72, plastikKg: 48, kertasTekstilKg: 26 },
      { month: 'Sep', organikKg: 78, plastikKg: 54, kertasTekstilKg: 28 },
      { month: 'Okt', organikKg: 82, plastikKg: 58, kertasTekstilKg: 30 },
      { month: 'Nov', organikKg: 76, plastikKg: 52, kertasTekstilKg: 29 },
      { month: 'Des', organikKg: 55, plastikKg: 38, kertasTekstilKg: 19 },
      { month: 'Jan', organikKg: 74, plastikKg: 50, kertasTekstilKg: 28 },
      { month: 'Feb', organikKg: 80, plastikKg: 55, kertasTekstilKg: 31 },
      { month: 'Mar', organikKg: 79, plastikKg: 57, kertasTekstilKg: 29 },
      { month: 'Apr', organikKg: 75, plastikKg: 53, kertasTekstilKg: 27 },
      { month: 'Mei', organikKg: 84, plastikKg: 61, kertasTekstilKg: 33 },
      { month: 'Jun', organikKg: 71, plastikKg: 52, kertasTekstilKg: 28 },
    ],
    streams: [
      {
        id: 'organik',
        label: 'Sampah Organik Taman & Kantin',
        weightKg: 890,
        sharePercent: 48.4,
        outputSummary: 'Difermentasi menjadi kompos padat, POC, dan cairan eco-enzyme.',
        productsCreated: '410 kg kompos & 185 L eco-enzyme',
        colorHex: '#156228',
      },
      {
        id: 'plastik',
        label: 'Plastik PET, HDPE & Kemasan',
        weightKg: 620,
        sharePercent: 33.7,
        outputSummary: 'Dipadatkan menjadi ecobrick, pot daur ulang, dan anyaman.',
        productsCreated: '320 modul ecobrick & 140 pot hias',
        colorHex: '#258B3F',
      },
      {
        id: 'kertas-tekstil',
        label: 'Kertas Bekas & Kain Perca',
        weightKg: 330,
        sharePercent: 17.9,
        outputSummary: 'Dibubur menjadi buku catatan eco dan dijahit menjadi totebag.',
        productsCreated: '240 buku eco & 115 totebag',
        colorHex: '#E67E22',
      },
    ],
  },
  {
    id: 'semester-ganjil',
    label: 'Semester Ganjil 2025',
    timeframe: 'Jul – Des 2025 · 24 Rombel Aktif',
    totalKg: 985,
    organikKg: 427,
    plastikKg: 292,
    kertasTekstilKg: 266,
    co2ReducedKg: 1280,
    activeClasses: 24,
    monthly: [
      { month: 'Jul', organikKg: 64, plastikKg: 42, kertasTekstilKg: 38 },
      { month: 'Agu', organikKg: 72, plastikKg: 48, kertasTekstilKg: 44 },
      { month: 'Sep', organikKg: 78, plastikKg: 54, kertasTekstilKg: 48 },
      { month: 'Okt', organikKg: 82, plastikKg: 58, kertasTekstilKg: 52 },
      { month: 'Nov', organikKg: 76, plastikKg: 52, kertasTekstilKg: 49 },
      { month: 'Des', organikKg: 55, plastikKg: 38, kertasTekstilKg: 35 },
    ],
    streams: [
      {
        id: 'organik',
        label: 'Sampah Organik Taman & Kantin',
        weightKg: 427,
        sharePercent: 43.4,
        outputSummary: 'Diolah melalui 6 bak komposter aerob dan drum fermentasi siswa.',
        productsCreated: '195 kg kompos & 90 L eco-enzyme',
        colorHex: '#156228',
      },
      {
        id: 'plastik',
        label: 'Plastik PET, HDPE & Kemasan',
        weightKg: 292,
        sharePercent: 29.6,
        outputSummary: 'Dikumpulkan lewat setor Bank Sampah kelas setiap Jumat pagi.',
        productsCreated: '152 modul ecobrick & 64 pot hias',
        colorHex: '#258B3F',
      },
      {
        id: 'kertas-tekstil',
        label: 'Kertas Bekas & Kain Perca',
        weightKg: 266,
        sharePercent: 27.0,
        outputSummary: 'Kertas lembar ujian bekas & sisa kain seragam layak jahit.',
        productsCreated: '130 buku catatan & 52 tas perca',
        colorHex: '#E67E22',
      },
    ],
  },
  {
    id: 'triwulan-akhir',
    label: 'Triwulan Terakhir',
    timeframe: 'Apr – Jun 2026 · Evaluasi Adiwiyata',
    totalKg: 540,
    organikKg: 230,
    plastikKg: 166,
    kertasTekstilKg: 144,
    co2ReducedKg: 715,
    activeClasses: 24,
    monthly: [
      { month: 'Apr', organikKg: 75, plastikKg: 53, kertasTekstilKg: 46 },
      { month: 'Mei', organikKg: 84, plastikKg: 61, kertasTekstilKg: 53 },
      { month: 'Jun', organikKg: 71, plastikKg: 52, kertasTekstilKg: 45 },
    ],
    streams: [
      {
        id: 'organik',
        label: 'Sampah Organik Taman & Kantin',
        weightKg: 230,
        sharePercent: 42.6,
        outputSummary: 'Peningkatan pilahan sisa buah segar dan daun gugur halaman.',
        productsCreated: '110 kg kompos & 54 L eco-enzyme',
        colorHex: '#156228',
      },
      {
        id: 'plastik',
        label: 'Plastik PET, HDPE & Kemasan',
        weightKg: 166,
        sharePercent: 30.7,
        outputSummary: 'Fokus produksi kursi ecobrick dan pot daur ulang untuk pameran.',
        productsCreated: '92 modul ecobrick & 48 pot hias',
        colorHex: '#258B3F',
      },
      {
        id: 'kertas-tekstil',
        label: 'Kertas Bekas & Kain Perca',
        weightKg: 144,
        sharePercent: 26.7,
        outputSummary: 'Produksi kartu bibit tanaman dan totebag proyek P5 kelas VIII.',
        productsCreated: '85 buku & kartu bibit + 34 tas',
        colorHex: '#E67E22',
      },
    ],
  },
];

export const CATALOG_PRODUCTS: Product[] = [
  {
    id: 'totebag-daur-ulang',
    name: 'Totebag Daur Ulang',
    category: 'Tas & Tekstil',
    shortDesc: 'Tas ramah lingkungan dari bahan daur ulang',
    description:
      'Tas jinjing harian ramah lingkungan berbahan kain kanvas katun dan perca denim hasil olahan ulang siswa SMPN 248. Kuat untuk membawa buku pelajaran maupun belanja harian tanpa kantong plastik.',
    wasteOrigin: '2 lembar kain perca & denim layak olah',
    craftTeam: 'Ekskul Prakarya & Tata Busana 248',
    dimensions: '38 cm × 34 cm × 10 cm',
    image: '/src/assets/images/prod_tas_upcycle_1796704398845.jpg',
    stampBadge: 'Eco Friendly',
    featured: true,
    soldCount: 156,
    variants: [
      { label: 'Ukuran Standar', price: 35000, stock: 28 },
      { label: 'Model Patchwork + Saku', price: 65000, stock: 12 },
    ],
  },
  {
    id: 'tumbler-gen-hijau',
    name: 'Tumbler Gen Hijau',
    category: 'Kerajinan Plastik',
    shortDesc: 'Botol minum reusable, kurangi sampah plastik',
    description:
      'Botol minum stainless steel bebas BPA berkapasitas 500 ml edisi resmi Gen Hijau SMP Negeri 248 Jakarta. Membantu warga sekolah membawa air minum isi ulang dan menekan timbulan botol plastik sekali pakai.',
    wasteOrigin: 'Kampanye bebas botol plastik sekali pakai',
    craftTeam: 'Kader Adiwiyata & OSIS 248',
    dimensions: 'Tinggi 23 cm · Kapasitas 500 ml',
    svgIllustration: 'tumbler-gen-hijau',
    stampBadge: 'BPA Free',
    featured: true,
    soldCount: 148,
    variants: [
      { label: '500 ml Matte Black', price: 50000, stock: 22 },
      { label: '750 ml Sport Edition', price: 68000, stock: 10 },
    ],
  },
  {
    id: 'pot-tanaman-daur-ulang',
    name: 'Pot Tanaman Daur Ulang',
    category: 'Kompos & Eco-Enzyme',
    shortDesc: 'Media tanam dari bahan daur ulang',
    description:
      'Pot tanaman ramah lingkungan berbahan campuran bubur kertas bekas, sabut kelapa, dan kompos matang sekolah. Dilengkapi pita rami dan bibit tanaman hias siap pajang di meja belajar.',
    wasteOrigin: '320 g pulp kertas bekas & kompos sekolah',
    craftTeam: 'Pokja Pembibitan & Toga 248',
    dimensions: 'Diameter 12 cm × Tinggi 11 cm',
    svgIllustration: 'pot-tanaman-daur-ulang',
    stampBadge: 'Go Green',
    featured: true,
    soldCount: 134,
    variants: [
      { label: 'Pot + Bibit Tanaman Hias', price: 20000, stock: 30 },
      { label: 'Paket 3 Pot + Kompos', price: 52000, stock: 14 },
    ],
  },
  {
    id: 'keranjang-serbaguna',
    name: 'Keranjang Serbaguna',
    category: 'Kerajinan Plastik',
    shortDesc: 'Keranjang cantik dari bahan daur ulang',
    description:
      'Keranjang penyimpanan meja yang dianyam rapi oleh siswa dari gulungan kertas koran/kardus bekas dan tali plastik kemasan yang telah disterilkan. Cocok untuk tempat alat tulis atau perlengkapan kelas.',
    wasteOrigin: '450 g kardus & plastik kemasan bersih',
    craftTeam: 'Pokja Kerajinan Kelas VIII & IX',
    dimensions: '24 cm × 17 cm × 13 cm',
    svgIllustration: 'keranjang-serbaguna',
    stampBadge: '100% Recycle',
    featured: true,
    soldCount: 98,
    variants: [
      { label: 'Ukuran Meja (24×17 cm)', price: 45000, stock: 16 },
      { label: 'Ukuran Besar (32×22 cm)', price: 62000, stock: 8 },
    ],
  },
  {
    id: 'buku-catatan-eco',
    name: 'Buku Catatan Eco',
    category: 'Kertas & Alat Tulis',
    shortDesc: 'Notebook dari kertas daur ulang',
    description:
      'Notebook sampul kraft dengan lembaran isi dari kertas HVS bekas ujian yang dibubur ulang oleh tim literasi Gen Hijau. Tekstur kertas alami yang nyaman ditulis untuk catatan harian dan sketsa.',
    wasteOrigin: '450 g kertas HVS bekas ujian sekolah',
    craftTeam: 'Komunitas Literasi & Daur Ulang',
    dimensions: 'A5 (14,8 cm × 21 cm) · 60 lembar',
    image: '/src/assets/images/prod_kertas_daur_ulang_1796704399805.jpg',
    stampBadge: 'Eco Note',
    featured: true,
    soldCount: 121,
    variants: [
      { label: 'Buku Jurnal A5', price: 25000, stock: 32 },
      { label: 'Paket 2 Buku + Pena Kayu', price: 46000, stock: 15 },
    ],
  },
  {
    id: 'kompos-248',
    name: 'Pupuk Kompos Organik 248',
    category: 'Kompos & Eco-Enzyme',
    shortDesc: 'Pupuk kompos daun taman & kantin',
    description:
      'Kompos matang hasil fermentasi daun kering taman sekolah dan sisa sayuran kantin selama 45 hari. Tekstur gembur, bebas bau, dan kaya unsur hara untuk tanaman hias maupun tabulampot.',
    wasteOrigin: '1,8 kg daun taman & sisa sayur kantin',
    craftTeam: 'Pokja Komposting Kelas VII & VIII',
    dimensions: 'Kemasan pouch kraft kedap udara',
    image: '/src/assets/images/prod_kompos_organik_1796704395951.jpg',
    stampBadge: 'Organik',
    featured: false,
    soldCount: 142,
    variants: [
      { label: 'Pouch 1 kg', price: 15000, stock: 34 },
      { label: 'Karung Hemat 2,5 kg', price: 28000, stock: 18 },
    ],
  },
  {
    id: 'eco-enzyme-kasturi',
    name: 'Eco-Enzyme Jeruk Kasturi',
    category: 'Kompos & Eco-Enzyme',
    shortDesc: 'Cairan pembersih & pupuk alami 90 hari',
    description:
      'Cairan serbaguna hasil fermentasi 90 hari kulit jeruk dan buah segar bersama molase tebu. Efektif sebagai pembersih lantai alami, penghilang bau dapur, dan pupuk semprot organik.',
    wasteOrigin: '650 g kulit buah segar kantin sehat',
    craftTeam: 'Ekskul KIR & Kader Adiwiyata',
    dimensions: 'Botol kaca amber UV-protect',
    image: '/src/assets/images/prod_eco_enzyme_1796704396359.jpg',
    stampBadge: 'Alami',
    featured: false,
    soldCount: 118,
    variants: [
      { label: 'Botol Semprot 500 ml', price: 22000, stock: 24 },
      { label: 'Botol Isi Ulang 1 Liter', price: 35000, stock: 15 },
    ],
  },
  {
    id: 'kursi-ecobrick',
    name: 'Kursi Ottoman Ecobrick',
    category: 'Kerajinan Plastik',
    shortDesc: 'Bangku kokoh dari 18 botol ecobrick',
    description:
      'Bangku bundar kokoh berdaya beban hingga 95 kg yang dirangkai dari botol plastik padat isi kemasan bersih, diikat tali rami natural, dan dilengkapi dudukan busa kanvas sage.',
    wasteOrigin: '18 botol PET & 4,5 kg plastik kemasan',
    craftTeam: 'Proyek P5 Gaya Hidup Berkelanjutan',
    dimensions: 'Diameter 38 cm × Tinggi 42 cm',
    image: '/src/assets/images/prod_kursi_ecobrick_1796704398157.jpg',
    stampBadge: 'Ecobrick',
    featured: false,
    soldCount: 29,
    variants: [
      { label: 'Standar Tutup Kayu', price: 145000, stock: 4 },
      { label: 'Bantalan Kanvas Sage', price: 175000, stock: 3 },
    ],
  },
  {
    id: 'kartu-bibit-tanam',
    name: 'Pembatas Buku & Kartu Bibit',
    category: 'Kertas & Alat Tulis',
    shortDesc: 'Kertas daur ulang berisi benih tanaman',
    description:
      'Set pembatas buku dari bubur kertas daur ulang yang disisipi benih kemangi dan bayam hijau. Setelah selesai dipakai, sobek kertasnya, tanam di tanah lembap, dan siram rutin.',
    wasteOrigin: '180 g kertas catatan bekas & benih',
    craftTeam: 'Kader Toga & Pembibitan 248',
    dimensions: 'Set isi 5 lembar (5 cm × 15 cm)',
    svgIllustration: 'kartu-bibit',
    stampBadge: 'Bisa Tanam',
    featured: false,
    soldCount: 109,
    variants: [
      { label: 'Paket 5 Pembatas Buku', price: 12000, stock: 45 },
      { label: 'Paket Kelas (25 Lembar)', price: 50000, stock: 14 },
    ],
  },
  {
    id: 'pupuk-cair-organik',
    name: 'Pupuk Organik Cair (POC)',
    category: 'Kompos & Eco-Enzyme',
    shortDesc: 'Nutrisi cair panen biopori sekolah',
    description:
      'Nutrisi cair pekat hasil panen lubang resapan biopori dan reaktor lindi kompos SMPN 248. Siap pakai dengan pengenceran 1:10 untuk menyuburkan daun dan merangsang pembungaan.',
    wasteOrigin: '2,2 L lindi organik terfermentasi',
    craftTeam: 'Pokja Biopori & Hidroponik 248',
    dimensions: 'Botol HDPE daur ulang tertutup rapat',
    svgIllustration: 'pupuk-cair',
    stampBadge: 'Biopori',
    featured: false,
    soldCount: 71,
    variants: [
      { label: 'Botol 600 ml', price: 18000, stock: 26 },
      { label: 'Jeriken 2 Liter', price: 48000, stock: 9 },
    ],
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
