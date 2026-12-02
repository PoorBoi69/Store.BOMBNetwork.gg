import { ArrowRight, ShoppingCart } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  RECENT_PAYMENTS,
  type StoreCategory,
} from '../data/storeCatalog';
import { formatUsd, validateIgn } from '../utils/storeLogic';
import { MinecraftHeadAvatar } from './VoxelArtwork';

interface SidebarProps {
  activeCategory: StoreCategory;
  linkedIgn: string;
  cartCount: number;
  cartTotal: number;
  onSelectCategory: (category: StoreCategory) => void;
  onLinkIgn: (ign: string) => void;
  onClearIgn: () => void;
  onOpenCart: () => void;
}

const SIDEBAR_CATEGORIES: { id: StoreCategory; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'ranks', label: 'Ranks' },
  { id: 'upgrades', label: 'Rank Upgrades' },
  { id: 'crates-boxpvp', label: 'Crates' },
  { id: 'rules', label: 'Server Rules' },
];

export function Sidebar({
  activeCategory,
  linkedIgn,
  cartCount,
  cartTotal,
  onSelectCategory,
  onLinkIgn,
  onClearIgn,
  onOpenCart,
}: SidebarProps) {
  const [ignInput, setIgnInput] = useState(linkedIgn);
  const [ignError, setIgnError] = useState<string | null>(null);

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    const check = validateIgn(ignInput);
    if (!check.valid) {
      setIgnError(check.error ?? 'Enter a valid Minecraft username.');
      return;
    }
    setIgnError(null);
    onLinkIgn(check.cleaned);
    setIgnInput(check.cleaned);
  };

  return (
    <aside className="w-full space-y-6 lg:w-[270px] lg:shrink-0">
      {/* MinePeak Signature Blue Sidebar Card */}
      <div className="overflow-hidden rounded-xl bg-[#3B8AF0] text-white shadow-sm">
        {/* Top Player Login / Basket Status */}
        <div className="border-b border-white/15 p-4">
          {linkedIgn ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="flex min-w-0 items-center gap-3 text-left hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md"
                >
                  <MinecraftHeadAvatar size={42} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">Your Basket</p>
                    <p className="truncate text-xs text-blue-100 font-mono tabular-nums">
                      {cartCount === 0
                        ? 'Empty'
                        : `${cartCount} item${cartCount > 1 ? 's' : ''} · ${formatUsd(cartTotal)}`}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={onOpenCart}
                  aria-label="Open basket"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/90 hover:bg-white/15 cursor-pointer"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#2C78DC] px-3 py-1.5 text-xs">
                <span className="truncate font-mono font-medium text-white">{linkedIgn}</span>
                <button
                  type="button"
                  onClick={() => {
                    setIgnInput(linkedIgn);
                    onClearIgn();
                  }}
                  className="ml-2 shrink-0 font-semibold text-blue-100 underline-offset-2 hover:text-white hover:underline cursor-pointer"
                >
                  Switch
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLogin} noValidate className="space-y-2.5">
              <label htmlFor="sidebar-ign-input" className="sr-only">
                Enter your username
              </label>
              <input
                id="sidebar-ign-input"
                type="text"
                value={ignInput}
                onChange={(event) => {
                  setIgnInput(event.target.value);
                  if (ignError) setIgnError(null);
                }}
                placeholder="Enter your username"
                maxLength={16}
                className="h-10 w-full rounded-lg bg-[#529BF5] px-3 text-center text-sm font-medium text-white placeholder:text-blue-100/90 focus:bg-[#4992ED] focus:outline-none focus:ring-2 focus:ring-white/60"
              />
              <button
                type="submit"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#529BF5] px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#61A5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                <span>Login</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {ignError && (
                <p role="alert" className="text-center text-xs font-medium text-amber-100">
                  {ignError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Category Navigation (Zero Coins, BoxPVP instead of Survival Ops) */}
        <div className="py-2">
          <p className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-blue-100/80">
            Select a category
          </p>
          <nav aria-label="Store categories" className="flex flex-col">
            {SIDEBAR_CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onSelectCategory(category.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white ${
                    isActive
                      ? 'bg-[#569DF5] font-semibold text-white'
                      : 'text-blue-50 hover:bg-[#4992ED]'
                  }`}
                >
                  <span>{category.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Recent Payments Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-bold text-slate-900">Recent Payments</h2>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {RECENT_PAYMENTS.map((entry) => (
            <div
              key={entry.id}
              title={`${entry.username} · ${entry.itemName}`}
              className="flex flex-col items-center"
            >
              <MinecraftHeadAvatar
                skinPrimary={entry.skinPrimary}
                skinHair={entry.skinHair}
                skinEye={entry.skinEye}
                size={38}
              />
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-xs text-slate-500">
          Latest BoxPVP rank &amp; crate key deliveries.
        </p>
      </div>
    </aside>
  );
}
