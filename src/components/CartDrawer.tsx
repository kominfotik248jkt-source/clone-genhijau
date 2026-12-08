import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { formatRupiah, type Product, type ProductVariant } from '../data/genHijauData';
import { ProductArtwork } from './ProductArtwork';

export interface CartItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  whatsappNumber: string;
  schoolName: string;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantLabel: string, delta: number) => void;
  onRemoveItem: (productId: string, variantLabel: string) => void;
  onClearCart: () => void;
}

interface ConfirmedOrder {
  orderCode: string;
  buyerName: string;
  buyerAffiliation: string;
  buyerPhone: string;
  deliveryMethod: 'pickup' | 'delivery';
  notes: string;
  items: CartItem[];
  totalAmount: number;
}

export function CartDrawer({
  isOpen,
  items,
  whatsappNumber,
  schoolName,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [buyerName, setBuyerName] = useState('');
  const [buyerAffiliation, setBuyerAffiliation] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [notes, setNotes] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0
  );
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !buyerName.trim() || !buyerPhone.trim()) return;

    const randomCode = `GH248-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedOrder({
      orderCode: randomCode,
      buyerName: buyerName.trim(),
      buyerAffiliation: buyerAffiliation.trim() || 'Umum / Wali Murid',
      buyerPhone: buyerPhone.trim(),
      deliveryMethod,
      notes: notes.trim(),
      items: [...items],
      totalAmount: subtotal,
    });
    onClearCart();
  };

  const buildOrderSummaryText = (order: ConfirmedOrder) => {
    const lines = order.items.map(
      (i) =>
        `- ${i.product.name} (${i.variant.label}) x${i.quantity} = ${formatRupiah(
          i.variant.price * i.quantity
        )}`
    );
    return [
      `Halo Tim Gen Hijau ${schoolName},`,
      `Saya ingin mengonfirmasi pesanan *${order.orderCode}*:`,
      ``,
      ...lines,
      ``,
      `Total: *${formatRupiah(order.totalAmount)}*`,
      `Metode: ${
        order.deliveryMethod === 'pickup'
          ? `Ambil di Bank Sampah ${schoolName}`
          : 'Pengiriman Seluruh Indonesia'
      }`,
      `Nama: ${order.buyerName} (${order.buyerAffiliation})`,
      `WhatsApp: ${order.buyerPhone}`,
      order.notes ? `Catatan: ${order.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopySummary = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(buildOrderSummaryText(confirmedOrder));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const cleanWaNumber = whatsappNumber.replace(/[^0-9]/g, '') || '6281202480248';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja Gen Hijau 248"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#DCE7DC] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E8EFE8]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111815]">
              {confirmedOrder ? 'Ringkasan Pesanan' : 'Keranjang Belanja'}
            </h2>
            <p className="text-xs text-[#526059] mt-0.5 tabular-nums">
              {confirmedOrder
                ? `Kode Pesanan ${confirmedOrder.orderCode}`
                : `${totalItems} produk dipilih · Gen Hijau`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (confirmedOrder) setConfirmedOrder(null);
              onClose();
            }}
            aria-label="Tutup keranjang"
            className="w-10 h-10 rounded-full border border-[#DCE7DC] flex items-center justify-center text-[#111815] hover:bg-[#EFF4EE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrder ? (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-[#EFF4EE] border border-[#CBE0CC] space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#156228]">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Pesanan #{confirmedOrder.orderCode} Dicatat</span>
                </div>
                <p className="text-xs text-[#526059] leading-relaxed">
                  Salin ringkasan pesanan di bawah ini atau kirim langsung ke admin koperasi Gen Hijau {schoolName}.
                </p>
              </div>

              <div className="border border-[#E8EFE8] rounded-2xl divide-y divide-[#E8EFE8] text-xs">
                <div className="p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#526059]">Pemesan</span>
                    <span className="font-semibold text-[#111815]">
                      {confirmedOrder.buyerName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#526059]">Kelas / Instansi</span>
                    <span className="font-semibold text-[#111815]">
                      {confirmedOrder.buyerAffiliation}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#526059]">Pengiriman</span>
                    <span className="font-semibold text-[#111815]">
                      {confirmedOrder.deliveryMethod === 'pickup'
                        ? `Ambil di ${schoolName}`
                        : 'Pengiriman Ekspedisi'}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  {confirmedOrder.items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.variant.label}`}
                      className="flex justify-between gap-3"
                    >
                      <span className="text-[#111815]">
                        {item.product.name} ({item.variant.label}) ×{item.quantity}
                      </span>
                      <span className="font-mono font-semibold tabular-nums shrink-0">
                        {formatRupiah(item.variant.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="p-4 flex justify-between items-center bg-[#F4F8F4]">
                  <span className="font-bold text-[#111815]">Total Pembayaran</span>
                  <span className="font-mono text-base font-bold text-[#E67E22] tabular-nums">
                    {formatRupiah(confirmedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="w-full h-11 px-4 border border-[#156228] text-[#156228] hover:bg-[#EFF4EE] text-sm font-semibold rounded-full inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>
                    {copied ? 'Ringkasan Disalin' : 'Salin Ringkasan Pesanan'}
                  </span>
                </button>

                <a
                  href={`https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(
                    buildOrderSummaryText(confirmedOrder)
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 px-4 bg-[#156228] hover:bg-[#1F8A38] text-white text-sm font-semibold rounded-full inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Konfirmasi via WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onClose();
                  }}
                  className="w-full h-10 text-xs font-medium text-[#526059] hover:text-[#111815] cursor-pointer"
                >
                  Kembali ke Katalog
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-12 h-12 rounded-full bg-[#EFF4EE] flex items-center justify-center text-[#156228] mb-4">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#111815]">
                Keranjang masih kosong
              </h3>
              <p className="text-xs text-[#526059] mt-1.5 max-w-xs leading-relaxed">
                Pilih produk kreatif ramah lingkungan hasil karya siswa Gen Hijau {schoolName}.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 bg-[#156228] text-white text-xs font-semibold rounded-full hover:bg-[#1F8A38] transition-colors cursor-pointer"
              >
                Jelajahi Katalog
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="divide-y divide-[#E8EFE8]">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.variant.label}`}
                    className="py-4 first:pt-0 flex gap-3.5"
                  >
                    <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#EFF4EE] shrink-0 border border-[#DCE7DC]">
                      <ProductArtwork
                        image={item.product.image}
                        svgIllustration={item.product.svgIllustration}
                        alt={item.product.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#111815] truncate">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          aria-label={`Hapus ${item.product.name}`}
                          onClick={() =>
                            onRemoveItem(item.product.id, item.variant.label)
                          }
                          className="text-[#526059] hover:text-red-700 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[#526059] mt-0.5">
                        {item.variant.label}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#D5E1D5] rounded-full h-8">
                          <button
                            type="button"
                            aria-label="Kurangi jumlah"
                            onClick={() =>
                              onUpdateQuantity(item.product.id, item.variant.label, -1)
                            }
                            className="w-7 h-full flex items-center justify-center text-[#111815] hover:text-[#156228] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Tambah jumlah"
                            onClick={() =>
                              onUpdateQuantity(item.product.id, item.variant.label, 1)
                            }
                            className="w-7 h-full flex items-center justify-center text-[#111815] hover:text-[#156228] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-bold text-[#E67E22] tabular-nums">
                          {formatRupiah(item.variant.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <form
                id="checkout-form"
                onSubmit={handleSubmitOrder}
                className="pt-4 border-t border-[#E8EFE8] space-y-4"
              >
                <h3 className="text-sm font-bold text-[#111815]">
                  Data Pemesan &amp; Pengiriman
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`py-2 px-3 text-xs font-semibold rounded-full border text-center transition-colors cursor-pointer ${
                      deliveryMethod === 'pickup'
                        ? 'bg-[#156228] border-[#156228] text-white'
                        : 'bg-white border-[#D5E1D5] text-[#526059]'
                    }`}
                  >
                    Ambil di Sekolah
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('delivery')}
                    className={`py-2 px-3 text-xs font-semibold rounded-full border text-center transition-colors cursor-pointer ${
                      deliveryMethod === 'delivery'
                        ? 'bg-[#156228] border-[#156228] text-white'
                        : 'bg-white border-[#D5E1D5] text-[#526059]'
                    }`}
                  >
                    Kirim Ekspedisi
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="buyer-name"
                      className="block text-xs font-medium text-[#111815] mb-1"
                    >
                      Nama Lengkap <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="buyer-name"
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Contoh: Ibu Rina / Ananda Bagas"
                      className="w-full h-10 px-3 text-sm bg-white border border-[#D5E1D5] rounded-xl focus:outline-none focus:border-[#156228]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="buyer-aff"
                        className="block text-xs font-medium text-[#111815] mb-1"
                      >
                        Kelas / Instansi
                      </label>
                      <input
                        id="buyer-aff"
                        type="text"
                        value={buyerAffiliation}
                        onChange={(e) => setBuyerAffiliation(e.target.value)}
                        placeholder="VIII-B / Umum"
                        className="w-full h-10 px-3 text-sm bg-white border border-[#D5E1D5] rounded-xl focus:outline-none focus:border-[#156228]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="buyer-wa"
                        className="block text-xs font-medium text-[#111815] mb-1"
                      >
                        No. WhatsApp <span className="text-red-700">*</span>
                      </label>
                      <input
                        id="buyer-wa"
                        type="tel"
                        required
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="0812..."
                        className="w-full h-10 px-3 text-sm bg-white border border-[#D5E1D5] rounded-xl focus:outline-none focus:border-[#156228]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="buyer-notes"
                      className="block text-xs font-medium text-[#111815] mb-1"
                    >
                      Alamat / Catatan Tambahan
                    </label>
                    <textarea
                      id="buyer-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Alamat pengiriman atau jam pengambilan..."
                      className="w-full p-3 text-sm bg-white border border-[#D5E1D5] rounded-xl focus:outline-none focus:border-[#156228] resize-none"
                    />
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>

        {!confirmedOrder && items.length > 0 && (
          <div className="px-6 py-4 border-t border-[#E8EFE8] bg-[#F4F8F4] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#526059]">Total Estimasi</span>
              <span className="font-mono text-lg font-bold text-[#E67E22] tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              className="w-full h-11 bg-[#156228] hover:bg-[#1F8A38] text-white text-sm font-semibold rounded-full transition-colors cursor-pointer"
            >
              Buat Pesanan Sekarang
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
