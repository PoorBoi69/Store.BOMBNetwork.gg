import { Info } from 'lucide-react';
import { useState } from 'react';
import {
  BUNDLE_OPTIONS,
  CRATE_KEYS,
  type BundleSize,
  type CrateId,
  type CrateProduct,
} from '../data/storeCatalog';
import { calculateBundlePrice, formatUsd } from '../utils/storeLogic';
import { VoxelCrateKeyArt } from './VoxelArtwork';

interface CrateKeysSectionProps {
  onAddCrate: (crateId: CrateId, bundleSize: BundleSize) => void;
  onInspectCrate: (crate: CrateProduct, selectedBundle: BundleSize) => void;
}

export function CrateKeysSection({ onAddCrate, onInspectCrate }: CrateKeysSectionProps) {
  const [selectedBundles, setSelectedBundles] = useState<Record<CrateId, BundleSize>>({
    'og-crate': 1,
    'gear-crate': 1,
    'vip-crate': 1,
    'winter-crate': 1,
  });

  const handleSelectBundle = (crateId: CrateId, bundleSize: BundleSize) => {
    setSelectedBundles((prev) => ({ ...prev, [crateId]: bundleSize }));
  };

  return (
    <section id="crates" aria-labelledby="crates-heading" className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 id="crates-heading" className="text-2xl font-bold tracking-tight text-slate-900">
          Crates
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Purchase BoxPVP crate keys to unlock OG, Gear, VIP, and Limited Winter chests at{' '}
          <span className="font-mono text-xs font-semibold text-slate-800">/crates</span>. Click
          the info button on any key to preview full drop odds.
        </p>
        <p className="mt-2 text-xs italic text-slate-500">
          Unopened keys carry over across BoxPVP season resets.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {CRATE_KEYS.map((crate) => {
          const activeBundle = selectedBundles[crate.id];
          const pricing = calculateBundlePrice(crate.basePrice, activeBundle);
          const isLimited = Boolean(crate.limitedLabel);

          return (
            <article
              key={crate.id}
              data-testid={`crate-card-${crate.id}`}
              className={`flex flex-col justify-between rounded-xl border bg-white p-5 text-center transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm ${
                isLimited ? 'border-sky-300' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="flex h-32 items-center justify-center">
                  <VoxelCrateKeyArt crateId={crate.id} />
                </div>

                <p className="mt-2 text-xs font-medium text-slate-500">
                  {crate.realm} <span aria-hidden="true">·</span>{' '}
                  {crate.limitedLabel ? (
                    <span className="font-semibold text-sky-600">{crate.limitedLabel}</span>
                  ) : (
                    <span>Crate Key</span>
                  )}
                </p>

                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {activeBundle}x {crate.name} Key
                </h3>

                <div className="mt-0.5 flex items-baseline justify-center gap-1.5">
                  {pricing.savingsPercent > 0 && (
                    <span className="font-mono text-xs tabular-nums text-slate-400 line-through">
                      {formatUsd(pricing.regularPrice)}
                    </span>
                  )}
                  <span className="font-mono text-sm font-semibold tabular-nums text-slate-700">
                    {formatUsd(pricing.totalPrice)}{' '}
                    <span className="font-sans text-xs font-normal text-slate-500">USD</span>
                  </span>
                </div>

                <p className="mt-2 min-h-[2.75rem] text-xs leading-relaxed text-slate-600">
                  {crate.summary}
                </p>
              </div>

              <div className="mt-4 space-y-3">
                {/* Key Bundle Segmented Control */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Key Bundle</span>
                    <span className="font-mono font-semibold text-[#3B8AF0]">
                      {pricing.savingsPercent > 0 ? `Save ${pricing.savingsPercent}%` : 'Single'}
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label={`Select key bundle for ${crate.name}`}
                    className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1"
                  >
                    {BUNDLE_OPTIONS.map((size) => {
                      const selected = activeBundle === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handleSelectBundle(crate.id, size)}
                          aria-pressed={selected}
                          className={`h-7 rounded-md font-mono text-xs font-semibold tabular-nums whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] ${
                            selected
                              ? 'bg-[#3B8AF0] text-white shadow-xs'
                              : 'text-slate-600 hover:bg-white hover:text-slate-900'
                          }`}
                        >
                          {size}x
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectCrate(crate, activeBundle)}
                    aria-label={`View drops for ${crate.name}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
                  >
                    <Info className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddCrate(crate.id, activeBundle)}
                    aria-label={`Add ${activeBundle}x ${crate.name} keys to cart`}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-[#1DB954] px-4 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#189E47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
