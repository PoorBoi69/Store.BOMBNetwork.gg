import { Info } from 'lucide-react';
import {
  RANKS,
  RANK_UPGRADES,
  type RankId,
  type RankProduct,
} from '../data/storeCatalog';
import { formatUsd } from '../utils/storeLogic';
import { VoxelRankArt } from './VoxelArtwork';

interface RanksSectionProps {
  selectedRankIdInCart: RankId | null;
  onAddRank: (rankId: RankId) => void;
  onInspectRank: (rank: RankProduct) => void;
  compactHeader?: boolean;
}

export function RanksSection({
  selectedRankIdInCart,
  onAddRank,
  onInspectRank,
  compactHeader = false,
}: RanksSectionProps) {
  return (
    <section id="ranks" aria-labelledby="ranks-heading" className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 id="ranks-heading" className="text-2xl font-bold tracking-tight text-slate-900">
          {compactHeader ? 'BoxPVP Ranks' : 'Ranks'}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Strictly three permanent BoxPVP ranks — Elite, Master, and Legend. Players with ranks
          unlock daily arena kits, faster mine haste, and expanded Player Vaults.
        </p>
        <p className="mt-2 text-xs italic text-slate-500">
          These items carry over across BoxPVP resets.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {RANKS.map((rank) => {
          const isInCart = selectedRankIdInCart === rank.id;
          return (
            <article
              key={rank.id}
              data-testid={`rank-card-${rank.id}`}
              className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-5 text-center transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div className="flex h-32 items-center justify-center">
                <VoxelRankArt rankId={rank.id} />
              </div>

              <p className="mt-2 text-xs font-medium text-slate-500">
                {rank.realm} <span aria-hidden="true">·</span> {rank.durationLabel}
              </p>

              <h3 className="mt-1 text-lg font-bold text-slate-900">{rank.name}</h3>

              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-700">
                {formatUsd(rank.price)} <span className="font-sans text-xs font-normal text-slate-500">USD</span>
              </p>

              <p className="mt-2 min-h-[2.5rem] text-xs leading-relaxed text-slate-600">
                {rank.summary}
              </p>

              <div className="mt-4 flex w-full items-center gap-2">
                <button
                  type="button"
                  onClick={() => onInspectRank(rank)}
                  aria-label={`View perks for ${rank.name} rank`}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
                >
                  <Info className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onAddRank(rank.id)}
                  aria-label={
                    isInCart ? `${rank.name} rank is in cart` : `Add ${rank.name} rank to cart`
                  }
                  className={`inline-flex h-10 flex-1 items-center justify-center rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${
                    isInCart
                      ? 'bg-emerald-700 text-white'
                      : 'bg-[#1DB954] text-white hover:bg-[#189E47]'
                  }`}
                >
                  {isInCart ? 'In Cart' : 'Add to Cart'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

interface RankUpgradesSectionProps {
  selectedUpgradeIdInCart: string | null;
  onAddUpgrade: (upgradeId: string) => void;
}

export function RankUpgradesSection({
  selectedUpgradeIdInCart,
  onAddUpgrade,
}: RankUpgradesSectionProps) {
  return (
    <section aria-labelledby="upgrades-heading" className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 id="upgrades-heading" className="text-2xl font-bold tracking-tight text-slate-900">
          Rank Upgrades
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Already own Elite or Master on BoxPVP? Upgrade directly to the next rank by paying only
          the tier price difference.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {RANK_UPGRADES.map((upgrade) => {
          const isInCart = selectedUpgradeIdInCart === upgrade.id;
          return (
            <article
              key={upgrade.id}
              data-testid={`upgrade-card-${upgrade.id}`}
              className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-5 text-center transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div className="flex h-32 items-center justify-center">
                <VoxelRankArt rankId={upgrade.toRank} />
              </div>

              <p className="mt-2 text-xs font-medium text-slate-500">
                {upgrade.realm} <span aria-hidden="true">·</span> Tier Upgrade
              </p>

              <h3 className="mt-1 text-lg font-bold text-slate-900">{upgrade.name}</h3>

              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-700">
                {formatUsd(upgrade.price)}{' '}
                <span className="font-sans text-xs font-normal text-slate-500">USD</span>
              </p>

              <p className="mt-2 min-h-[2.5rem] text-xs leading-relaxed text-slate-600">
                {upgrade.summary}
              </p>

              <button
                type="button"
                onClick={() => onAddUpgrade(upgrade.id)}
                className={`mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${
                  isInCart
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#1DB954] text-white hover:bg-[#189E47]'
                }`}
              >
                {isInCart ? 'In Cart' : 'Add to Cart'}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
