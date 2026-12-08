import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { formatRupiah, type Product, type ProductVariant } from '../data/genHijauData';
import { ProductArtwork } from './ProductArtwork';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white border border-[#DCE7DC] rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 border border-[#DCE7DC] flex items-center justify-center text-[#111815] hover:bg-[#EFF4EE] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image Column */}
        <div className="md:w-1/2 bg-[#EFF4EE] aspect-[4/3] md:aspect-auto shrink-0 relative">
          <ProductArtwork
            image={product.image}
            svgIllustration={product.svgIllustration}
            alt={product.name}
          />
          <div className="absolute top-4 left-4 w-14 h-14 rounded-full bg-[#156228] text-white text-[10px] font-bold flex items-center justify-center text-center leading-tight p-1.5 shadow-md border-2 border-white/80">
            {product.stampBadge}
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="md:w-1/2 p-6 md:p-7 flex flex-col justify-between overflow-y-auto gap-5">
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#526059]">
              <span className="font-medium text-[#156228]">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.soldCount} terjual</span>
            </div>

            <div>
              <h2
                id="pdp-title"
                className="font-display text-2xl font-bold text-[#111815] leading-snug"
              >
                {product.name}
              </h2>
              <p className="font-mono text-2xl font-bold text-[#E67E22] tabular-nums mt-1.5">
                {formatRupiah(variant.price)}
              </p>
            </div>

            <p className="text-sm text-[#526059] leading-relaxed">
              {product.description}
            </p>

            <div className="border-t border-b border-[#E8EFE8] py-3 space-y-2 text-xs">
              <div className="flex justify-between gap-4">
                <span className="text-[#526059]">Bahan Terolah</span>
                <span className="font-medium text-[#111815] text-right">
                  {product.wasteOrigin}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#526059]">Tim Pembuat</span>
                <span className="font-medium text-[#111815] text-right">
                  {product.craftTeam}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#526059]">Ukuran / Kemasan</span>
                <span className="font-medium text-[#111815] text-right">
                  {product.dimensions}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#111815]">Pilih Varian</span>
                <span className="text-[#526059] tabular-nums">
                  Stok tersedia: {variant.stock} unit
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => {
                  const selected = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => {
                        setSelectedVariantIdx(idx);
                        setQuantity(1);
                      }}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#156228] text-white border-[#156228]'
                          : 'bg-white text-[#111815] border-[#D5E1D5] hover:border-[#156228]'
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-[#D5E1D5] rounded-full h-11 px-1">
              <button
                type="button"
                aria-label="Kurangi jumlah"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-full flex items-center justify-center text-[#111815] hover:text-[#156228] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah"
                onClick={() => setQuantity((q) => Math.min(variant.stock, q + 1))}
                className="w-9 h-full flex items-center justify-center text-[#111815] hover:text-[#156228] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, variant, quantity);
                onClose();
              }}
              className="flex-1 h-11 px-5 bg-[#156228] hover:bg-[#1F8A38] text-white text-sm font-semibold rounded-full inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Beli Sekarang · {formatRupiah(variant.price * quantity)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
