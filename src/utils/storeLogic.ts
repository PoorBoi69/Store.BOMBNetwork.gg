import {
  CRATE_KEYS,
  RANKS,
  RANK_UPGRADES,
  type BundleSize,
  type CrateId,
  type RankId,
} from '../data/storeCatalog.ts';

export interface CartLineItem {
  lineId: string;
  itemId: RankId | CrateId | string;
  kind: 'rank' | 'upgrade' | 'crate';
  name: string;
  bundleSize: BundleSize;
  unitPrice: number;
  quantity: number;
}

export interface PromoEvaluation {
  valid: boolean;
  normalizedCode: string;
  discountRate: number;
  label: string;
  error?: string;
}

export interface OrderTotals {
  subtotal: number;
  discountAmount: number;
  total: number;
  itemCount: number;
}

export type ReceiptPaymentMethod = 'Card' | 'PayPal' | 'EasyPaisa' | 'JazzCash' | 'UPI';

export interface OrderReceipt {
  orderId: string;
  createdAtIso: string;
  ign: string;
  email: string;
  paymentMethod: ReceiptPaymentMethod;
  maskedPaymentDetail?: string;
  items: CartLineItem[];
  totals: OrderTotals;
  promoCode: string | null;
  deliveryCommands: string[];
}

const BUNDLE_DISCOUNT_RATES: Record<BundleSize, number> = {
  1: 0,
  3: 0.1,
  5: 0.15,
  10: 0.22,
};

const VALID_PROMO_CODES: Record<string, { rate: number; label: string }> = {
  BOXPVP10: { rate: 0.1, label: '10% BoxPVP Launch Discount' },
  WINTER15: { rate: 0.15, label: '15% Winter Season Discount' },
};

export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatUsd(amount: number): string {
  return `$${roundCurrency(amount).toFixed(2)}`;
}

export function validateIgn(rawIgn: string): { valid: boolean; cleaned: string; error?: string } {
  const cleaned = rawIgn.trim();
  if (!cleaned) {
    return { valid: false, cleaned: '', error: 'Enter your Minecraft username before continuing.' };
  }
  if (cleaned.length < 3 || cleaned.length > 16) {
    return {
      valid: false,
      cleaned,
      error: 'Minecraft username must be between 3 and 16 characters.',
    };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'Minecraft username can only contain letters, numbers, and underscores.',
    };
  }
  return { valid: true, cleaned };
}

export function validateCheckoutEmail(rawEmail: string): { valid: boolean; cleaned: string; error?: string } {
  const cleaned = rawEmail.trim();
  if (!cleaned) {
    return { valid: false, cleaned: '', error: 'Receipt email is required.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    return { valid: false, cleaned, error: 'Enter a valid email address for your receipt.' };
  }
  return { valid: true, cleaned };
}

export function calculateBundlePrice(basePrice: number, bundleSize: BundleSize): {
  totalPrice: number;
  regularPrice: number;
  savingsPercent: number;
} {
  const regularPrice = roundCurrency(basePrice * bundleSize);
  const discountRate = BUNDLE_DISCOUNT_RATES[bundleSize];
  const totalPrice = roundCurrency(regularPrice * (1 - discountRate));
  return {
    totalPrice,
    regularPrice,
    savingsPercent: Math.round(discountRate * 100),
  };
}

export function addRankToCart(cart: CartLineItem[], rankId: RankId): CartLineItem[] {
  const rank = RANKS.find((entry) => entry.id === rankId);
  if (!rank) {
    return cart;
  }
  const lineId = `rank:${rank.id}`;
  const withoutRanksOrUpgrades = cart.filter(
    (item) => item.kind !== 'rank' && item.kind !== 'upgrade'
  );
  return [
    {
      lineId,
      itemId: rank.id,
      kind: 'rank',
      name: `${rank.name} Rank`,
      bundleSize: 1,
      unitPrice: rank.price,
      quantity: 1,
    },
    ...withoutRanksOrUpgrades,
  ];
}

export function addRankUpgradeToCart(cart: CartLineItem[], upgradeId: string): CartLineItem[] {
  const upgrade = RANK_UPGRADES.find((entry) => entry.id === upgradeId);
  if (!upgrade) {
    return cart;
  }
  const lineId = `upgrade:${upgrade.id}`;
  const withoutRanksOrUpgrades = cart.filter(
    (item) => item.kind !== 'rank' && item.kind !== 'upgrade'
  );
  return [
    {
      lineId,
      itemId: upgrade.id,
      kind: 'upgrade',
      name: `Upgrade: ${upgrade.name}`,
      bundleSize: 1,
      unitPrice: upgrade.price,
      quantity: 1,
    },
    ...withoutRanksOrUpgrades,
  ];
}

export function addCrateToCart(
  cart: CartLineItem[],
  crateId: CrateId,
  bundleSize: BundleSize = 1,
  quantity: number = 1
): CartLineItem[] {
  const crate = CRATE_KEYS.find((entry) => entry.id === crateId);
  if (!crate || quantity <= 0) {
    return cart;
  }
  const { totalPrice } = calculateBundlePrice(crate.basePrice, bundleSize);
  const lineId = `crate:${crate.id}:${bundleSize}`;
  const existing = cart.find((item) => item.lineId === lineId);
  if (existing) {
    return cart.map((item) =>
      item.lineId === lineId ? { ...item, quantity: item.quantity + quantity } : item
    );
  }
  return [
    ...cart,
    {
      lineId,
      itemId: crate.id,
      kind: 'crate',
      name: `${crate.name} Key`,
      bundleSize,
      unitPrice: totalPrice,
      quantity,
    },
  ];
}

export function updateCartItemQuantity(
  cart: CartLineItem[],
  lineId: string,
  delta: number
): CartLineItem[] {
  return cart
    .map((item) => {
      if (item.lineId !== lineId) {
        return item;
      }
      if (item.kind === 'rank' || item.kind === 'upgrade') {
        return delta < 0 ? { ...item, quantity: 0 } : item;
      }
      return { ...item, quantity: Math.max(0, item.quantity + delta) };
    })
    .filter((item) => item.quantity > 0);
}

export function evaluatePromoCode(rawCode: string): PromoEvaluation {
  const normalizedCode = rawCode.trim().toUpperCase();
  if (!normalizedCode) {
    return { valid: false, normalizedCode: '', discountRate: 0, label: '' };
  }
  const match = VALID_PROMO_CODES[normalizedCode];
  if (!match) {
    return {
      valid: false,
      normalizedCode,
      discountRate: 0,
      label: '',
      error: `Promo code "${normalizedCode}" is not active. Try BOXPVP10 or WINTER15.`,
    };
  }
  return {
    valid: true,
    normalizedCode,
    discountRate: match.rate,
    label: match.label,
  };
}

export function calculateOrderTotals(cart: CartLineItem[], promoCode: string = ''): OrderTotals {
  const subtotal = roundCurrency(
    cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );
  const promo = evaluatePromoCode(promoCode);
  const discountAmount = promo.valid ? roundCurrency(subtotal * promo.discountRate) : 0;
  const total = roundCurrency(Math.max(0, subtotal - discountAmount));
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return {
    subtotal,
    discountAmount,
    total,
    itemCount,
  };
}

export function buildOrderReceipt(params: {
  cart: CartLineItem[];
  ign: string;
  email: string;
  paymentMethod: ReceiptPaymentMethod;
  maskedPaymentDetail?: string;
  promoCode?: string;
  now?: Date;
}): OrderReceipt {
  const now = params.now ?? new Date();
  const totals = calculateOrderTotals(params.cart, params.promoCode ?? '');
  const promo = evaluatePromoCode(params.promoCode ?? '');
  const orderNumber = Math.floor(100000 + ((now.getTime() % 899999) + params.ign.length * 137) % 899999);

  const deliveryCommands = params.cart.map((item) => {
    if (item.kind === 'rank' || item.kind === 'upgrade') {
      return `/lp user ${params.ign} parent set ${item.itemId} server=boxpvp`;
    }
    const totalKeys = item.bundleSize * item.quantity;
    return `/crate key give ${params.ign} ${item.itemId} ${totalKeys} --realm=boxpvp`;
  });

  return {
    orderId: `BPVP-${orderNumber}`,
    createdAtIso: now.toISOString(),
    ign: params.ign,
    email: params.email,
    paymentMethod: params.paymentMethod,
    ...(params.maskedPaymentDetail ? { maskedPaymentDetail: params.maskedPaymentDetail } : {}),
    items: params.cart.map((item) => ({ ...item })),
    totals,
    promoCode: promo.valid ? promo.normalizedCode : null,
    deliveryCommands,
  };
}
