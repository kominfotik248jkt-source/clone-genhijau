import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CATALOG_PRODUCTS,
  DEFAULT_SITE_CONTENT,
  SCHEMA_LIMITS,
  WASTE_STATS_PERIODS,
  type Product,
  type SiteContent,
  type WasteStatsPeriod,
} from '../data/genHijauData';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'kominfotik248jkt@gmail.com';

export interface AdminUserRecord {
  uid: string;
  email: string;
  name: string;
}

function clampStr(val: string, maxLen: number, fallback = ''): string {
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export interface LoadedStoreData {
  products: Product[];
  siteContent: SiteContent;
  wasteStats: WasteStatsPeriod[];
  isSeeded: boolean;
}

export async function fetchPublicStoreData(): Promise<LoadedStoreData> {
  let products: Product[] = [];
  let siteContent: SiteContent = DEFAULT_SITE_CONTENT;
  let wasteStats: WasteStatsPeriod[] = [];
  let hasFirestoreProducts = false;
  let hasFirestoreContent = false;
  let hasFirestoreStats = false;

  try {
    const prodSnap = await getDocs(query(collection(db, 'products'), limit(50)));
    if (!prodSnap.empty) {
      hasFirestoreProducts = true;
      products = prodSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          category: data.category,
          shortDesc: String(data.shortDesc ?? ''),
          description: String(data.description ?? ''),
          wasteOrigin: String(data.wasteOrigin ?? ''),
          craftTeam: String(data.craftTeam ?? ''),
          dimensions: String(data.dimensions ?? ''),
          image: data.image ? String(data.image) : undefined,
          svgIllustration: data.svgIllustration
            ? (String(data.svgIllustration) as Product['svgIllustration'])
            : undefined,
          stampBadge: String(data.stampBadge ?? 'Eco'),
          featured: Boolean(data.featured),
          soldCount: Number(data.soldCount ?? 0),
          variants: Array.isArray(data.variants) ? data.variants : [],
        };
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }

  try {
    const contentSnap = await getDoc(doc(db, 'siteContent', 'main'));
    if (contentSnap.exists()) {
      hasFirestoreContent = true;
      const d = contentSnap.data();
      siteContent = {
        ...DEFAULT_SITE_CONTENT,
        ...d,
        programSteps: Array.isArray(d.programSteps)
          ? d.programSteps
          : DEFAULT_SITE_CONTENT.programSteps,
        galleryItems: Array.isArray(d.galleryItems)
          ? d.galleryItems
          : DEFAULT_SITE_CONTENT.galleryItems,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteContent/main');
  }

  try {
    const statsSnap = await getDocs(query(collection(db, 'wasteStats'), limit(10)));
    if (!statsSnap.empty) {
      hasFirestoreStats = true;
      const order = ['tahun-ajaran', 'semester-ganjil', 'triwulan-akhir'];
      wasteStats = statsSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            label: String(data.label ?? ''),
            timeframe: String(data.timeframe ?? ''),
            totalKg: Number(data.totalKg ?? 0),
            organikKg: Number(data.organikKg ?? 0),
            plastikKg: Number(data.plastikKg ?? 0),
            kertasTekstilKg: Number(data.kertasTekstilKg ?? 0),
            co2ReducedKg: Number(data.co2ReducedKg ?? 0),
            activeClasses: Number(data.activeClasses ?? 24),
            monthly: Array.isArray(data.monthly) ? data.monthly : [],
            streams: Array.isArray(data.streams) ? data.streams : [],
          };
        })
        .sort((a, b) => {
          const idxA = order.indexOf(a.id);
          const idxB = order.indexOf(b.id);
          return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
        });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'wasteStats');
  }

  return {
    products: hasFirestoreProducts ? products : CATALOG_PRODUCTS,
    siteContent: hasFirestoreContent ? siteContent : DEFAULT_SITE_CONTENT,
    wasteStats: hasFirestoreStats ? wasteStats : WASTE_STATS_PERIODS,
    isSeeded: hasFirestoreProducts && hasFirestoreContent && hasFirestoreStats,
  };
}

export async function seedInitialDataToFirestore(uid: string): Promise<void> {
  const batch = writeBatch(db);

  for (const product of CATALOG_PRODUCTS.slice(0, 10)) {
    const payload: Record<string, unknown> = {
      name: clampStr(product.name, SCHEMA_LIMITS.productNameMax),
      category: product.category,
      shortDesc: clampStr(product.shortDesc, SCHEMA_LIMITS.shortDescMax),
      description: clampStr(product.description, SCHEMA_LIMITS.descriptionMax),
      wasteOrigin: clampStr(product.wasteOrigin, SCHEMA_LIMITS.wasteOriginMax),
      craftTeam: clampStr(product.craftTeam, SCHEMA_LIMITS.craftTeamMax),
      dimensions: clampStr(product.dimensions, SCHEMA_LIMITS.dimensionsMax),
      stampBadge: clampStr(product.stampBadge, SCHEMA_LIMITS.stampBadgeMax, 'Eco'),
      featured: Boolean(product.featured),
      soldCount: Math.max(0, Number(product.soldCount) || 0),
      variants: product.variants.slice(0, SCHEMA_LIMITS.variantsMax),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    };
    if (product.image) payload.image = product.image;
    if (product.svgIllustration) payload.svgIllustration = product.svgIllustration;

    batch.set(doc(db, 'products', product.id), payload);
  }

  batch.set(doc(db, 'siteContent', 'main'), {
    ...DEFAULT_SITE_CONTENT,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  for (const stats of WASTE_STATS_PERIODS) {
    batch.set(doc(db, 'wasteStats', stats.id), {
      label: stats.label,
      timeframe: stats.timeframe,
      totalKg: stats.totalKg,
      organikKg: stats.organikKg,
      plastikKg: stats.plastikKg,
      kertasTekstilKg: stats.kertasTekstilKg,
      co2ReducedKg: stats.co2ReducedKg,
      activeClasses: stats.activeClasses,
      monthly: stats.monthly.slice(0, 12),
      streams: stats.streams.slice(0, 6),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}

export async function saveProductToFirestore(
  product: Product,
  uid: string
): Promise<void> {
  const safeId = product.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  const path = `products/${safeId}`;
  const cleanVariants = product.variants
    .slice(0, SCHEMA_LIMITS.variantsMax)
    .map((v) => ({
      label: clampStr(v.label, 60, 'Standar'),
      price: Math.max(0, Math.round(Number(v.price) || 0)),
      stock: Math.max(0, Math.round(Number(v.stock) || 0)),
    }));

  const payload: Record<string, unknown> = {
    name: clampStr(product.name, SCHEMA_LIMITS.productNameMax, 'Produk Baru'),
    category: product.category,
    shortDesc: clampStr(product.shortDesc, SCHEMA_LIMITS.shortDescMax, '-'),
    description: clampStr(product.description, SCHEMA_LIMITS.descriptionMax, '-'),
    wasteOrigin: clampStr(product.wasteOrigin, SCHEMA_LIMITS.wasteOriginMax, '-'),
    craftTeam: clampStr(product.craftTeam, SCHEMA_LIMITS.craftTeamMax, 'Gen Hijau 248'),
    dimensions: clampStr(product.dimensions, SCHEMA_LIMITS.dimensionsMax, '-'),
    stampBadge: clampStr(product.stampBadge, SCHEMA_LIMITS.stampBadgeMax, 'Eco'),
    featured: Boolean(product.featured),
    soldCount: Math.max(0, Math.round(Number(product.soldCount) || 0)),
    variants: cleanVariants.length > 0 ? cleanVariants : [{ label: 'Standar', price: 15000, stock: 10 }],
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  if (product.image && product.image.trim()) {
    payload.image = clampStr(product.image, SCHEMA_LIMITS.imageMax);
  }
  if (product.svgIllustration && product.svgIllustration.trim()) {
    payload.svgIllustration = product.svgIllustration.trim().slice(0, 60);
  }

  try {
    await setDoc(doc(db, 'products', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteContentToFirestore(
  content: SiteContent,
  uid: string
): Promise<void> {
  const path = 'siteContent/main';
  const payload = {
    topTagline: clampStr(content.topTagline, SCHEMA_LIMITS.topTaglineMax, DEFAULT_SITE_CONTENT.topTagline),
    brandPrefix: clampStr(content.brandPrefix, 30, 'GEN'),
    brandAccent: clampStr(content.brandAccent, 30, 'HIJAU'),
    schoolName: clampStr(content.schoolName, SCHEMA_LIMITS.schoolNameMax, DEFAULT_SITE_CONTENT.schoolName),
    heroKicker: clampStr(content.heroKicker, 100, DEFAULT_SITE_CONTENT.heroKicker),
    heroTitle: clampStr(content.heroTitle, SCHEMA_LIMITS.heroTitleMax, DEFAULT_SITE_CONTENT.heroTitle),
    heroQuote: clampStr(content.heroQuote, SCHEMA_LIMITS.heroQuoteMax, DEFAULT_SITE_CONTENT.heroQuote),
    heroImage: clampStr(content.heroImage, SCHEMA_LIMITS.imageMax, DEFAULT_SITE_CONTENT.heroImage),
    heroBadgeLine1: clampStr(content.heroBadgeLine1, 60, DEFAULT_SITE_CONTENT.heroBadgeLine1),
    heroBadgeLine2: clampStr(content.heroBadgeLine2, 60, DEFAULT_SITE_CONTENT.heroBadgeLine2),
    catalogHeadingPrefix: clampStr(content.catalogHeadingPrefix, 40, 'Katalog'),
    catalogHeadingAccent: clampStr(content.catalogHeadingAccent, 40, 'Produk'),
    catalogSubtitle: clampStr(content.catalogSubtitle, 200, DEFAULT_SITE_CONTENT.catalogSubtitle),
    sloganLine1: clampStr(content.sloganLine1, 80, DEFAULT_SITE_CONTENT.sloganLine1),
    sloganLine2: clampStr(content.sloganLine2, 80, DEFAULT_SITE_CONTENT.sloganLine2),
    aboutTitle: clampStr(content.aboutTitle, SCHEMA_LIMITS.aboutTitleMax, DEFAULT_SITE_CONTENT.aboutTitle),
    aboutDescription: clampStr(content.aboutDescription, SCHEMA_LIMITS.aboutDescriptionMax, DEFAULT_SITE_CONTENT.aboutDescription),
    schoolAddress: clampStr(content.schoolAddress, SCHEMA_LIMITS.schoolAddressMax, DEFAULT_SITE_CONTENT.schoolAddress),
    serviceHours: clampStr(content.serviceHours, SCHEMA_LIMITS.serviceHoursMax, DEFAULT_SITE_CONTENT.serviceHours),
    whatsappNumber: clampStr(content.whatsappNumber, SCHEMA_LIMITS.whatsappMax, DEFAULT_SITE_CONTENT.whatsappNumber),
    programSteps: content.programSteps.slice(0, 6).map((s, idx) => ({
      step: clampStr(s.step, 10, `0${idx + 1}`),
      title: clampStr(s.title, 100, 'Langkah Program'),
      desc: clampStr(s.desc, 260, '-'),
    })),
    galleryItems: content.galleryItems.slice(0, 8).map((g) => ({
      title: clampStr(g.title, 120, 'Kegiatan Gen Hijau'),
      caption: clampStr(g.caption, 240, '-'),
      image: clampStr(g.image, SCHEMA_LIMITS.imageMax, DEFAULT_SITE_CONTENT.heroImage),
    })),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, 'siteContent', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveWasteStatsToFirestore(
  stats: WasteStatsPeriod,
  uid: string
): Promise<void> {
  const path = `wasteStats/${stats.id}`;
  const payload = {
    label: clampStr(stats.label, 80, 'Periode Statistik'),
    timeframe: clampStr(stats.timeframe, 120, '-'),
    totalKg: Math.max(0, Number(stats.totalKg) || 0),
    organikKg: Math.max(0, Number(stats.organikKg) || 0),
    plastikKg: Math.max(0, Number(stats.plastikKg) || 0),
    kertasTekstilKg: Math.max(0, Number(stats.kertasTekstilKg) || 0),
    co2ReducedKg: Math.max(0, Number(stats.co2ReducedKg) || 0),
    activeClasses: Math.max(1, Math.min(200, Math.round(Number(stats.activeClasses) || 24))),
    monthly: stats.monthly.slice(0, 12).map((m) => ({
      month: clampStr(m.month, 16, 'Bln'),
      organikKg: Math.max(0, Number(m.organikKg) || 0),
      plastikKg: Math.max(0, Number(m.plastikKg) || 0),
      kertasTekstilKg: Math.max(0, Number(m.kertasTekstilKg) || 0),
    })),
    streams: stats.streams.slice(0, 6).map((s) => ({
      id: clampStr(s.id, 40, 'stream'),
      label: clampStr(s.label, 100, 'Aliran Sampah'),
      weightKg: Math.max(0, Number(s.weightKg) || 0),
      sharePercent: Math.max(0, Math.min(100, Number(s.sharePercent) || 0)),
      outputSummary: clampStr(s.outputSummary, 240, '-'),
      productsCreated: clampStr(s.productsCreated, 140, '-'),
      colorHex: clampStr(s.colorHex, 20, '#156228'),
    })),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, 'wasteStats', stats.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAdminsList(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => ({
      uid: d.id,
      email: String(d.data().email ?? ''),
      name: String(d.data().name ?? ''),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminUser(
  targetUid: string,
  email: string,
  name: string,
  addedByUid: string
): Promise<void> {
  const safeUid = targetUid.trim();
  const path = `admins/${safeUid}`;
  try {
    await setDoc(doc(db, 'admins', safeUid), {
      email: clampStr(email, 160),
      name: clampStr(name, 100, 'Admin Sekolah'),
      addedAt: serverTimestamp(),
      addedBy: addedByUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeAdminUser(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
