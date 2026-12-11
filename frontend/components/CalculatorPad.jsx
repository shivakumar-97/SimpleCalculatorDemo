import { AlertCircle, Check, Copy, Delete } from 'lucide-react';
import { formatDisplayExpression } from '../utils/calculator.js';

export default function CalculatorPad({
  expression,
  previousExpression,
  previewResult,
  errorMessage,
  memoryValue,
  isCalculating,
  justEvaluated,
  copiedMain,
  onCopyMain,
  onAppendChar,
  onOperator,
  onToggleSign,
  onBackspace,
  onClearAll,
  onEvaluate,
  onMemoryClear,
  onMemoryRecall,
  onMemoryAdd,
  onMemorySubtract,
}) {
  const displayValue = expression ? formatDisplayExpression(expression) : '0';

  const getMainFontSizeClass = (text) => {
    const len = text.length;
    if (len > 18) return 'text-2xl sm:text-3xl';
    if (len > 12) return 'text-3xl sm:text-4xl';
    return 'text-4xl sm:text-5xl';
  };

  const keypadButtons = [
    {
      label: 'AC',
      ariaLabel: 'All clear',
      variant: 'utility',
      onClick: onClearAll,
    },
    {
      label: '±',
      ariaLabel: 'Toggle positive or negative sign',
      variant: 'utility',
      onClick: onToggleSign,
    },
    {
      label: '%',
      ariaLabel: 'Percent',
      variant: 'utility',
      onClick: () => onOperator('%'),
    },
    {
      label: '÷',
      ariaLabel: 'Divide',
      variant: 'operator',
      onClick: () => onOperator('÷'),
    },
    { label: '7', variant: 'digit', onClick: () => onAppendChar('7') },
    { label: '8', variant: 'digit', onClick: () => onAppendChar('8') },
    { label: '9', variant: 'digit', onClick: () => onAppendChar('9') },
    {
      label: '×',
      ariaLabel: 'Multiply',
      variant: 'operator',
      onClick: () => onOperator('×'),
    },
    { label: '4', variant: 'digit', onClick: () => onAppendChar('4') },
    { label: '5', variant: 'digit', onClick: () => onAppendChar('5') },
    { label: '6', variant: 'digit', onClick: () => onAppendChar('6') },
    {
      label: '−',
      ariaLabel: 'Subtract',
      variant: 'operator',
      onClick: () => onOperator('−'),
    },
    { label: '1', variant: 'digit', onClick: () => onAppendChar('1') },
    { label: '2', variant: 'digit', onClick: () => onAppendChar('2') },
    { label: '3', variant: 'digit', onClick: () => onAppendChar('3') },
    {
      label: '+',
      ariaLabel: 'Add',
      variant: 'operator',
      onClick: () => onOperator('+'),
    },
    { label: '0', variant: 'digit', onClick: () => onAppendChar('0') },
    { label: '.', ariaLabel: 'Decimal point', variant: 'digit', onClick: () => onAppendChar('.') },
    {
      label: '⌫',
      ariaLabel: 'Backspace',
      variant: 'digit',
      icon: <Delete className="w-5 h-5" aria-hidden="true" />,
      onClick: onBackspace,
    },
    {
      label: '=',
      ariaLabel: 'Equals',
      variant: 'equals',
      onClick: onEvaluate,
    },
  ];

  const getButtonStyle = (variant) => {
    switch (variant) {
      case 'equals':
        return 'bg-[#E85D04] hover:bg-[#D15100] dark:bg-[#F46B1E] dark:hover:bg-[#E25E14] text-white font-semibold border border-transparent shadow-xs';
      case 'operator':
        return 'bg-[#EEF2F7] hover:bg-[#E2E8F0] dark:bg-[#1E2738] dark:hover:bg-[#283348] text-[#C2410C] dark:text-[#FB923C] font-semibold border border-[#E2E6EC] dark:border-[#2A3346]';
      case 'utility':
        return 'bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#192130] dark:hover:bg-[#232D41] text-[#334155] dark:text-[#CBD5E1] font-semibold border border-[#E2E6EC] dark:border-[#263042]';
      case 'digit':
      default:
        return 'bg-white hover:bg-[#F8FAFC] dark:bg-[#171D2B] dark:hover:bg-[#1E2638] text-[#111827] dark:text-[#F8FAFC] font-medium border border-[#E2E6EC] dark:border-[#252D3F]';
    }
  };

  return (
    <section
      aria-label="Calculator"
      className="bg-white dark:bg-[#131822] border border-[#E2E6EC] dark:border-[#232A38] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5"
    >
      {/* Display Screen */}
      <div className="bg-[#F6F8FA] dark:bg-[#0D1119] border border-[#E2E6EC] dark:border-[#222938] rounded-xl p-4 sm:p-5 flex flex-col justify-between min-h-[152px]">
        <div className="flex items-center justify-between gap-3 min-h-[24px]">
          <div className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8] truncate">
            {memoryValue !== 0 ? (
              <span>Memory: {formatDisplayExpression(String(memoryValue))}</span>
            ) : (
              <span>{previousExpression ? `${previousExpression} =` : 'Ready'}</span>
            )}
          </div>

          <button
            type="button"
            onClick={onCopyMain}
            aria-label="Copy current value"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#111827] dark:text-[#94A3B8] dark:hover:text-white transition-colors px-2 py-1 rounded-md hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E2636] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D04] cursor-pointer shrink-0"
          >
            {copiedMain ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                <span className="text-[#16A34A]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-3 flex flex-col items-end justify-end gap-1.5">
          <div
            data-testid="calculator-display"
            className={`w-full text-right font-mono-tabular font-semibold tracking-tight text-[#111827] dark:text-[#F8FAFC] overflow-x-auto whitespace-nowrap py-0.5 ${getMainFontSizeClass(
              displayValue
            )}`}
          >
            {displayValue}
          </div>

          <div className="min-h-[22px] w-full flex items-center justify-end">
            {errorMessage ? (
              <div
                role="alert"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DC2626] dark:text-[#F87171]"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            ) : previewResult && !justEvaluated ? (
              <div className="text-sm font-mono-tabular text-[#64748B] dark:text-[#94A3B8]">
                = {formatDisplayExpression(previewResult)}
              </div>
            ) : justEvaluated && previousExpression ? (
              <div className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8]">
                Saved to history
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Memory & Parentheses Row */}
      <div className="grid grid-cols-6 gap-2" role="group" aria-label="Memory and grouping controls">
        {[
          { label: '(', title: 'Open parenthesis', onClick: () => onAppendChar('(') },
          { label: ')', title: 'Close parenthesis', onClick: () => onAppendChar(')') },
          { label: 'MC', title: 'Memory clear', onClick: onMemoryClear, disabled: memoryValue === 0 },
          { label: 'MR', title: 'Memory recall', onClick: onMemoryRecall, disabled: memoryValue === 0 },
          { label: 'M+', title: 'Add to memory', onClick: onMemoryAdd },
          { label: 'M−', title: 'Subtract from memory', onClick: onMemorySubtract },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            title={item.title}
            disabled={item.disabled}
            onClick={item.onClick}
            className="min-h-[40px] rounded-lg text-xs font-mono-tabular font-medium bg-[#F8FAFC] hover:bg-[#EEF2F6] dark:bg-[#171D2B] dark:hover:bg-[#1E2638] text-[#475569] dark:text-[#CBD5E1] border border-[#E2E6EC] dark:border-[#232A38] disabled:opacity-40 disabled:pointer-events-none transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D04] cursor-pointer"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main 4x5 Keypad */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3" role="group" aria-label="Calculator keypad">
        {keypadButtons.map((btn) => (
          <button
            key={btn.label}
            type="button"
            aria-label={btn.ariaLabel || btn.label}
            disabled={btn.variant === 'equals' && isCalculating}
            onClick={btn.onClick}
            className={`min-h-[54px] sm:min-h-[60px] rounded-xl font-mono-tabular text-lg sm:text-xl flex items-center justify-center transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D04] cursor-pointer select-none ${getButtonStyle(
              btn.variant
            )}`}
          >
            {btn.icon || btn.label}
          </button>
        ))}
      </div>
    </section>
  );
}
