import { ShoppingCart } from 'lucide-react';
import type { StoreCategory } from '../data/storeCatalog';

interface NavbarProps {
  activeCategory: StoreCategory;
  cartItemCount: number;
  onSelectCategory: (category: StoreCategory) => void;
  onOpenCart: () => void;
}

export function Navbar({
  activeCategory,
  cartItemCount,
  onSelectCategory,
  onOpenCart,
}: NavbarProps) {
  const navItems: { id: StoreCategory; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'ranks', label: 'Ranks' },
    { id: 'upgrades', label: 'Rank Upgrades' },
    { id: 'crates-boxpvp', label: 'Crate Keys' },
    { id: 'rules', label: 'Server Rules' },
  ];

  return (
    <header className="border-b border-slate-200 bg-[#F5F8FC]">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            onSelectCategory('home');
          }}
          className="font-display text-2xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] rounded-sm"
        >
          BOMB Network
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-xs font-bold uppercase tracking-wider"
        >
          {navItems.map((item) => {
            const isActive = activeCategory === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategory(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline ${
                  isActive
                    ? 'text-[#EF4444]'
                    : 'text-slate-700 hover:text-[#3B8AF0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartItemCount} items`}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#3B8AF0] px-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-xs transition-colors hover:bg-[#2574DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>Cart</span>
            <span className="font-mono tabular-nums">({cartItemCount})</span>
          </button>
        </div>
      </div>

      {/* Subtle Wave Transition Divider matching MinePeak header */}
      <div className="h-4 w-full overflow-hidden bg-white leading-none">
        <svg
          viewBox="0 0 1440 32"
          preserveAspectRatio="none"
          className="h-full w-full fill-[#F5F8FC]"
          aria-hidden="true"
        >
          <path d="M0,0 L1440,0 L1440,12 C1260,30 1080,2 900,14 C720,26 540,4 360,16 C180,28 90,8 0,14 Z" />
        </svg>
      </div>
    </header>
  );
}
