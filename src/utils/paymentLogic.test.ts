import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEmailReceiptContent,
  detectCardBrand,
  isValidCardExpiry,
  isValidLuhn,
  repriceCartItemsFromCatalog,
  validateAndSanitizePayment,
} from './paymentLogic.ts';
import { buildOrderReceipt } from './storeLogic.ts';

test('Luhn check and brand detection validate cards and mask raw numbers', () => {
  assert.equal(isValidLuhn('4242 4242 4242 4242'), true);
  assert.equal(isValidLuhn('4242 4242 4242 4243'), false);
  assert.equal(detectCardBrand('4242424242424242'), 'Visa');
  assert.equal(detectCardBrand('5500000000000004'), 'Mastercard');

  const refDate = new Date('2026-12-02T10:00:00.000Z');
  assert.equal(isValidCardExpiry('12/26', refDate), true);
  assert.equal(isValidCardExpiry('11/26', refDate), false);
  assert.equal(isValidCardExpiry('13/28', refDate), false);

  const sanitized = validateAndSanitizePayment(
    {
      method: 'card',
      cardholderName: 'Suliman Khan',
      cardNumber: '4242 4242 4242 4242',
      expiry: '12/28',
      cvc: '123',
    },
    refDate
  );
  assert.equal(sanitized.valid, true);
  if (sanitized.valid) {
    assert.equal(sanitized.summary.maskedDetail, 'Visa •••• 4242');
    assert.ok(!sanitized.summary.maskedDetail.includes('42424242'));
  }
});

test('EasyPaisa/JazzCash (wallet and card), PayPal, and UPI validate and mask properly', () => {
  const wallet = validateAndSanitizePayment({
    method: 'wallet',
    provider: 'JazzCash',
    accountTitle: 'Suliman',
    referenceId: 'TXN849201',
    mpin: '1234',
  });
  assert.equal(wallet.valid, true);
  if (wallet.valid) {
    assert.equal(wallet.summary.maskedDetail, 'JazzCash (Suliman)');
  }

  const walletCard = validateAndSanitizePayment(
    {
      method: 'wallet',
      provider: 'JazzCash',
      walletMode: 'card',
      cardholderName: 'Suliman Khan',
      cardNumber: '4242 4242 4242 4242',
      expiry: '12/28',
      cvc: '123',
      pin: '4321',
    },
    new Date('2026-12-02T10:00:00.000Z')
  );
  assert.equal(walletCard.valid, true);
  if (walletCard.valid) {
    assert.equal(walletCard.summary.maskedDetail, 'JazzCash Card •••• 4242');
  }

  const badPin = validateAndSanitizePayment(
    {
      method: 'card',
      cardholderName: 'Suliman Khan',
      cardNumber: '4242 4242 4242 4242',
      expiry: '12/28',
      cvc: '123',
      pin: '12',
    },
    new Date('2026-12-02T10:00:00.000Z')
  );
  assert.equal(badPin.valid, false);

  const badUpi = validateAndSanitizePayment({
    method: 'upi',
    upiId: 'not-valid',
  });
  assert.equal(badUpi.valid, false);

  const goodPaypal = validateAndSanitizePayment({
    method: 'paypal',
    paypalEmail: 'buyer@example.com',
  });
  assert.equal(goodPaypal.valid, true);
});

test('repriceCartItemsFromCatalog uses canonical catalog prices and rejects unknown items', () => {
  const repriced = repriceCartItemsFromCatalog([
    { itemId: 'legend', kind: 'rank', bundleSize: 1, quantity: 1 },
    { itemId: 'winter-crate', kind: 'crate', bundleSize: 5, quantity: 2 },
  ]);
  assert.equal(repriced.valid, true);
  if (repriced.valid) {
    assert.equal(repriced.items[0].unitPrice, 34.99);
    assert.equal(repriced.items[1].unitPrice, 29.71);
  }

  const invalid = repriceCartItemsFromCatalog([
    { itemId: 'coins-pack', kind: 'crate', bundleSize: 1, quantity: 1 },
  ]);
  assert.equal(invalid.valid, false);
});

test('buildEmailReceiptContent escapes HTML entities and includes BombNetwork.mcsh.gg', () => {
  const repriced = repriceCartItemsFromCatalog([
    { itemId: 'elite', kind: 'rank', bundleSize: 1, quantity: 1 },
  ]);
  assert.equal(repriced.valid, true);
  if (!repriced.valid) return;

  const receipt = buildOrderReceipt({
    cart: repriced.items,
    ign: 'Player_1',
    email: 'buyer@example.com',
    paymentMethod: 'Card',
  });
  const emailContent = buildEmailReceiptContent({
    receipt,
    paymentSummary: {
      method: 'card',
      displayLabel: 'Card',
      maskedDetail: 'Visa •••• 4242 <script>',
    },
  });

  assert.ok(emailContent.html.includes('BombNetwork.mcsh.gg'));
  assert.ok(emailContent.html.includes('https://discord.gg/knmm3JDeH'));
  assert.ok(!emailContent.html.includes('<script>'));
  assert.ok(emailContent.html.includes('&lt;script&gt;'));
});
