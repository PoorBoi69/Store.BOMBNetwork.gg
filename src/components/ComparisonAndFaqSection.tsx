import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { COMPARISON_ROWS, FAQ_ENTRIES, SERVER_IP, SERVER_RULES } from '../data/storeCatalog';

export function ComparisonAndFaqSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ENTRIES[0].id);

  return (
    <section id="compare" className="space-y-10 pt-2">
      {/* Rank Comparison Table */}
      <div>
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Compare Rank Perks</h2>
          <p className="mt-1 text-sm text-slate-600">
            Side-by-side breakdown of Elite, Master, and Legend across BoxPVP.
          </p>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                <th scope="col" className="px-4 py-3.5">
                  Feature
                </th>
                <th scope="col" className="px-4 py-3.5 text-emerald-700">
                  Elite
                </th>
                <th scope="col" className="px-4 py-3.5 text-red-600">
                  Master
                </th>
                <th scope="col" className="px-4 py-3.5 text-amber-600">
                  Legend
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/70">
                  <th scope="row" className="px-4 py-3 font-medium text-slate-800">
                    {row.feature}
                  </th>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">
                    {row.elite}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">
                    {row.master}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {row.legend}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Store FAQ */}
      <div id="faq">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {FAQ_ENTRIES.map((entry) => {
            const isOpen = openFaqId === entry.id;
            return (
              <div key={entry.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? null : entry.id)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B8AF0] cursor-pointer"
                >
                  <span>{entry.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-sm leading-relaxed text-slate-600">
                    {entry.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ServerRulesSection() {
  return (
    <section aria-labelledby="rules-heading" className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 id="rules-heading" className="text-2xl font-bold tracking-tight text-slate-900">
          BoxPVP Server Rules
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Every player on <span className="font-mono font-semibold text-slate-800">{SERVER_IP}</span>{' '}
          agrees to follow these rules inside the arena and store.
        </p>
      </div>

      <div className="space-y-4">
        {SERVER_RULES.map((rule) => (
          <div
            key={rule.title}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <h3 className="text-base font-bold text-slate-900">{rule.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{rule.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
