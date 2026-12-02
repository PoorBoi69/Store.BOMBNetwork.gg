import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  Loader2,
  Mail,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DISCORD_INVITE, DISCORD_URL, SERVER_IP } from '../data/storeCatalog';
import {
  detectCardBrand,
  formatCardNumberDisplay,
  formatExpiryInput,
  validateAndSanitizePayment,
  type MobileWalletProvider,
  type PaymentMethodId,
  type PaymentSubmission,
  type SanitizedPaymentSummary,
} from '../utils/paymentLogic';
import {
  calculateOrderTotals,
  evaluatePromoCode,
  formatUsd,
  validateCheckoutEmail,
  validateIgn,
  type CartLineItem,
  type OrderReceipt,
} from '../utils/storeLogic';

interface EmailDeliveryState {
  status: 'sent' | 'ethereal' | 'preview';
  provider: 'resend' | 'smtp' | 'ethereal' | 'none';
  recipientEmail: string;
  previewUrl?: string;
  message: string;
}

interface CompletedCheckoutState {
  receipt: OrderReceipt;
  paymentSummary: SanitizedPaymentSummary;
  emailDelivery: EmailDeliveryState;
  receiptHtml: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartLineItem[];
  linkedIgn: string;
  onClose: () => void;
  onLinkIgn: (ign: string) => void;
  onUpdateQuantity: (lineId: string, delta: number) => void;
  onClearCart: () => void;
}

const PAYMENT_OPTIONS: Array<{ id: PaymentMethodId; label: string }> = [
  { id: 'wallet', label: 'JazzCash / EasyPaisa' },
  { id: 'card', label: 'Card' },
  { id: 'paypal', label: 'PayPal' },
  { id: 'upi', label: 'UPI' },
];

export function CartDrawer({
  isOpen,
  cart,
  linkedIgn,
  onClose,
  onLinkIgn,
  onUpdateQuantity,
  onClearCart,
}: CartDrawerProps) {
  const [ignDraft, setIgnDraft] = useState(linkedIgn);
  const [email, setEmail] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('wallet');
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardPin, setCardPin] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');
  const [walletProvider, setWalletProvider] = useState<MobileWalletProvider>('JazzCash');
  const [walletMode, setWalletMode] = useState<'wallet' | 'card'>('wallet');
  const [walletAccountTitle, setWalletAccountTitle] = useState('');
  const [walletRef, setWalletRef] = useState('');
  const [walletMpin, setWalletMpin] = useState('');
  const [walletCardName, setWalletCardName] = useState('');
  const [walletCardNumber, setWalletCardNumber] = useState('');
  const [walletCardExpiry, setWalletCardExpiry] = useState('');
  const [walletCardCvc, setWalletCardCvc] = useState('');
  const [walletCardPin, setWalletCardPin] = useState('');
  const [upiId, setUpiId] = useState('');

  const drawerBodyRef = useRef<HTMLDivElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [errorFieldId, setErrorFieldId] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<CompletedCheckoutState | null>(null);
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  useEffect(() => {
    setIgnDraft(linkedIgn);
  }, [linkedIgn]);

  useEffect(() => {
    if (completedOrder) {
      drawerBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [completedOrder]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totals = calculateOrderTotals(cart, appliedPromo);
  const cardDigits = cardNumber.replace(/\D/g, '');
  const detectedBrand = cardDigits.length >= 1 ? detectCardBrand(cardDigits) : null;
  const walletCardDigits = walletCardNumber.replace(/\D/g, '');
  const detectedWalletBrand =
    walletCardDigits.length >= 1 ? detectCardBrand(walletCardDigits) : null;

  const buildPaymentSubmission = (): PaymentSubmission => {
    if (paymentMethod === 'card') {
      return {
        method: 'card',
        cardholderName,
        cardNumber,
        expiry: cardExpiry,
        cvc: cardCvc,
        pin: cardPin,
      };
    }
    if (paymentMethod === 'paypal') {
      return {
        method: 'paypal',
        paypalEmail,
      };
    }
    if (paymentMethod === 'wallet') {
      if (walletMode === 'card') {
        return {
          method: 'wallet',
          provider: walletProvider,
          walletMode: 'card',
          cardholderName: walletCardName,
          cardNumber: walletCardNumber,
          expiry: walletCardExpiry,
          cvc: walletCardCvc,
          pin: walletCardPin,
        };
      }
      return {
        method: 'wallet',
        provider: walletProvider,
        walletMode: 'wallet',
        accountTitle: walletAccountTitle,
        referenceId: walletRef,
        mpin: walletMpin,
      };
    }
    return {
      method: 'upi',
      upiId,
    };
  };

  const resetSensitivePaymentFields = () => {
    setCardNumber('');
    setCardExpiry('');
    setCardCvc('');
    setCardPin('');
    setWalletMpin('');
    setWalletCardNumber('');
    setWalletCardExpiry('');
    setWalletCardCvc('');
    setWalletCardPin('');
  };

  const handleApplyPromo = (event: FormEvent) => {
    event.preventDefault();
    const evaluation = evaluatePromoCode(promoInput);
    if (!evaluation.normalizedCode) {
      setAppliedPromo('');
      setPromoMessage(null);
      return;
    }
    if (!evaluation.valid) {
      setAppliedPromo('');
      setPromoMessage({
        type: 'err',
        text: evaluation.error ?? 'Invalid promo code.',
      });
      return;
    }
    setAppliedPromo(evaluation.normalizedCode);
    setPromoMessage({
      type: 'ok',
      text: `${evaluation.normalizedCode} applied (${evaluation.label}).`,
    });
  };

  const clearCheckoutError = () => {
    if (checkoutError) setCheckoutError(null);
    if (errorFieldId) setErrorFieldId(null);
  };

  const failValidation = (message: string, fieldId?: string) => {
    setCheckoutError(message);
    setErrorFieldId(fieldId ?? null);
    if (fieldId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(fieldId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.focus();
        }
      });
    }
  };

  const handleCheckout = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (cart.length === 0) {
      failValidation('Your cart is empty.');
      return;
    }

    const ignCheck = validateIgn(linkedIgn || ignDraft);
    if (!ignCheck.valid) {
      failValidation(ignCheck.error ?? 'Enter a valid Minecraft username.', 'checkout-ign-input');
      return;
    }

    const emailCheck = validateCheckoutEmail(email);
    if (!emailCheck.valid) {
      failValidation(emailCheck.error ?? 'Enter a valid receipt email.', 'checkout-email-input');
      return;
    }

    const paymentPayload = buildPaymentSubmission();
    const paymentValidation = validateAndSanitizePayment(paymentPayload);
    if (!paymentValidation.valid) {
      failValidation(paymentValidation.error, paymentValidation.field);
      return;
    }

    if (paymentPayload.method === 'card' && !/^\d{4,6}$/.test(cardPin)) {
      failValidation('Enter your 4 to 6-digit Card PIN.', 'card-pin-input');
      return;
    }
    if (
      paymentPayload.method === 'wallet' &&
      paymentPayload.walletMode === 'card' &&
      !/^\d{4,6}$/.test(walletCardPin)
    ) {
      failValidation(`Enter your 4 to 6-digit ${walletProvider} Card PIN.`, 'wallet-card-pin-input');
      return;
    }

    if (!linkedIgn) {
      onLinkIgn(ignCheck.cleaned);
    }

    clearCheckoutError();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          ign: ignCheck.cleaned,
          email: emailCheck.cleaned,
          promoCode: appliedPromo,
          items: cart.map((item) => ({
            itemId: item.itemId,
            kind: item.kind,
            bundleSize: item.bundleSize,
            quantity: item.quantity,
          })),
          payment: paymentPayload,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | (CompletedCheckoutState & { error?: string })
        | null;

      if (!response.ok || !data?.receipt) {
        failValidation(data?.error ?? 'Unable to process checkout. Please try again.');
        return;
      }

      setCompletedOrder({
        receipt: data.receipt,
        paymentSummary: data.paymentSummary,
        emailDelivery: data.emailDelivery,
        receiptHtml: data.receiptHtml,
      });
      setShowEmailPreview(false);
      resetSensitivePaymentFields();
      onClearCart();
      setPromoInput('');
      setAppliedPromo('');
      setPromoMessage(null);
    } catch {
      failValidation('Network timeout or server error while confirming payment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!completedOrder?.receiptHtml) return;
    const blob = new Blob([completedOrder.receiptHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${completedOrder.receipt.orderId}-receipt.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCloseDrawer = () => {
    setCompletedOrder(null);
    setShowEmailPreview(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart and checkout"
      onClick={handleCloseDrawer}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-[#3B8AF0]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">
              {completedOrder ? 'Payment Done' : `Your Basket (${totals.itemCount})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div ref={drawerBodyRef} className="flex-1 overflow-y-auto px-5 py-5">
          {completedOrder ? (
            <div data-testid="order-receipt" className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2.5 text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold">
                    Payment Done — {completedOrder.receipt.ign}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-xs text-emerald-700">
                  Order ID: {completedOrder.receipt.orderId} <span aria-hidden="true">·</span>{' '}
                  {completedOrder.paymentSummary.maskedDetail}
                </p>
              </div>

              {/* Required Discord Ticket & 14-Day Claim Notice */}
              <div
                data-testid="discord-claim-notice"
                className="rounded-xl border border-amber-300 bg-amber-50 p-4"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Claim Your Order Within 14 Days
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-900">
                  Payment Done! Now create a ticket on Discord with your Username &amp; Receipt. You
                  have only 14 days to claim — otherwise we cannot confirm delivery for your order.
                </p>
                <p className="mt-2 font-mono text-xs text-amber-900">
                  Username: {completedOrder.receipt.ign} · Receipt: {completedOrder.receipt.orderId}
                </p>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#3B8AF0] px-4 text-xs font-bold text-white whitespace-nowrap transition-colors hover:bg-[#2574DA]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  Create Ticket on Discord ({DISCORD_INVITE})
                </a>
              </div>

              {/* Email Receipt Delivery Card */}
              <div
                data-testid="email-delivery-card"
                className="rounded-xl border border-blue-200 bg-blue-50/70 p-4"
              >
                <div className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8AF0]" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#2574DA]">
                      Email Receipt Delivery
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-900 break-all">
                      {completedOrder.emailDelivery.recipientEmail}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {completedOrder.emailDelivery.message}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {completedOrder.emailDelivery.previewUrl && (
                    <a
                      href={completedOrder.emailDelivery.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B8AF0] px-3 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#2574DA]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Open Email Preview
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowEmailPreview((prev) => !prev)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 whitespace-nowrap hover:bg-slate-50 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {showEmailPreview ? 'Hide Email Copy' : 'View Email Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadReceipt}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 whitespace-nowrap hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download Receipt
                  </button>
                </div>

                {showEmailPreview && (
                  <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                    <p className="font-semibold text-slate-900">
                      Subject: BOMB Network Store Receipt — {completedOrder.receipt.orderId} (
                      {completedOrder.receipt.ign})
                    </p>
                    <p className="mt-1 text-slate-500">
                      To: {completedOrder.emailDelivery.recipientEmail}
                    </p>
                    <p className="mt-2 leading-relaxed">
                      Paid{' '}
                      <span className="font-mono font-semibold text-slate-900">
                        {formatUsd(completedOrder.receipt.totals.total)} USD
                      </span>{' '}
                      via {completedOrder.paymentSummary.maskedDetail}. Open a Discord ticket with
                      your username and receipt within 14 days to claim on{' '}
                      <span className="font-mono text-[#3B8AF0]">{SERVER_IP}</span>.
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Purchased Items
                </h3>
                <ul className="mt-3 divide-y divide-slate-200 text-sm">
                  {completedOrder.receipt.items.map((item) => (
                    <li key={item.lineId} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-semibold text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.kind === 'crate'
                            ? `${item.bundleSize * item.quantity}x Keys`
                            : 'Permanent BoxPVP Rank'}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-slate-800">
                        {formatUsd(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                {completedOrder.receipt.totals.discountAmount > 0 && (
                  <div className="mt-2 flex items-center justify-between text-xs text-emerald-700">
                    <span>Promo ({completedOrder.receipt.promoCode})</span>
                    <span className="font-mono tabular-nums">
                      -{formatUsd(completedOrder.receipt.totals.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-sm font-bold">
                  <span className="text-slate-700">Total Paid</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {formatUsd(completedOrder.receipt.totals.total)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  How to Claim Your Order
                </h3>
                <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600">
                  <li>
                    1. Join{' '}
                    <a
                      href={DISCORD_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#3B8AF0] hover:underline"
                    >
                      {DISCORD_INVITE}
                    </a>{' '}
                    and open a support ticket.
                  </li>
                  <li>
                    2. Send your Minecraft username (
                    <span className="font-mono font-semibold text-slate-900">
                      {completedOrder.receipt.ign}
                    </span>
                    ) and your email receipt (
                    <span className="font-mono font-semibold text-slate-900">
                      {completedOrder.receipt.orderId}
                    </span>
                    ).
                  </li>
                  <li>
                    3. Claim within <span className="font-semibold text-slate-900">14 days</span> of
                    payment on <span className="font-mono font-semibold text-[#3B8AF0]">{SERVER_IP}</span>{' '}
                    — after 14 days we cannot confirm delivery.
                  </li>
                </ol>
              </div>

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="h-11 w-full rounded-lg bg-[#3B8AF0] text-sm font-semibold text-white transition-colors hover:bg-[#2574DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingCart className="h-10 w-10 text-slate-300" aria-hidden="true" />
              <h3 className="mt-4 text-base font-bold text-slate-800">Your basket is empty</h3>
              <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                Add a BoxPVP rank (Elite, Master, Legend) or Crate Keys to begin checkout.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Itemized List */}
              <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
                {cart.map((item) => (
                  <li key={item.lineId} className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{item.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.kind === 'crate'
                          ? `BoxPVP · ${item.bundleSize}x Key Pack`
                          : 'BoxPVP · Permanent Rank'}
                      </p>
                      <p className="mt-1 font-mono text-xs font-semibold tabular-nums text-[#3B8AF0]">
                        {formatUsd(item.unitPrice * item.quantity)}
                      </p>
                    </div>

                    {item.kind === 'rank' || item.kind === 'upgrade' ? (
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.lineId, -1)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-red-300 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.lineId, -1)}
                          aria-label={`Decrease quantity for ${item.name} (${item.bundleSize}x)`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.lineId, 1)}
                          aria-label={`Increase quantity for ${item.name} (${item.bundleSize}x)`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              {/* Promo Code Form */}
              <form onSubmit={handleApplyPromo} className="space-y-2">
                <label htmlFor="promo-code-input" className="block text-xs font-semibold text-slate-600">
                  Promo Code (e.g. BOXPVP10)
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoInput}
                    onChange={(event) => setPromoInput(event.target.value)}
                    placeholder="Enter code"
                    className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-lg border border-slate-300 bg-slate-50 px-4 text-xs font-semibold text-slate-800 whitespace-nowrap hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoMessage && (
                  <p
                    className={`text-xs ${
                      promoMessage.type === 'ok' ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {promoMessage.text}
                  </p>
                )}
              </form>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} noValidate className="space-y-4 border-t border-slate-200 pt-5">
                <div>
                  <label htmlFor="checkout-ign-input" className="block text-xs font-semibold text-slate-700">
                    Minecraft Username (BoxPVP Delivery)
                  </label>
                  <input
                    id="checkout-ign-input"
                    type="text"
                    value={linkedIgn || ignDraft}
                    readOnly={Boolean(linkedIgn)}
                    onChange={(event) => {
                      setIgnDraft(event.target.value);
                      clearCheckoutError();
                    }}
                    placeholder="e.g. SulimanPvP"
                    className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none read-only:bg-slate-50 read-only:text-[#3B8AF0] ${
                      errorFieldId === 'checkout-ign-input'
                        ? 'border-red-500 ring-2 ring-red-200'
                        : 'border-slate-300'
                    }`}
                  />
                </div>

                <div>
                  <label htmlFor="checkout-email-input" className="block text-xs font-semibold text-slate-700">
                    Receipt Email (Delivered Immediately)
                  </label>
                  <input
                    id="checkout-email-input"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      clearCheckoutError();
                    }}
                    placeholder="you@example.com"
                    className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                      errorFieldId === 'checkout-email-input'
                        ? 'border-red-500 ring-2 ring-red-200'
                        : 'border-slate-300'
                    }`}
                  />
                </div>

                {/* Payment Method Selector */}
                <div>
                  <span className="block text-xs font-semibold text-slate-700">Payment Method</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {PAYMENT_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(option.id);
                          clearCheckoutError();
                        }}
                        aria-pressed={paymentMethod === option.id}
                        className={`h-9 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          paymentMethod === option.id
                            ? 'border-[#3B8AF0] bg-blue-50 text-[#3B8AF0]'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Method-Specific Payment Details */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                  {paymentMethod === 'card' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <CreditCard className="h-3.5 w-3.5 text-[#3B8AF0]" aria-hidden="true" />
                          Card Details
                        </span>
                        {detectedBrand && (
                          <span className="font-mono text-[11px] font-semibold text-[#3B8AF0]">
                            {detectedBrand}
                          </span>
                        )}
                      </div>

                      <div>
                        <label htmlFor="card-name-input" className="block text-[11px] font-medium text-slate-600">
                          Cardholder Name
                        </label>
                        <input
                          id="card-name-input"
                          type="text"
                          autoComplete="cc-name"
                          value={cardholderName}
                          onChange={(event) => {
                            setCardholderName(event.target.value);
                            clearCheckoutError();
                          }}
                          placeholder="Full name on card"
                          className={`mt-1 h-9 w-full rounded-lg border bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                            errorFieldId === 'card-name-input'
                              ? 'border-red-500 ring-2 ring-red-200'
                              : 'border-slate-300'
                          }`}
                        />
                      </div>

                      <div>
                        <label htmlFor="card-number-input" className="block text-[11px] font-medium text-slate-600">
                          Card Number
                        </label>
                        <input
                          id="card-number-input"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          maxLength={23}
                          value={cardNumber}
                          onChange={(event) => {
                            setCardNumber(formatCardNumberDisplay(event.target.value));
                            clearCheckoutError();
                          }}
                          placeholder="4242 4242 4242 4242"
                          className={`mt-1 h-9 w-full rounded-lg border bg-white px-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                            errorFieldId === 'card-number-input'
                              ? 'border-red-500 ring-2 ring-red-200'
                              : 'border-slate-300'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label htmlFor="card-expiry-input" className="block text-[11px] font-medium text-slate-600">
                            Expiry (MM/YY)
                          </label>
                          <input
                            id="card-expiry-input"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-exp"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(event) => {
                              setCardExpiry(formatExpiryInput(event.target.value));
                              clearCheckoutError();
                            }}
                            placeholder="12/28"
                            className={`mt-1 h-9 w-full rounded-lg border bg-white px-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                              errorFieldId === 'card-expiry-input'
                                ? 'border-red-500 ring-2 ring-red-200'
                                : 'border-slate-300'
                            }`}
                          />
                        </div>
                        <div>
                          <label htmlFor="card-cvc-input" className="block text-[11px] font-medium text-slate-600">
                            CVC
                          </label>
                          <input
                            id="card-cvc-input"
                            type="password"
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            maxLength={4}
                            value={cardCvc}
                            onChange={(event) => {
                              setCardCvc(event.target.value.replace(/\D/g, '').slice(0, 4));
                              clearCheckoutError();
                            }}
                            placeholder="123"
                            className={`mt-1 h-9 w-full rounded-lg border bg-white px-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                              errorFieldId === 'card-cvc-input'
                                ? 'border-red-500 ring-2 ring-red-200'
                                : 'border-slate-300'
                            }`}
                          />
                        </div>
                        <div>
                          <label htmlFor="card-pin-input" className="block text-[11px] font-medium text-slate-600">
                            Card PIN
                          </label>
                          <input
                            id="card-pin-input"
                            type="password"
                            inputMode="numeric"
                            maxLength={6}
                            value={cardPin}
                            onChange={(event) => {
                              setCardPin(event.target.value.replace(/\D/g, '').slice(0, 6));
                              clearCheckoutError();
                            }}
                            placeholder="••••"
                            className={`mt-1 h-9 w-full rounded-lg border bg-white px-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                              errorFieldId === 'card-pin-input'
                                ? 'border-red-500 ring-2 ring-red-200'
                                : 'border-slate-300'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'paypal' && (
                    <div className="space-y-2.5">
                      <span className="block text-xs font-semibold text-slate-700">
                        PayPal Account
                      </span>
                      <div>
                        <label htmlFor="paypal-email-input" className="block text-[11px] font-medium text-slate-600">
                          PayPal Email Address
                        </label>
                        <input
                          id="paypal-email-input"
                          type="email"
                          value={paypalEmail}
                          onChange={(event) => {
                            setPaypalEmail(event.target.value);
                            clearCheckoutError();
                          }}
                          placeholder="buyer@paypal-example.com"
                          className={`mt-1 h-9 w-full rounded-lg border bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                            errorFieldId === 'paypal-email-input'
                              ? 'border-red-500 ring-2 ring-red-200'
                              : 'border-slate-300'
                          }`}
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'wallet' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <Smartphone className="h-3.5 w-3.5 text-[#3B8AF0]" aria-hidden="true" />
                          Mobile Wallet Provider
                        </span>
                        {walletMode === 'card' && detectedWalletBrand && (
                          <span className="font-mono text-[11px] font-semibold text-[#3B8AF0]">
                            {detectedWalletBrand}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {(['JazzCash', 'EasyPaisa'] as const).map((provider) => (
                          <button
                            key={provider}
                            type="button"
                            onClick={() => {
                              setWalletProvider(provider);
                              clearCheckoutError();
                            }}
                            aria-pressed={walletProvider === provider}
                            className={`h-8 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                              walletProvider === provider
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {provider}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-200/70 p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setWalletMode('wallet');
                            clearCheckoutError();
                          }}
                          aria-pressed={walletMode === 'wallet'}
                          className={`h-7 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            walletMode === 'wallet'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Wallet / TID
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setWalletMode('card');
                            clearCheckoutError();
                          }}
                          aria-pressed={walletMode === 'card'}
                          className={`h-7 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            walletMode === 'card'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {walletProvider} Card
                        </button>
                      </div>

                      {walletMode === 'wallet' ? (
                        <>
                          <p className="rounded-lg border border-slate-200 bg-white p-2.5 text-[11px] leading-relaxed text-slate-600">
                            Enter your {walletProvider} account name, transaction reference ID, and
                            MPIN below. After checkout, share your username and email receipt in a
                            Discord ticket within 14 days.
                          </p>

                          <div>
                            <label htmlFor="wallet-name-input" className="block text-[11px] font-medium text-slate-600">
                              Account Holder Name
                            </label>
                            <input
                              id="wallet-name-input"
                              type="text"
                              value={walletAccountTitle}
                              onChange={(event) => {
                                setWalletAccountTitle(event.target.value);
                                clearCheckoutError();
                              }}
                              placeholder="e.g. Suliman Khan"
                              className={`mt-1 h-9 w-full rounded-lg border bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                                errorFieldId === 'wallet-name-input'
                                  ? 'border-red-500 ring-2 ring-red-200'
                                  : 'border-slate-300'
                              }`}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label htmlFor="wallet-ref-input" className="block text-[11px] font-medium text-slate-600">
                                {walletProvider} Reference / TID
                              </label>
                              <input
                                id="wallet-ref-input"
                                type="text"
                                value={walletRef}
                                onChange={(event) => {
                                  setWalletRef(event.target.value);
                                  clearCheckoutError();
                                }}
                                placeholder="e.g. TXN849201"
                                className={`mt-1 h-9 w-full rounded-lg border bg-white px-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                                  errorFieldId === 'wallet-ref-input'
                                    ? 'border-red-500 ring-2 ring-red-200'
                                    : 'border-slate-300'
                                }`}
                              />
                            </div>
                            <div>
                              <label htmlFor="wallet-mpin-input" className="block text-[11px] font-medium text-slate-600">
                                {walletProvider} MPIN (Optional)
                              </label>
                              <input
                                id="wallet-mpin-input"
                                type="password"
                                inputMode="numeric"
                                maxLength={6}
                                value={walletMpin}
                                onChange={(event) => {
                                  setWalletMpin(event.target.value.replace(/\D/g, '').slice(0, 6));
                                  clearCheckoutError();
                                }}
                                placeholder="••••"
                                className={`mt-1 h-9 w-full rounded-lg border bg-white px-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                                  errorFieldId === 'wallet-mpin-input'
                                    ? 'border-red-500 ring-2 ring-red-200'
                                    : 'border-slate-300'
                                }`}
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <label htmlFor="wallet-card-name-input" className="block text-[11px] font-medium text-slate-600">
                              Cardholder Name
                            </label>
                            <input
                              id="wallet-card-name-input"
                              type="text"
                              autoComplete="cc-name"
                              value={walletCardName}
                              onChange={(event) => {
                                setWalletCardName(event.target.value);
                                clearCheckoutError();
                              }}
                              placeholder="Full name on card"
                              className={`mt-1 h-9 w-full rounded-lg border bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                                errorFieldId === 'wallet-card-name-input'
                                  ? 'border-red-500 ring-2 ring-red-200'
                                  : 'border-slate-300'
                              }`}
                            />
                          </div>

                          <div>
                            <label htmlFor="wallet-card-number-input" className="block text-[11px] font-medium text-slate-600">
                              {walletProvider} Card Number
                            </label>
                            <input
                              id="wallet-card-number-input"
                              type="text"
                              inputMode="numeric"
                              autoComplete="cc-number"
                              maxLength={23}
                              value={walletCardNumber}
                              onChange={(event) => {
                                setWalletCardNumber(formatCardNumberDisplay(event.target.value));
                                clearCheckoutError();
                              }}
                              placeholder="4242 4242 4242 4242"
                              className={`mt-1 h-9 w-full rounded-lg border bg-white px-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                                errorFieldId === 'wallet-card-number-input'
                                  ? 'border-red-500 ring-2 ring-red-200'
                                  : 'border-slate-300'
                              }`}
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label htmlFor="wallet-card-expiry-input" className="block text-[11px] font-medium text-slate-600">
                                Expiry (MM/YY)
                              </label>
                              <input
                                id="wallet-card-expiry-input"
                                type="text"
                                inputMode="numeric"
                                autoComplete="cc-exp"
                                maxLength={5}
                                value={walletCardExpiry}
                                onChange={(event) => {
                                  setWalletCardExpiry(formatExpiryInput(event.target.value));
                                  clearCheckoutError();
                                }}
                                placeholder="12/28"
                                className={`mt-1 h-9 w-full rounded-lg border bg-white px-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                                  errorFieldId === 'wallet-card-expiry-input'
                                    ? 'border-red-500 ring-2 ring-red-200'
                                    : 'border-slate-300'
                                }`}
                              />
                            </div>
                            <div>
                              <label htmlFor="wallet-card-cvc-input" className="block text-[11px] font-medium text-slate-600">
                                CVC
                              </label>
                              <input
                                id="wallet-card-cvc-input"
                                type="password"
                                inputMode="numeric"
                                autoComplete="cc-csc"
                                maxLength={4}
                                value={walletCardCvc}
                                onChange={(event) => {
                                  setWalletCardCvc(event.target.value.replace(/\D/g, '').slice(0, 4));
                                  clearCheckoutError();
                                }}
                                placeholder="123"
                                className={`mt-1 h-9 w-full rounded-lg border bg-white px-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                                  errorFieldId === 'wallet-card-cvc-input'
                                    ? 'border-red-500 ring-2 ring-red-200'
                                    : 'border-slate-300'
                                }`}
                              />
                            </div>
                            <div>
                              <label htmlFor="wallet-card-pin-input" className="block text-[11px] font-medium text-slate-600">
                                Card PIN
                              </label>
                              <input
                                id="wallet-card-pin-input"
                                type="password"
                                inputMode="numeric"
                                maxLength={6}
                                value={walletCardPin}
                                onChange={(event) => {
                                  setWalletCardPin(event.target.value.replace(/\D/g, '').slice(0, 6));
                                  clearCheckoutError();
                                }}
                                placeholder="••••"
                                className={`mt-1 h-9 w-full rounded-lg border bg-white px-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                                  errorFieldId === 'wallet-card-pin-input'
                                    ? 'border-red-500 ring-2 ring-red-200'
                                    : 'border-slate-300'
                                }`}
                              />
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {paymentMethod === 'upi' && (
                    <div className="space-y-2.5">
                      <span className="block text-xs font-semibold text-slate-700">
                        Instant UPI Payment
                      </span>
                      <div>
                        <label htmlFor="upi-id-input" className="block text-[11px] font-medium text-slate-600">
                          UPI ID / VPA
                        </label>
                        <input
                          id="upi-id-input"
                          type="text"
                          value={upiId}
                          onChange={(event) => {
                            setUpiId(event.target.value);
                            clearCheckoutError();
                          }}
                          placeholder="player@okaxis"
                          className={`mt-1 h-9 w-full rounded-lg border bg-white px-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B8AF0] focus:outline-none ${
                            errorFieldId === 'upi-id-input'
                              ? 'border-red-500 ring-2 ring-red-200'
                              : 'border-slate-300'
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">{formatUsd(totals.subtotal)}</span>
                  </div>
                  {totals.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount</span>
                      <span className="font-mono tabular-nums">
                        -{formatUsd(totals.discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                    <span>Total</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {formatUsd(totals.total)}
                    </span>
                  </div>
                </div>

                {checkoutError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#1DB954] text-sm font-semibold text-white transition-colors hover:bg-[#189E47] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Confirming Payment &amp; Receipt...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Confirm &amp; Pay {formatUsd(totals.total)}
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
