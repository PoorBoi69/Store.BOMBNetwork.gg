import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPARISON_ROWS, CRATE_KEYS, RANKS, RANK_UPGRADES } from '../data/storeCatalog';
import {
  addCrateToCart,
  addRankToCart,
  addRankUpgradeToCart,
  buildOrderReceipt,
  calculateBundlePrice,
  calculateOrderTotals,
  evaluatePromoCode,
  updateCartItemQuantity,
  validateIgn,
} from './storeLogic';

test('catalog strictly enforces only Elite, Master, Legend ranks (1/2/3 vaults), 4 crates, and no coins', () => {
  assert.deepEqual(
    RANKS.map((r) => r.name),
    ['Elite', 'Master', 'Legend']
  );
  assert.deepEqual(
    RANKS.map((r) => r.stats.vaultRows),
    [1, 2, 3]
  );
  const featureNames = COMPARISON_ROWS.map((row) => row.feature);
  assert.deepEqual(featureNames, ['BoxPVP Chat Tag', 'Player Vaults (/pv)', 'Box Mine Haste']);
  assert.deepEqual(
    CRATE_KEYS.map((c) => c.name),
    ['OG Crate', 'Gear Crate', 'VIP Crate', 'Winter Crate']
  );
  assert.equal(CRATE_KEYS.find((c) => c.id === 'winter-crate')?.limitedLabel, 'Limited');
  assert.ok(RANKS.every((r) => r.realm === 'BoxPVP'));
  assert.ok(CRATE_KEYS.every((c) => c.realm === 'BoxPVP'));
  assert.equal(RANK_UPGRADES.length, 3);
});

test('validateIgn accepts valid Minecraft names and rejects invalid input', () => {
  assert.equal(validateIgn('Suliman_99').valid, true);
  assert.equal(validateIgn('  Alex  ').cleaned, 'Alex');
  assert.equal(validateIgn('').valid, false);
  assert.equal(validateIgn('ab').valid, false);
  assert.equal(validateIgn('bad name!').valid, false);
});

test('adding a second rank or upgrade replaces the previous lifetime rank cleanly', () => {
  let cart = addRankToCart([], 'elite');
  assert.equal(cart.length, 1);
  assert.equal(cart[0].itemId, 'elite');

  cart = addRankToCart(cart, 'legend');
  assert.equal(cart.length, 1);
  assert.equal(cart[0].itemId, 'legend');
  assert.equal(cart[0].quantity, 1);

  cart = addRankUpgradeToCart(cart, 'master-to-legend');
  assert.equal(cart.length, 1);
  assert.equal(cart[0].kind, 'upgrade');
  assert.equal(cart[0].unitPrice, 15.0);
});

test('crate key bundles apply expected volume savings and merge quantities', () => {
  const fivePack = calculateBundlePrice(6.99, 5);
  assert.equal(fivePack.savingsPercent, 15);
  assert.equal(fivePack.totalPrice, 29.71);

  let cart = addCrateToCart([], 'winter-crate', 5, 1);
  cart = addCrateToCart(cart, 'winter-crate', 5, 2);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 3);

  cart = updateCartItemQuantity(cart, cart[0].lineId, -1);
  assert.equal(cart[0].quantity, 2);
});

test('promo code discount and order receipt generation calculate accurately', () => {
  let cart = addRankToCart([], 'master');
  cart = addCrateToCart(cart, 'og-crate', 1, 2);

  assert.equal(evaluatePromoCode('INVALID').valid, false);
  assert.equal(evaluatePromoCode('boxpvp10').valid, true);

  const totals = calculateOrderTotals(cart, 'BOXPVP10');
  assert.equal(totals.subtotal, 25.97);
  assert.equal(totals.discountAmount, 2.6);
  assert.equal(totals.total, 23.37);

  const receipt = buildOrderReceipt({
    cart,
    ign: 'SulimanPvP',
    email: 'player@example.com',
    paymentMethod: 'Card',
    promoCode: 'BOXPVP10',
    now: new Date('2026-12-02T10:00:00.000Z'),
  });

  assert.match(receipt.orderId, /^BPVP-\d{6}$/);
  assert.equal(receipt.deliveryCommands.length, 2);
});
