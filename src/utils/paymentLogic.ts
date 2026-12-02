import {
  CRATE_KEYS,
  DISCORD_URL,
  RANKS,
  RANK_UPGRADES,
  SERVER_IP,
  type BundleSize,
  type CrateId,
  type RankId,
} from '../data/storeCatalog.ts';
import {
  calculateBundlePrice,
  calculateOrderTotals,
  evaluatePromoCode,
  formatUsd,
  type CartLineItem,
  type OrderReceipt,
} from './storeLogic.ts';

export type PaymentMethodId = 'card' | 'paypal' | 'wallet' | 'upi';
export type MobileWalletProvider = 'EasyPaisa' | 'JazzCash';

export interface CardPaymentInput {
  method: 'card';
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
  pin?: string;
}

export interface PaypalPaymentInput {
  method: 'paypal';
  paypalEmail: string;
}

export type WalletPaymentInput =
  | {
      method: 'wallet';
      provider: MobileWalletProvider;
      walletMode?: 'wallet';
      accountTitle: string;
      referenceId: string;
      mpin?: string;
    }
  | {
      method: 'wallet';
      provider: MobileWalletProvider;
      walletMode: 'card';
      cardholderName: string;
      cardNumber: string;
      expiry: string;
      cvc: string;
      pin?: string;
    };

export interface UpiPaymentInput {
  method: 'upi';
  upiId: string;
}

export type PaymentSubmission =
  | CardPaymentInput
  | PaypalPaymentInput
  | WalletPaymentInput
  | UpiPaymentInput;

export interface SanitizedPaymentSummary {
  method: PaymentMethodId;
  displayLabel: string;
  maskedDetail: string;
}

export interface CheckoutItemRequest {
  itemId: string;
  kind: 'rank' | 'upgrade' | 'crate';
  bundleSize: BundleSize;
  quantity: number;
}

export function detectCardBrand(digits: string): string {
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  if (/^6(?:011|5)/.test(digits)) return 'Discover';
  return 'Card';
}

export function isValidLuhn(rawDigits: string): boolean {
  const digits = rawDigits.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function formatCardNumberDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidCardExpiry(expiry: string, referenceDate: Date = new Date()): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const currentYear = referenceDate.getUTCFullYear();
  const currentMonth = referenceDate.getUTCMonth() + 1;
  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  return true;
}

export function validateAndSanitizePayment(
  input: PaymentSubmission,
  referenceDate: Date = new Date()
): { valid: true; summary: SanitizedPaymentSummary } | { valid: false; error: string; field?: string } {
  if (!input || typeof input !== 'object') {
    return { valid: false, error: 'Select a valid payment method.' };
  }

  if (input.method === 'card') {
    const name = String(input.cardholderName ?? '').trim();
    if (name.length < 2) {
      return {
        valid: false,
        field: 'card-name-input',
        error: 'Enter the cardholder name as shown on your card.',
      };
    }
    const digits = String(input.cardNumber ?? '').replace(/\D/g, '');
    if (!isValidLuhn(digits)) {
      return {
        valid: false,
        field: 'card-number-input',
        error: 'Enter a valid 13–19 digit card number.',
      };
    }
    if (!isValidCardExpiry(String(input.expiry ?? ''), referenceDate)) {
      return {
        valid: false,
        field: 'card-expiry-input',
        error: 'Enter a valid future expiry date (MM/YY).',
      };
    }
    const brand = detectCardBrand(digits);
    const cvcDigits = String(input.cvc ?? '').replace(/\D/g, '');
    const expectedCvcLen = brand === 'Amex' ? 4 : 3;
    if (cvcDigits.length !== expectedCvcLen) {
      return {
        valid: false,
        field: 'card-cvc-input',
        error: `Enter a valid ${expectedCvcLen}-digit CVC security code.`,
      };
    }
    if (input.pin !== undefined && String(input.pin).trim() !== '') {
      const pinDigits = String(input.pin).replace(/\D/g, '');
      if (!/^\d{4,6}$/.test(pinDigits)) {
        return {
          valid: false,
          field: 'card-pin-input',
          error: 'Enter a valid 4 to 6-digit Card PIN.',
        };
      }
    }
    const last4 = digits.slice(-4);
    return {
      valid: true,
      summary: {
        method: 'card',
        displayLabel: 'Card',
        maskedDetail: `${brand} •••• ${last4}`,
      },
    };
  }

  if (input.method === 'paypal') {
    const email = String(input.paypalEmail ?? '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return {
        valid: false,
        field: 'paypal-email-input',
        error: 'Enter a valid PayPal account email address.',
      };
    }
    return {
      valid: true,
      summary: {
        method: 'paypal',
        displayLabel: 'PayPal',
        maskedDetail: `PayPal (${email})`,
      },
    };
  }

  if (input.method === 'wallet') {
    const provider = input.provider === 'JazzCash' ? 'JazzCash' : input.provider === 'EasyPaisa' ? 'EasyPaisa' : null;
    if (!provider) {
      return { valid: false, error: 'Choose JazzCash or EasyPaisa.' };
    }
    if (input.walletMode === 'card') {
      const name = String(input.cardholderName ?? '').trim();
      if (name.length < 2) {
        return {
          valid: false,
          field: 'wallet-card-name-input',
          error: `Enter the cardholder name on your ${provider} card.`,
        };
      }
      const digits = String(input.cardNumber ?? '').replace(/\D/g, '');
      if (!isValidLuhn(digits)) {
        return {
          valid: false,
          field: 'wallet-card-number-input',
          error: `Enter a valid 13–19 digit ${provider} card number.`,
        };
      }
      if (!isValidCardExpiry(String(input.expiry ?? ''), referenceDate)) {
        return {
          valid: false,
          field: 'wallet-card-expiry-input',
          error: 'Enter a valid future expiry date (MM/YY).',
        };
      }
      const brand = detectCardBrand(digits);
      const cvcDigits = String(input.cvc ?? '').replace(/\D/g, '');
      const expectedCvcLen = brand === 'Amex' ? 4 : 3;
      if (cvcDigits.length !== expectedCvcLen) {
        return {
          valid: false,
          field: 'wallet-card-cvc-input',
          error: `Enter a valid ${expectedCvcLen}-digit CVC security code.`,
        };
      }
      if (input.pin !== undefined && String(input.pin).trim() !== '') {
        const pinDigits = String(input.pin).replace(/\D/g, '');
        if (!/^\d{4,6}$/.test(pinDigits)) {
          return {
            valid: false,
            field: 'wallet-card-pin-input',
            error: `Enter a valid 4 to 6-digit ${provider} Card PIN.`,
          };
        }
      }
      const last4 = digits.slice(-4);
      return {
        valid: true,
        summary: {
          method: 'wallet',
          displayLabel: provider,
          maskedDetail: `${provider} Card •••• ${last4}`,
        },
      };
    }

    const title = String(input.accountTitle ?? '').trim();
    if (title.length < 2) {
      return {
        valid: false,
        field: 'wallet-name-input',
        error: 'Enter the mobile wallet account holder name.',
      };
    }
    const rawRef = String(input.referenceId ?? '').replace(/[\s-]/g, '').trim();
    if (!/^[a-zA-Z0-9+]{6,32}$/.test(rawRef)) {
      return {
        valid: false,
        field: 'wallet-ref-input',
        error: 'Enter a valid transaction reference ID (at least 6 characters).',
      };
    }
    if (input.mpin !== undefined && String(input.mpin).trim() !== '') {
      const mpinDigits = String(input.mpin).replace(/\D/g, '');
      if (!/^\d{4,6}$/.test(mpinDigits)) {
        return {
          valid: false,
          field: 'wallet-mpin-input',
          error: `Enter a valid 4 to 6-digit ${provider} MPIN.`,
        };
      }
    }
    return {
      valid: true,
      summary: {
        method: 'wallet',
        displayLabel: provider,
        maskedDetail: `${provider} (${title})`,
      },
    };
  }

  if (input.method === 'upi') {
    const upiId = String(input.upiId ?? '').trim();
    if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/.test(upiId)) {
      return {
        valid: false,
        field: 'upi-id-input',
        error: 'Enter a valid UPI ID (e.g. player@okaxis).',
      };
    }
    return {
      valid: true,
      summary: {
        method: 'upi',
        displayLabel: 'UPI',
        maskedDetail: `UPI (${upiId})`,
      },
    };
  }

  return { valid: false, error: 'Unsupported payment method.' };
}

export function repriceCartItemsFromCatalog(
  requests: CheckoutItemRequest[]
): { valid: true; items: CartLineItem[] } | { valid: false; error: string } {
  if (!Array.isArray(requests) || requests.length === 0) {
    return { valid: false, error: 'Your basket is empty.' };
  }
  if (requests.length > 20) {
    return { valid: false, error: 'Too many line items in a single order.' };
  }

  const repriced: CartLineItem[] = [];
  let rankOrUpgradeCount = 0;

  for (const req of requests) {
    const quantity = Number(req.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return { valid: false, error: 'Item quantity must be between 1 and 50.' };
    }

    if (req.kind === 'rank') {
      const rank = RANKS.find((r) => r.id === (req.itemId as RankId));
      if (!rank || quantity !== 1) {
        return { valid: false, error: 'Invalid BoxPVP rank selection.' };
      }
      rankOrUpgradeCount += 1;
      repriced.push({
        lineId: `rank:${rank.id}`,
        itemId: rank.id,
        kind: 'rank',
        name: `${rank.name} Rank`,
        bundleSize: 1,
        unitPrice: rank.price,
        quantity: 1,
      });
    } else if (req.kind === 'upgrade') {
      const upgrade = RANK_UPGRADES.find((u) => u.id === req.itemId);
      if (!upgrade || quantity !== 1) {
        return { valid: false, error: 'Invalid rank upgrade selection.' };
      }
      rankOrUpgradeCount += 1;
      repriced.push({
        lineId: `upgrade:${upgrade.id}`,
        itemId: upgrade.id,
        kind: 'upgrade',
        name: `Upgrade: ${upgrade.name}`,
        bundleSize: 1,
        unitPrice: upgrade.price,
        quantity: 1,
      });
    } else if (req.kind === 'crate') {
      const crate = CRATE_KEYS.find((c) => c.id === (req.itemId as CrateId));
      const allowedBundle: BundleSize | null =
        req.bundleSize === 1 || req.bundleSize === 3 || req.bundleSize === 5 || req.bundleSize === 10
          ? req.bundleSize
          : null;
      if (!crate || !allowedBundle) {
        return { valid: false, error: 'Invalid BoxPVP crate key bundle.' };
      }
      const { totalPrice } = calculateBundlePrice(crate.basePrice, allowedBundle);
      repriced.push({
        lineId: `crate:${crate.id}:${allowedBundle}`,
        itemId: crate.id,
        kind: 'crate',
        name: `${crate.name} Key`,
        bundleSize: allowedBundle,
        unitPrice: totalPrice,
        quantity,
      });
    } else {
      return { valid: false, error: 'Unknown item type.' };
    }
  }

  if (rankOrUpgradeCount > 1) {
    return { valid: false, error: 'Only one rank or rank upgrade can be purchased per order.' };
  }

  return { valid: true, items: repriced };
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildEmailReceiptContent(params: {
  receipt: OrderReceipt;
  paymentSummary: SanitizedPaymentSummary;
}): { subject: string; text: string; html: string } {
  const { receipt, paymentSummary } = params;
  const subject = `BOMB Network Store Receipt — ${receipt.orderId} (${receipt.ign})`;

  const itemLinesText = receipt.items
    .map((item) => {
      const detail =
        item.kind === 'crate' ? `${item.bundleSize * item.quantity}x Keys` : 'Permanent BoxPVP Rank';
      return `- ${item.name} (${detail}): ${formatUsd(item.unitPrice * item.quantity)}`;
    })
    .join('\n');

  const text = [
    `BOMB Network Official Store — Payment Receipt`,
    `Order ID: ${receipt.orderId}`,
    `Date: ${receipt.createdAtIso}`,
    `Minecraft IGN: ${receipt.ign}`,
    `Receipt Email: ${receipt.email}`,
    `Payment Method: ${paymentSummary.maskedDetail}`,
    ``,
    `Items:`,
    itemLinesText,
    ``,
    `Subtotal: ${formatUsd(receipt.totals.subtotal)}`,
    receipt.totals.discountAmount > 0
      ? `Discount (${receipt.promoCode ?? ''}): -${formatUsd(receipt.totals.discountAmount)}`
      : null,
    `Total Paid: ${formatUsd(receipt.totals.total)} USD`,
    ``,
    `How to Claim (14-Day Limit):`,
    `1. Payment Done! Now create a ticket on Discord (${DISCORD_URL}) with your Minecraft Username (${receipt.ign}) and this Receipt (${receipt.orderId}).`,
    `2. You have only 14 days to claim — otherwise we cannot confirm delivery for your order.`,
    `3. Server IP: ${SERVER_IP}`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const itemRowsHtml = receipt.items
    .map((item) => {
      const detail =
        item.kind === 'crate' ? `${item.bundleSize * item.quantity}x Keys` : 'Permanent BoxPVP Rank';
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;">
            <strong>${escapeHtml(item.name)}</strong><br/>
            <span style="color:#64748b;font-size:12px;">${escapeHtml(detail)}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;color:#0f172a;font-size:14px;">
            ${escapeHtml(formatUsd(item.unitPrice * item.quantity))}
          </td>
        </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#f4f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#3B8AF0;padding:20px 24px;color:#ffffff;">
          <div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;">BOMB Network Official Store</div>
          <div style="font-size:13px;color:#dbeafe;margin-top:4px;">Payment Receipt &amp; Discord Claim Instructions</div>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#334155;">
            Payment Done! Now create a ticket on Discord with your Minecraft Username and this Receipt. You have only <strong>14 days</strong> to claim — otherwise we cannot confirm delivery for your order.
          </p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin-bottom:20px;font-size:13px;">
            <tr><td style="padding:3px 0;color:#64748b;">Order ID</td><td style="padding:3px 0;text-align:right;font-family:monospace;font-weight:700;color:#0f172a;">${escapeHtml(receipt.orderId)}</td></tr>
            <tr><td style="padding:3px 0;color:#64748b;">Minecraft IGN</td><td style="padding:3px 0;text-align:right;font-family:monospace;font-weight:700;color:#0f172a;">${escapeHtml(receipt.ign)}</td></tr>
            <tr><td style="padding:3px 0;color:#64748b;">Payment Method</td><td style="padding:3px 0;text-align:right;color:#0f172a;">${escapeHtml(paymentSummary.maskedDetail)}</td></tr>
          </table>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            ${itemRowsHtml}
            <tr>
              <td style="padding:12px 0 4px;color:#64748b;font-size:13px;">Subtotal</td>
              <td style="padding:12px 0 4px;text-align:right;font-family:monospace;font-size:13px;color:#334155;">${escapeHtml(formatUsd(receipt.totals.subtotal))}</td>
            </tr>
            ${
              receipt.totals.discountAmount > 0
                ? `<tr>
                    <td style="padding:4px 0;color:#15803d;font-size:13px;">Discount (${escapeHtml(receipt.promoCode ?? '')})</td>
                    <td style="padding:4px 0;text-align:right;font-family:monospace;font-size:13px;color:#15803d;">-${escapeHtml(formatUsd(receipt.totals.discountAmount))}</td>
                  </tr>`
                : ''
            }
            <tr>
              <td style="padding:10px 0 0;border-top:1px solid #e2e8f0;font-weight:700;font-size:15px;">Total Paid</td>
              <td style="padding:10px 0 0;border-top:1px solid #e2e8f0;text-align:right;font-family:monospace;font-weight:700;font-size:15px;color:#0f172a;">${escapeHtml(formatUsd(receipt.totals.total))} USD</td>
            </tr>
          </table>
          <div style="margin-top:20px;padding:14px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:12px;line-height:1.6;color:#78350f;">
            <strong>14-Day Claim Notice:</strong> Open a ticket on Discord with your username and receipt within 14 days to confirm delivery.<br/>
            <strong>Server IP:</strong> <span style="font-family:monospace;color:#0f172a;">${escapeHtml(SERVER_IP)}</span><br/>
            <strong>Discord Ticket Link:</strong> <a href="${escapeHtml(DISCORD_URL)}" style="color:#3B8AF0;">${escapeHtml(DISCORD_URL)}</a>
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

export function verifyServerTotals(items: CartLineItem[], promoCode: string): ReturnType<typeof calculateOrderTotals> {
  return calculateOrderTotals(items, promoCode);
}

export { evaluatePromoCode };
