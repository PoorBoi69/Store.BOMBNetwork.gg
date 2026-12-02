import type { StoreCategory } from '../data/storeCatalog';

interface HomeWelcomeSectionProps {
  onSelectCategory: (category: StoreCategory) => void;
}

export function HomeWelcomeSection({ onSelectCategory }: HomeWelcomeSectionProps) {
  return (
    <article className="space-y-5 border-b border-slate-200 pb-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Welcome to the BOMB Network Store!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Select a category from the sidebar or browse our featured BoxPVP ranks and crate keys
          below. Thank you for supporting our server!
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectCategory('ranks')}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#3B8AF0] px-4 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#2574DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 cursor-pointer"
          >
            Browse Ranks
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('crates-boxpvp')}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
          >
            Browse Crates
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Delivery Information</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            After payment, create a ticket on Discord with your Minecraft username and email receipt
            within 14 days to confirm and receive delivery.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900">No Coins Economy</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            We never sell Coin packs. All currency is earned in the BoxPVP arena—only Elite,
            Master, Legend ranks and 4 crate keys are sold here.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900">Refund Policy</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            All BoxPVP purchases are final. Chargebacks or disputes result in permanent suspension
            from the BoxPVP network.
          </p>
        </div>
      </div>
    </article>
  );
}
