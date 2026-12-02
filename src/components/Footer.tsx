import { Check, Copy, ArrowRight, Server, MessageSquare, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { DISCORD_INVITE, DISCORD_URL, SERVER_IP, type StoreCategory } from '../data/storeCatalog';

interface FooterProps {
  onSelectCategory: (category: StoreCategory) => void;
}

export function Footer({ onSelectCategory }: FooterProps) {
  const [copiedIp, setCopiedIp] = useState(false);

  const handleCopyIp = async () => {
    try {
      await navigator.clipboard.writeText(SERVER_IP);
      setCopiedIp(true);
      setTimeout(() => setCopiedIp(false), 2000);
    } catch {
      setCopiedIp(true);
      setTimeout(() => setCopiedIp(false), 2000);
    }
  };

  return (
    <footer className="mt-12">
      {/* Subtle Wave Transition matching MinePeak footer */}
      <div className="h-5 w-full overflow-hidden bg-white leading-none">
        <svg
          viewBox="0 0 1440 32"
          preserveAspectRatio="none"
          className="h-full w-full fill-[#F4F7FA]"
          aria-hidden="true"
        >
          <path d="M0,18 C180,32 360,4 540,16 C720,28 900,6 1080,18 C1260,30 1350,12 1440,16 L1440,32 L0,32 Z" />
        </svg>
      </div>

      <div className="bg-[#F4F7FA] pb-12 pt-10">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 md:grid-cols-3">
          {/* Column 1: Server IP & Discord (MinePeak style) */}
          <div>
            <h2 className="text-lg font-bold text-slate-900">Want to join the fun?</h2>
            <div className="mt-4 space-y-3">
              <button
                type="button"
                onClick={handleCopyIp}
                aria-label={`Copy server IP ${SERVER_IP}`}
                className="flex w-full items-center justify-between gap-3 rounded-xl bg-white p-3.5 text-left border border-slate-200/80 transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-200/80 text-slate-700">
                    <Server className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-bold text-slate-900">{SERVER_IP}</p>
                    <p className="text-xs text-slate-500">
                      {copiedIp ? 'Server IP copied' : 'BoxPVP Realm · Click to copy'}
                    </p>
                  </div>
                </div>
                {copiedIp ? (
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4 text-slate-400" aria-hidden="true" />
                )}
              </button>

              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between gap-3 rounded-xl bg-white p-3.5 text-left border border-slate-200/80 transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B8AF0]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-200/80 text-slate-700">
                    <MessageSquare className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Discord Community</p>
                    <p className="font-mono text-xs text-slate-500">{DISCORD_INVITE}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Column 2: Useful Links */}
          <div>
            <h2 className="text-lg font-bold text-slate-900">Useful Links</h2>
            <ul className="mt-4 space-y-2 text-sm font-medium text-[#3B8AF0]">
              <li>
                <a href="#top" className="hover:underline">
                  – Back to Top
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('ranks')}
                  className="hover:underline cursor-pointer"
                >
                  – BoxPVP Ranks
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('crates-boxpvp')}
                  className="hover:underline cursor-pointer"
                >
                  – Crates
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('rules')}
                  className="hover:underline cursor-pointer"
                >
                  – Server Rules &amp; Refund Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Support BoxPVP CTA */}
          <div>
            <h2 className="text-lg font-bold text-slate-900">Support BOMB Network</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Unlock Elite, Master, or Legend ranks and seasonal crate keys while supporting the
              continued growth of BOMB Network!
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('ranks');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-[#EF4444] px-5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Shop Now</span>
            </button>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-6xl border-t border-slate-200 px-4 pt-6 text-xs text-slate-500 sm:px-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 BOMB Network. All rights reserved.</span>
          <span>We are not affiliated with Mojang AB or Microsoft.</span>
        </div>
      </div>
    </footer>
  );
}
