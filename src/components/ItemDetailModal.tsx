import { X, Check, Terminal } from 'lucide-react';
import { useEffect } from 'react';
import {
  type BundleSize,
  type CrateId,
  type CrateProduct,
  type RankId,
  type RankProduct,
} from '../data/storeCatalog';
import { calculateBundlePrice, formatUsd } from '../utils/storeLogic';
import { VoxelCrateKeyArt, VoxelRankArt } from './VoxelArtwork';

export type InspectedItem =
  | { kind: 'rank'; item: RankProduct }
  | { kind: 'crate'; item: CrateProduct; bundleSize: BundleSize };

interface ItemDetailModalProps {
  inspected: InspectedItem | null;
  onClose: () => void;
  onAddRank: (rankId: RankId) => void;
  onAddCrate: (crateId: CrateId, bundleSize: BundleSize) => void;
}

export function ItemDetailModal({
  inspected,
  onClose,
  onAddRank,
  onAddCrate,
}: ItemDetailModalProps) {
  useEffect(() => {
    if (!inspected) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspected, onClose]);

  if (!inspected) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {inspected.kind === 'rank' ? (
          <div>
            <p className="text-xs font-medium text-slate-500">
              {inspected.item.realm} <span aria-hidden="true">·</span>{' '}
              {inspected.item.durationLabel}
            </p>
            <h3 id="detail-modal-title" className="mt-1 text-2xl font-bold text-slate-900">
              {inspected.item.name} Rank
            </h3>

            <div className="mt-4 flex justify-center rounded-lg border border-slate-200 bg-slate-50 py-4">
              <VoxelRankArt rankId={inspected.item.id} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-center">
              <div>
                <p className="text-xs text-slate-500">Player Vaults</p>
                <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900">
                  {inspected.item.stats.vaultRows}{' '}
                  {inspected.item.stats.vaultRows === 1 ? 'Vault' : 'Vaults'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Mine Boost</p>
                <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#3B8AF0]">
                  {inspected.item.stats.mineBoost}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <h4 className="text-sm font-bold text-slate-900">Included Kit Gear</h4>
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {inspected.item.kitContents.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1DB954]"
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <h4 className="text-sm font-bold text-slate-900">BoxPVP Commands Unlocked</h4>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-slate-700">
                {inspected.item.commands.map((cmd) => (
                  <span key={cmd} className="inline-flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {cmd}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-200 pt-5">
              <div>
                <p className="text-xs text-slate-500">Permanent Price</p>
                <p className="font-mono text-xl font-bold tabular-nums text-slate-900">
                  {formatUsd(inspected.item.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddRank(inspected.item.id);
                  onClose();
                }}
                className="h-11 rounded-lg bg-[#1DB954] px-6 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#189E47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              >
                Add {inspected.item.name} to Cart
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-xs font-medium text-slate-500">
              {inspected.item.realm} <span aria-hidden="true">·</span>{' '}
              {inspected.item.limitedLabel ? `${inspected.item.limitedLabel} Crate` : 'Crate Drop Table'}
            </p>
            <h3 id="detail-modal-title" className="mt-1 text-2xl font-bold text-slate-900">
              {inspected.item.name} Drops
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">{inspected.item.summary}</p>

            <div className="mt-4 flex justify-center rounded-lg border border-slate-200 bg-slate-50 py-3">
              <VoxelCrateKeyArt crateId={inspected.item.id} />
            </div>

            <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <th scope="col" className="px-4 py-2.5 font-semibold">
                      Reward
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">
                      Tier
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                      Chance
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inspected.item.drops.map((drop) => (
                    <tr key={drop.name}>
                      <td className="px-4 py-2.5 text-slate-800">{drop.name}</td>
                      <td className="px-4 py-2.5 text-xs font-semibold text-[#3B8AF0]">
                        {drop.rarity}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-slate-600">
                        {drop.chance}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-200 pt-5">
              <div>
                <p className="text-xs text-slate-500">Selected Bundle ({inspected.bundleSize}x Keys)</p>
                <p className="font-mono text-xl font-bold tabular-nums text-slate-900">
                  {formatUsd(
                    calculateBundlePrice(inspected.item.basePrice, inspected.bundleSize).totalPrice
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddCrate(inspected.item.id, inspected.bundleSize);
                  onClose();
                }}
                className="h-11 rounded-lg bg-[#1DB954] px-6 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#189E47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              >
                Add {inspected.bundleSize}x Keys
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
