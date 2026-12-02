import { useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import {
  ComparisonAndFaqSection,
  ServerRulesSection,
} from './components/ComparisonAndFaqSection';
import { CrateKeysSection } from './components/CrateKeysSection';
import { Footer } from './components/Footer';
import { HomeWelcomeSection } from './components/HomeWelcomeSection';
import { ItemDetailModal, type InspectedItem } from './components/ItemDetailModal';
import { Navbar } from './components/Navbar';
import { RanksSection, RankUpgradesSection } from './components/RanksSection';
import { Sidebar } from './components/Sidebar';
import type {
  BundleSize,
  CrateId,
  RankId,
  StoreCategory,
} from './data/storeCatalog';
import {
  addCrateToCart,
  addRankToCart,
  addRankUpgradeToCart,
  calculateOrderTotals,
  updateCartItemQuantity,
  type CartLineItem,
} from './utils/storeLogic';

const STORAGE_IGN_KEY = 'boxpvp_linked_ign';
const STORAGE_CART_KEY = 'boxpvp_cart_items';

function loadSavedIgn(): string {
  try {
    return window.localStorage.getItem(STORAGE_IGN_KEY) ?? '';
  } catch {
    return '';
  }
}

function loadSavedCart(): CartLineItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartLineItem[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<StoreCategory>('home');
  const [linkedIgn, setLinkedIgn] = useState<string>(() => loadSavedIgn());
  const [cart, setCart] = useState<CartLineItem[]>(() => loadSavedCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<InspectedItem | null>(null);

  useEffect(() => {
    try {
      if (linkedIgn) {
        window.localStorage.setItem(STORAGE_IGN_KEY, linkedIgn);
      } else {
        window.localStorage.removeItem(STORAGE_IGN_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  }, [linkedIgn]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage failures
    }
  }, [cart]);

  const totals = calculateOrderTotals(cart);
  const selectedRankInCart =
    (cart.find((item) => item.kind === 'rank')?.itemId as RankId) ?? null;
  const selectedUpgradeInCart =
    cart.find((item) => item.kind === 'upgrade')?.itemId ?? null;

  const handleAddRank = (rankId: RankId) => {
    setCart((prev) => addRankToCart(prev, rankId));
    setCartOpen(true);
  };

  const handleAddUpgrade = (upgradeId: string) => {
    setCart((prev) => addRankUpgradeToCart(prev, upgradeId));
    setCartOpen(true);
  };

  const handleAddCrate = (crateId: CrateId, bundleSize: BundleSize) => {
    setCart((prev) => addCrateToCart(prev, crateId, bundleSize, 1));
    setCartOpen(true);
  };

  const handleUpdateQuantity = (lineId: string, delta: number) => {
    setCart((prev) => updateCartItemQuantity(prev, lineId, delta));
  };

  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      <Navbar
        activeCategory={activeCategory}
        cartItemCount={totals.itemCount}
        onSelectCategory={setActiveCategory}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <Sidebar
            activeCategory={activeCategory}
            linkedIgn={linkedIgn}
            cartCount={totals.itemCount}
            cartTotal={totals.total}
            onSelectCategory={setActiveCategory}
            onLinkIgn={(ign) => setLinkedIgn(ign)}
            onClearIgn={() => setLinkedIgn('')}
            onOpenCart={() => setCartOpen(true)}
          />

          <div className="min-w-0 flex-1 space-y-10">
            {activeCategory === 'home' && (
              <>
                <HomeWelcomeSection onSelectCategory={setActiveCategory} />
                <RanksSection
                  selectedRankIdInCart={selectedRankInCart}
                  onAddRank={handleAddRank}
                  onInspectRank={(rank) => setInspectedItem({ kind: 'rank', item: rank })}
                  compactHeader
                />
                <CrateKeysSection
                  onAddCrate={handleAddCrate}
                  onInspectCrate={(crate, bundleSize) =>
                    setInspectedItem({ kind: 'crate', item: crate, bundleSize })
                  }
                />
                <ComparisonAndFaqSection />
              </>
            )}

            {activeCategory === 'ranks' && (
              <>
                <RanksSection
                  selectedRankIdInCart={selectedRankInCart}
                  onAddRank={handleAddRank}
                  onInspectRank={(rank) => setInspectedItem({ kind: 'rank', item: rank })}
                />
                <ComparisonAndFaqSection />
              </>
            )}

            {activeCategory === 'upgrades' && (
              <RankUpgradesSection
                selectedUpgradeIdInCart={selectedUpgradeInCart}
                onAddUpgrade={handleAddUpgrade}
              />
            )}

            {activeCategory === 'crates-boxpvp' && (
              <CrateKeysSection
                onAddCrate={handleAddCrate}
                onInspectCrate={(crate, bundleSize) =>
                  setInspectedItem({ kind: 'crate', item: crate, bundleSize })
                }
              />
            )}

            {activeCategory === 'rules' && <ServerRulesSection />}
          </div>
        </div>
      </main>

      <Footer onSelectCategory={setActiveCategory} />

      <ItemDetailModal
        inspected={inspectedItem}
        onClose={() => setInspectedItem(null)}
        onAddRank={handleAddRank}
        onAddCrate={handleAddCrate}
      />

      <CartDrawer
        isOpen={cartOpen}
        cart={cart}
        linkedIgn={linkedIgn}
        onClose={() => setCartOpen(false)}
        onLinkIgn={(ign) => setLinkedIgn(ign)}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}
