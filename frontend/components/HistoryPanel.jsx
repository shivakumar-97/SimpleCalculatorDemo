import { useState } from 'react';
import { Check, Copy, History, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { formatDisplayExpression, formatHistoryTime } from '../utils/calculator.js';

const QUICK_EXAMPLES = [
  '245 × 18%',
  '(128 + 72) ÷ 4',
  '1499 × 1.0825',
];

export default function HistoryPanel({
  history,
  isLoading,
  loadError,
  searchQuery,
  onSearchChange,
  onSelectExpression,
  onSelectResult,
  onDeleteItem,
  onClearAll,
  onRetryLoad,
  onRunExample,
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredHistory = normalizedQuery
    ? history.filter(
        (item) =>
          item.expression.toLowerCase().includes(normalizedQuery) ||
          item.result.toLowerCase().includes(normalizedQuery)
      )
    : history;

  const handleCopyEntry = async (item) => {
    try {
      await navigator.clipboard.writeText(item.result);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1500);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <aside
      aria-label="Calculation history"
      className="bg-white dark:bg-[#131822] border border-[#E2E6EC] dark:border-[#232A38] rounded-2xl p-5 sm:p-6 flex flex-col h-full min-h-[460px] lg:max-h-[620px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC] dark:border-[#232A38]">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="text-base font-semibold text-[#111827] dark:text-[#F8FAFC] whitespace-nowrap">
            History
          </h2>
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono-tabular whitespace-nowrap">
            {history.length === 1 ? '1 entry' : `${history.length} entries`}
          </span>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-1.5 shrink-0">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  Confirm clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1E2636] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-lg text-[#64748B] hover:text-[#DC2626] dark:text-[#94A3B8] dark:hover:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#2C161B] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear all</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="pt-4 pb-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search expressions or results..."
            aria-label="Search calculation history"
            className="w-full pl-9 pr-9 py-2 min-h-[40px] text-sm rounded-lg bg-[#F6F8FA] dark:bg-[#0D1119] border border-[#E2E6EC] dark:border-[#232A38] text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#E85D04]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#94A3B8] hover:text-[#475569] dark:hover:text-[#E2E8F0] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* History List Body */}
      <div className="flex-1 overflow-y-auto history-scroll pr-1 -mr-1">
        {isLoading ? (
          <div className="divide-y divide-[#E2E6EC] dark:divide-[#232A38]" aria-label="Loading history">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="py-3.5 animate-pulse flex flex-col gap-2">
                <div className="h-3.5 w-2/3 rounded bg-[#E2E8F0] dark:bg-[#1E2636]" />
                <div className="h-5 w-1/3 rounded bg-[#E2E8F0] dark:bg-[#1E2636]" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-3">
            <p className="text-sm text-[#DC2626] dark:text-[#F87171]">{loadError}</p>
            <button
              type="button"
              onClick={onRetryLoad}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#F1F5F9] dark:bg-[#1E2636] text-[#111827] dark:text-white hover:bg-[#E2E8F0] dark:hover:bg-[#283348] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : history.length === 0 ? (
          <div className="py-10 px-2 text-center flex flex-col items-center justify-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#F6F8FA] dark:bg-[#1B2230] border border-[#E2E6EC] dark:border-[#232A38] flex items-center justify-center text-[#64748B] dark:text-[#94A3B8]">
              <History className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1 max-w-xs">
              <p className="text-sm font-medium text-[#111827] dark:text-[#F8FAFC]">
                No calculations yet
              </p>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                Evaluate an expression to store it here, or test with one of these examples:
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {QUICK_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => onRunExample(example)}
                  className="px-3 py-1.5 min-h-[36px] text-xs font-mono-tabular font-medium rounded-lg border border-[#E2E6EC] dark:border-[#263042] bg-[#F8FAFC] dark:bg-[#171D2B] text-[#334155] dark:text-[#CBD5E1] hover:border-[#E85D04] dark:hover:border-[#F46B1E] hover:text-[#E85D04] dark:hover:text-[#FB923C] transition-colors cursor-pointer"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
              No matching calculations for &ldquo;{searchQuery}&rdquo;.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E2E6EC] dark:divide-[#232A38]">
            {filteredHistory.map((item) => (
              <li
                key={item.id}
                className="group py-3.5 px-2 -mx-2 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-[#181F2D] transition-colors flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <button
                      type="button"
                      onClick={() => onSelectExpression(item.expression)}
                      title="Load expression into calculator"
                      className="font-mono-tabular text-left truncate hover:text-[#111827] dark:hover:text-white transition-colors cursor-pointer"
                    >
                      {item.expression}
                    </button>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{formatHistoryTime(item.createdAt)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectResult(item.result)}
                    title="Use result in calculator"
                    className="mt-1 text-lg font-mono-tabular font-semibold text-[#111827] dark:text-[#F8FAFC] hover:text-[#E85D04] dark:hover:text-[#FB923C] transition-colors text-left block truncate max-w-full cursor-pointer"
                  >
                    = {formatDisplayExpression(item.result)}
                  </button>
                </div>

                <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity shrink-0 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopyEntry(item)}
                    aria-label={`Copy result ${item.result}`}
                    title="Copy result"
                    className="p-2 min-w-[34px] min-h-[34px] rounded-lg text-[#64748B] hover:text-[#111827] dark:text-[#94A3B8] dark:hover:text-white hover:bg-[#E2E8F0]/70 dark:hover:bg-[#232D41] transition-colors cursor-pointer flex items-center justify-center"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Delete calculation ${item.expression}`}
                    title="Delete entry"
                    className="p-2 min-w-[34px] min-h-[34px] rounded-lg text-[#64748B] hover:text-[#DC2626] dark:text-[#94A3B8] dark:hover:text-[#F87171] hover:bg-[#FEE2E2]/70 dark:hover:bg-[#2C161B] transition-colors cursor-pointer flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
