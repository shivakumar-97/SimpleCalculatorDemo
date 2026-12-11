import { Moon, Sun } from 'lucide-react';

export default function TopBar({ theme, onToggleTheme, mobileView, onChangeMobileView, historyCount }) {
  return (
    <header className="w-full border-b border-[#E2E6EC] dark:border-[#232A38] bg-white/80 dark:bg-[#131822]/90 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="/"
          className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D04] rounded-md px-1 -ml-1"
        >
          Calcule
        </a>

        <div className="flex lg:hidden items-center gap-1 p-1 rounded-lg bg-[#EEF1F5] dark:bg-[#1B2230]">
          <button
            type="button"
            onClick={() => onChangeMobileView('calculator')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
              mobileView === 'calculator'
                ? 'bg-white dark:bg-[#273144] text-[#111827] dark:text-white shadow-xs'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            Calculator
          </button>
          <button
            type="button"
            onClick={() => onChangeMobileView('history')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
              mobileView === 'history'
                ? 'bg-white dark:bg-[#273144] text-[#111827] dark:text-white shadow-xs'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            History ({historyCount})
          </button>
        </div>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg border border-[#E2E6EC] dark:border-[#2A3242] bg-[#F8FAFC] dark:bg-[#1B2230] text-[#1E293B] dark:text-[#E2E8F0] hover:bg-[#EEF2F6] dark:hover:bg-[#232C3D] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D04] cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                <span>Dark mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
