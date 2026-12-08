import { useEffect, useState } from 'react';
import type { WasteStatsPeriod } from '../data/genHijauData';

interface WasteStatsSectionProps {
  periods: WasteStatsPeriod[];
}

export function WasteStatsSection({ periods }: WasteStatsSectionProps) {
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>(
    periods[0]?.id ?? 'tahun-ajaran'
  );
  const [hoveredMonthIndex, setHoveredMonthIndex] = useState<number | null>(null);

  useEffect(() => {
    if (periods.length > 0 && !periods.some((p) => p.id === selectedPeriodId)) {
      setSelectedPeriodId(periods[0].id);
    }
  }, [periods, selectedPeriodId]);

  const period = periods.find((p) => p.id === selectedPeriodId) ?? periods[0];

  if (!period) return null;

  const maxMonthlyTotal = Math.max(
    ...period.monthly.map((m) => m.organikKg + m.plastikKg + m.kertasTekstilKg),
    1
  );
  const chartCeiling = Math.ceil(maxMonthlyTotal / 20) * 20;

  const activeMonth =
    hoveredMonthIndex !== null
      ? period.monthly[hoveredMonthIndex]
      : period.monthly[period.monthly.length - 1];
  const activeMonthTotal = activeMonth
    ? activeMonth.organikKg + activeMonth.plastikKg + activeMonth.kertasTekstilKg
    : 0;

  return (
    <section id="statistik" className="py-14 md:py-20 bg-[#F4F8F4] border-b border-[#DCE7DC]">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-8 border-b border-[#DCE7DC]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#156228] mb-1.5">
              Statistik Bank Sampah · {period.timeframe}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111815]">
              Statistik Sampah <span className="text-[#E67E22]">Berhasil Diolah</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Pilih periode statistik sampah"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#DCE7DC] rounded-xl self-start lg:self-auto"
          >
            {periods.map((item) => {
              const isActive = item.id === period.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedPeriodId(item.id);
                    setHoveredMonthIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#156228] ${
                    isActive
                      ? 'bg-[#156228] text-white shadow-xs'
                      : 'text-[#4A5A4E] hover:text-[#156228]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-8">
          <div className="bg-white border border-[#DCE7DC] rounded-2xl p-5 shadow-xs">
            <div className="text-xs font-medium text-[#526059]">Total Sampah Terolah</div>
            <div className="font-mono text-2xl md:text-3xl font-bold text-[#156228] tabular-nums mt-1.5">
              {period.totalKg.toLocaleString('id-ID')} kg
            </div>
            <div className="text-xs text-[#526059] mt-1">
              Dari {period.activeClasses} kelas SMPN 248
            </div>
          </div>

          <div className="bg-white border border-[#DCE7DC] rounded-2xl p-5 shadow-xs">
            <div className="text-xs font-medium text-[#526059]">Organik &amp; Kompos</div>
            <div className="font-mono text-2xl md:text-3xl font-bold text-[#111815] tabular-nums mt-1.5">
              {period.organikKg.toLocaleString('id-ID')} kg
            </div>
            <div className="text-xs text-[#526059] mt-1">
              Kompos, POC &amp; eco-enzyme
            </div>
          </div>

          <div className="bg-white border border-[#DCE7DC] rounded-2xl p-5 shadow-xs">
            <div className="text-xs font-medium text-[#526059]">Plastik &amp; Ecobrick</div>
            <div className="font-mono text-2xl md:text-3xl font-bold text-[#111815] tabular-nums mt-1.5">
              {period.plastikKg.toLocaleString('id-ID')} kg
            </div>
            <div className="text-xs text-[#526059] mt-1">
              Ecobrick, pot &amp; anyaman
            </div>
          </div>

          <div className="bg-white border border-[#DCE7DC] rounded-2xl p-5 shadow-xs">
            <div className="text-xs font-medium text-[#526059]">Kertas &amp; Tekstil</div>
            <div className="font-mono text-2xl md:text-3xl font-bold text-[#E67E22] tabular-nums mt-1.5">
              {period.kertasTekstilKg.toLocaleString('id-ID')} kg
            </div>
            <div className="text-xs text-[#526059] mt-1">
              Buku catatan eco &amp; totebag
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-start">
          <div className="lg:col-span-7 bg-white border border-[#DCE7DC] rounded-2xl p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#E8EFE8]">
              <div>
                <h3 className="text-base font-bold text-[#111815]">
                  Volume Sampah Terolah per Bulan
                </h3>
                <p className="text-xs text-[#526059] mt-0.5">
                  Arahkan kursor atau ketuk batang grafik untuk rincian bulanan
                </p>
              </div>
              {activeMonth && (
                <div className="text-left sm:text-right">
                  <div className="text-xs text-[#526059]">Bulan {activeMonth.month}</div>
                  <div className="font-mono text-lg font-bold text-[#156228] tabular-nums">
                    {activeMonthTotal} kg terolah
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-4 pb-3 text-xs text-[#526059]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-xs bg-[#156228]" aria-hidden="true" />
                <span>Organik ({activeMonth?.organikKg ?? 0} kg)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-xs bg-[#258B3F]" aria-hidden="true" />
                <span>Plastik ({activeMonth?.plastikKg ?? 0} kg)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-xs bg-[#E67E22]" aria-hidden="true" />
                <span>Kertas &amp; Tekstil ({activeMonth?.kertasTekstilKg ?? 0} kg)</span>
              </div>
            </div>

            <div className="relative pt-3">
              <div className="flex items-end justify-between gap-2 sm:gap-3 h-52 border-b border-[#D5E1D5] pb-2">
                {period.monthly.map((row, idx) => {
                  const total = row.organikKg + row.plastikKg + row.kertasTekstilKg;
                  const heightPercent = Math.max((total / chartCeiling) * 100, 8);
                  const orgShare = total > 0 ? (row.organikKg / total) * 100 : 0;
                  const plaShare = total > 0 ? (row.plastikKg / total) * 100 : 0;
                  const kerShare = total > 0 ? (row.kertasTekstilKg / total) * 100 : 0;
                  const isSelected =
                    hoveredMonthIndex === idx ||
                    (hoveredMonthIndex === null && idx === period.monthly.length - 1);

                  return (
                    <button
                      key={`${row.month}-${idx}`}
                      type="button"
                      onMouseEnter={() => setHoveredMonthIndex(idx)}
                      onFocus={() => setHoveredMonthIndex(idx)}
                      onClick={() => setHoveredMonthIndex(idx)}
                      aria-label={`Bulan ${row.month}: total ${total} kilogram`}
                      className="group flex-1 h-full flex flex-col justify-end items-center focus:outline-none cursor-pointer"
                    >
                      <span
                        className={`font-mono text-[11px] tabular-nums mb-1.5 transition-opacity ${
                          isSelected
                            ? 'text-[#111815] font-bold opacity-100'
                            : 'text-[#526059] opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {total}
                      </span>
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[34px] rounded-t-md overflow-hidden flex flex-col-reverse transition-transform duration-150 ${
                          isSelected
                            ? 'ring-2 ring-[#156228] ring-offset-2 ring-offset-white'
                            : 'opacity-85 group-hover:opacity-100'
                        }`}
                      >
                        <div style={{ height: `${orgShare}%` }} className="w-full bg-[#156228]" />
                        <div style={{ height: `${plaShare}%` }} className="w-full bg-[#258B3F]" />
                        <div style={{ height: `${kerShare}%` }} className="w-full bg-[#E67E22]" />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 sm:gap-3 pt-2.5">
                {period.monthly.map((row, idx) => {
                  const isSelected =
                    hoveredMonthIndex === idx ||
                    (hoveredMonthIndex === null && idx === period.monthly.length - 1);
                  return (
                    <div
                      key={`${row.month}-lbl-${idx}`}
                      className={`flex-1 text-center text-xs tabular-nums ${
                        isSelected ? 'font-bold text-[#156228]' : 'text-[#526059]'
                      }`}
                    >
                      {row.month}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E8EFE8] flex flex-wrap items-center justify-between gap-4 text-xs text-[#526059]">
              <span>
                Estimasi pengurangan emisi:{' '}
                <strong className="font-mono text-[#156228] tabular-nums">
                  {period.co2ReducedKg.toLocaleString('id-ID')} kg CO₂e
                </strong>
              </span>
              <span>Sumber data: Pencatatan Mingguan Bank Sampah SMPN 248 Jakarta</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col divide-y divide-[#E8EFE8] border border-[#DCE7DC] rounded-2xl bg-white px-6 shadow-xs">
            <div className="py-5">
              <h3 className="text-base font-bold text-[#111815]">
                Konversi Pilahan Menjadi Produk
              </h3>
              <p className="text-xs text-[#526059] mt-1">
                Rincian sampah terpilah dan produk bernilai guna yang dihasilkan siswa.
              </p>
            </div>

            {period.streams.map((stream) => (
              <div key={stream.id} className="py-5 space-y-2.5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-semibold text-[#111815]">{stream.label}</span>
                  <span className="font-mono text-sm font-bold text-[#156228] tabular-nums whitespace-nowrap shrink-0">
                    {stream.weightKg.toLocaleString('id-ID')} kg ({stream.sharePercent}%)
                  </span>
                </div>

                <div className="w-full h-2.5 bg-[#EFF4EE] rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${stream.sharePercent}%`,
                      backgroundColor: stream.colorHex,
                    }}
                    className="h-full rounded-full transition-all duration-300"
                  />
                </div>

                <p className="text-xs text-[#526059] leading-relaxed">{stream.outputSummary}</p>
                <div className="text-xs font-medium text-[#111815]">
                  Output:{' '}
                  <span className="text-[#156228] font-semibold">
                    {stream.productsCreated}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
