import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import {
  buildEmailReceiptContent,
  repriceCartItemsFromCatalog,
  validateAndSanitizePayment,
  type CheckoutItemRequest,
  type PaymentSubmission,
} from './src/utils/paymentLogic.ts';
import {
  buildOrderReceipt,
  evaluatePromoCode,
  validateCheckoutEmail,
  validateIgn,
  type ReceiptPaymentMethod,
} from './src/utils/storeLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

export interface EmailDeliveryResult {
  status: 'sent' | 'ethereal' | 'preview';
  provider: 'resend' | 'smtp' | 'ethereal' | 'none';
  recipientEmail: string;
  previewUrl?: string;
  message: string;
}

function getConfiguredEmailProvider(): 'resend' | 'smtp' | 'preview' {
  if (process.env.RESEND_API_KEY?.trim()) {
    return 'resend';
  }
  if (
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    return 'smtp';
  }
  return 'preview';
}

function mapDisplayLabelToReceiptMethod(label: string): ReceiptPaymentMethod {
  if (
    label === 'Card' ||
    label === 'PayPal' ||
    label === 'EasyPaisa' ||
    label === 'JazzCash' ||
    label === 'UPI'
  ) {
    return label;
  }
  return 'Card';
}

async function sendOrderReceiptEmail(params: {
  recipientEmail: string;
  subject: string;
  text: string;
  html: string;
}): Promise<EmailDeliveryResult> {
  const { recipientEmail, subject, text, html } = params;
  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  if (resendApiKey) {
    try {
      const fromAddress =
        process.env.EMAIL_FROM?.trim() || 'BOMB Network Store <onboarding@resend.dev>';
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipientEmail],
          subject,
          html,
          text,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (response.ok) {
        return {
          status: 'sent',
          provider: 'resend',
          recipientEmail,
          message: `Official receipt sent to ${recipientEmail}.`,
        };
      }

      const errorText = await response.text().catch(() => '');
      console.warn(
        `[checkout-email] Resend returned HTTP ${response.status}: ${errorText.slice(0, 180)}`
      );
      return {
        status: 'preview',
        provider: 'resend',
        recipientEmail,
        message: `Order confirmed, but Resend declined delivery for ${recipientEmail}. Verify your sender domain in EMAIL_FROM or download your receipt below.`,
      };
    } catch (error) {
      console.warn('[checkout-email] Resend request failed:', (error as Error).message);
      return {
        status: 'preview',
        provider: 'resend',
        recipientEmail,
        message: `Order confirmed, but inbox delivery timed out. You can download your receipt below.`,
      };
    }
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const port = Number(process.env.SMTP_PORT) || 587;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure: port === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        connectionTimeout: 6000,
        greetingTimeout: 6000,
      });

      await transporter.sendMail({
        from: process.env.EMAIL_FROM?.trim() || smtpUser,
        to: recipientEmail,
        subject,
        text,
        html,
      });

      return {
        status: 'sent',
        provider: 'smtp',
        recipientEmail,
        message: `Official receipt sent to ${recipientEmail}.`,
      };
    } catch (error) {
      console.warn('[checkout-email] SMTP send failed:', (error as Error).message);
      return {
        status: 'preview',
        provider: 'smtp',
        recipientEmail,
        message: `Order confirmed, but SMTP delivery failed. Verify SMTP settings in Secrets or download your receipt below.`,
      };
    }
  }

  // Fallback when no production email secret is configured: reuse cached Ethereal test account quickly
  try {
    if (!cachedEtherealAccountPromise) {
      cachedEtherealAccountPromise = Promise.race([
        nodemailer.createTestAccount(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Ethereal timeout')), 2200)
        ),
      ]).catch((err) => {
        cachedEtherealAccountPromise = null;
        throw err;
      });
    }

    const testAccount = await cachedEtherealAccountPromise;

    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
      connectionTimeout: 2200,
      greetingTimeout: 2200,
      socketTimeout: 2500,
    });

    const info = await Promise.race([
      transporter.sendMail({
        from: '"BOMB Network Official Store" <store@bombnetwork.mcsh.gg>',
        to: recipientEmail,
        subject,
        text,
        html,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Ethereal send timeout')), 2500)
      ),
    ]);

    const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
    if (previewUrl) {
      return {
        status: 'ethereal',
        provider: 'ethereal',
        recipientEmail,
        previewUrl,
        message: `Test preview receipt created for ${recipientEmail} (not sent to real inbox until RESEND_API_KEY or SMTP secrets are added).`,
      };
    }
  } catch {
    // Expected when outbound SMTP is unavailable or times out in sandboxed environments
  }

  return {
    status: 'preview',
    provider: 'none',
    recipientEmail,
    message: `Receipt generated for ${recipientEmail}. Add RESEND_API_KEY or SMTP settings in Secrets to send directly to customer inboxes.`,
  };
}

let cachedEtherealAccountPromise: Promise<
  Awaited<ReturnType<typeof nodemailer.createTestAccount>>
> | null = null;

export async function createServerApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, emailProvider: getConfiguredEmailProvider() });
  });

  app.get('/api/payment-config', (_req: Request, res: Response) => {
    res.json({
      emailProvider: getConfiguredEmailProvider(),
      supportedMethods: ['card', 'paypal', 'wallet', 'upi'],
      currency: 'USD',
    });
  });

  app.post('/api/checkout', async (req: Request, res: Response) => {
    const body = req.body as {
      ign?: unknown;
      email?: unknown;
      promoCode?: unknown;
      items?: unknown;
      payment?: unknown;
    };

    const ignCheck = validateIgn(typeof body?.ign === 'string' ? body.ign : '');
    if (!ignCheck.valid) {
      res.status(400).json({ error: ignCheck.error ?? 'Invalid Minecraft username.' });
      return;
    }

    const emailCheck = validateCheckoutEmail(typeof body?.email === 'string' ? body.email : '');
    if (!emailCheck.valid) {
      res.status(400).json({ error: emailCheck.error ?? 'Invalid receipt email.' });
      return;
    }

    const repriced = repriceCartItemsFromCatalog(
      Array.isArray(body?.items) ? (body.items as CheckoutItemRequest[]) : []
    );
    if (!repriced.valid) {
      res.status(400).json({ error: repriced.error });
      return;
    }

    const paymentCheck = validateAndSanitizePayment(body?.payment as PaymentSubmission);
    if (!paymentCheck.valid) {
      res.status(400).json({ error: paymentCheck.error });
      return;
    }

    const rawPromo = typeof body?.promoCode === 'string' ? body.promoCode : '';
    const promoEval = evaluatePromoCode(rawPromo);
    const activePromo = promoEval.valid ? promoEval.normalizedCode : '';

    const receipt = buildOrderReceipt({
      cart: repriced.items,
      ign: ignCheck.cleaned,
      email: emailCheck.cleaned,
      paymentMethod: mapDisplayLabelToReceiptMethod(paymentCheck.summary.displayLabel),
      maskedPaymentDetail: paymentCheck.summary.maskedDetail,
      promoCode: activePromo,
    });

    const emailContent = buildEmailReceiptContent({
      receipt,
      paymentSummary: paymentCheck.summary,
    });

    const emailDelivery = await sendOrderReceiptEmail({
      recipientEmail: emailCheck.cleaned,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html,
    });

    console.info(
      `[checkout] order=${receipt.orderId} ign=${receipt.ign} total=${receipt.totals.total} method="${paymentCheck.summary.maskedDetail}" emailStatus=${emailDelivery.status}`
    );

    res.status(201).json({
      receipt,
      paymentSummary: paymentCheck.summary,
      emailDelivery,
      receiptHtml: emailContent.html,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  return app;
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isEntrypoint) {
  createServerApp()
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`BoxPVP store server listening on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start BoxPVP store server:', err);
      process.exit(1);
    });
}
