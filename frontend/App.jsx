import { useCallback, useEffect, useMemo, useState } from 'react';
import CalculatorPad from './components/CalculatorPad.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import TopBar from './components/TopBar.jsx';
import {
  calculateExpression,
  clearAllHistory,
  deleteHistoryItem,
  fetchHistory,
} from './utils/api.js';
import {
  formatDisplayExpression,
  formatResultValue,
  isOperatorChar,
  toAsciiExpression,
  tryPreviewEvaluate,
} from './utils/calculator.js';

const THEME_STORAGE_KEY = 'calcule_theme_preference';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'dark' || stored === 'light') return stored;
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [mobileView, setMobileView] = useState('calculator');

  const [expression, setExpression] = useState('');
  const [previousExpression, setPreviousExpression] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [copiedMain, setCopiedMain] = useState(false);
  const [memoryValue, setMemoryValue] = useState(0);

  const [history, setHistory] = useState([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [historyLoadError, setHistoryLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  const loadHistory = useCallback(async () => {
    setIsHistoryLoading(true);
    setHistoryLoadError('');
    try {
      const items = await fetchHistory();
      setHistory(items);
    } catch (err) {
      setHistoryLoadError(err instanceof Error ? err.message : 'Unable to load history');
    } finally {
      setIsHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const previewResult = useMemo(() => tryPreviewEvaluate(expression), [expression]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleAppendChar = useCallback(
    (char) => {
      setErrorMessage('');
      setExpression((prev) => {
        // Start fresh if the user types a digit/decimal/open-paren right after evaluating
        if (justEvaluated) {
          setJustEvaluated(false);
          if (char === '.') return '0.';
          if (char === ')') return prev;
          return char;
        }

        if (char === '.') {
          // Prevent multiple dots inside the current numeric token
          const match = prev.match(/([0-9.]+)$/);
          if (match && match[1].includes('.')) {
            return prev;
          }
          if (!prev || isOperatorChar(prev.slice(-1)) || prev.slice(-1) === '(') {
            return `${prev}0.`;
          }
        }

        if (char === '0' && prev === '0') {
          return prev;
        }

        if (/^[1-9]$/.test(char) && prev === '0') {
          return char;
        }

        return `${prev}${char}`;
      });
    },
    [justEvaluated]
  );

  const handleOperator = useCallback(
    (op) => {
      setErrorMessage('');
      setJustEvaluated(false);
      setExpression((prev) => {
        const base = prev || '0';
        const last = base.slice(-1);

        if (op === '%') {
          if (!prev || isOperatorChar(last) || last === '(') return prev;
          return `${base}%`;
        }

        if (isOperatorChar(last) && last !== '%') {
          // Allow unary minus after × or ÷ or (
          if (op === '−' && (last === '×' || last === '÷' || last === '(')) {
            return `${base}${op}`;
          }
          return `${base.slice(0, -1)}${op}`;
        }

        if (last === '(' && op !== '−') {
          return base;
        }

        return `${base}${op}`;
      });
    },
    []
  );

  const handleToggleSign = useCallback(() => {
    setErrorMessage('');
    setJustEvaluated(false);
    setExpression((prev) => {
      if (!prev || prev === '0') return '−';
      if (prev.startsWith('−') && !/[+×÷%()]/.test(prev.slice(1))) {
        return prev.slice(1);
      }
      // Toggle sign on the trailing number
      const match = prev.match(/^(.*?)(\(−([0-9.]+)\)|([0-9.]+))$/);
      if (match) {
        const prefix = match[1];
        if (match[3]) {
          return `${prefix}${match[3]}`;
        }
        return `${prefix}(−${match[4]})`;
      }
      return `−(${prev})`;
    });
  }, []);

  const handleBackspace = useCallback(() => {
    setErrorMessage('');
    if (justEvaluated) {
      setJustEvaluated(false);
    }
    setExpression((prev) => prev.slice(0, -1));
  }, [justEvaluated]);

  const handleClearAll = useCallback(() => {
    setExpression('');
    setPreviousExpression('');
    setErrorMessage('');
    setJustEvaluated(false);
  }, []);

  const runCalculation = useCallback(async (rawDisplayExpr) => {
    const trimmed = rawDisplayExpr.trim();
    if (!trimmed) return;

    setIsCalculating(true);
    setErrorMessage('');
    try {
      const ascii = toAsciiExpression(trimmed);
      const formattedExpr = formatDisplayExpression(trimmed);
      const data = await calculateExpression(ascii, formattedExpr);
      setPreviousExpression(formattedExpr);
      setExpression(data.result);
      setJustEvaluated(true);
      if (Array.isArray(data.history)) {
        setHistory(data.history);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Invalid expression');
    } finally {
      setIsCalculating(false);
    }
  }, []);

  const handleEvaluate = useCallback(() => {
    if (!expression.trim() || isCalculating) return;
    runCalculation(expression);
  }, [expression, isCalculating, runCalculation]);

  const handleCopyMain = useCallback(async () => {
    const val = expression || '0';
    try {
      await navigator.clipboard.writeText(val);
      setCopiedMain(true);
      setTimeout(() => setCopiedMain(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  }, [expression]);

  // Memory operations
  const getCurrentNumericForMemory = () => {
    if (previewResult !== null) {
      const n = Number(previewResult);
      if (Number.isFinite(n)) return n;
    }
    const ascii = toAsciiExpression(expression || '0');
    const n = Number(ascii);
    return Number.isFinite(n) ? n : null;
  };

  const handleMemoryClear = () => setMemoryValue(0);

  const handleMemoryRecall = () => {
    setErrorMessage('');
    const formatted = formatResultValue(memoryValue) || '0';
    setExpression((prev) => {
      if (justEvaluated || !prev) {
        setJustEvaluated(false);
        return formatted;
      }
      const last = prev.slice(-1);
      if (isOperatorChar(last) || last === '(') {
        return `${prev}${formatted}`;
      }
      return formatted;
    });
  };

  const handleMemoryAdd = () => {
    const val = getCurrentNumericForMemory();
    if (val === null) return;
    setMemoryValue((prev) => Number((prev + val).toPrecision(12)));
  };

  const handleMemorySubtract = () => {
    const val = getCurrentNumericForMemory();
    if (val === null) return;
    setMemoryValue((prev) => Number((prev - val).toPrecision(12)));
  };

  // History actions
  const handleSelectExpression = (expr) => {
    setErrorMessage('');
    setJustEvaluated(false);
    setExpression(expr.replace(/,/g, ''));
    setMobileView('calculator');
  };

  const handleSelectResult = (res) => {
    setErrorMessage('');
    setExpression((prev) => {
      if (justEvaluated || !prev) {
        setJustEvaluated(false);
        return res;
      }
      const last = prev.slice(-1);
      if (isOperatorChar(last) || last === '(') {
        return `${prev}${res}`;
      }
      return res;
    });
    setMobileView('calculator');
  };

  const handleDeleteHistoryItem = async (id) => {
    try {
      const updated = await deleteHistoryItem(id);
      setHistory(updated);
    } catch {
      // Optimistic fallback
      setHistory((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleClearAllHistory = async () => {
    try {
      const updated = await clearAllHistory();
      setHistory(updated);
    } catch {
      setHistory([]);
    }
  };

  const handleRunExample = (exampleExpr) => {
    setExpression(exampleExpr.replace(/,/g, ''));
    setMobileView('calculator');
    runCalculation(exampleExpr);
  };

  // Keyboard support (ignores events while typing inside an <input>)
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const { key } = e;

      if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        handleAppendChar(key);
      } else if (key === '.') {
        e.preventDefault();
        handleAppendChar('.');
      } else if (key === '(' || key === ')') {
        e.preventDefault();
        handleAppendChar(key);
      } else if (key === '+') {
        e.preventDefault();
        handleOperator('+');
      } else if (key === '-') {
        e.preventDefault();
        handleOperator('−');
      } else if (key === '*') {
        e.preventDefault();
        handleOperator('×');
      } else if (key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (key === '%') {
        e.preventDefault();
        handleOperator('%');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (key === 'Escape') {
        e.preventDefault();
        handleClearAll();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAppendChar, handleBackspace, handleClearAll, handleEvaluate, handleOperator]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F3F4F6] transition-colors duration-200">
      <TopBar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        mobileView={mobileView}
        onChangeMobileView={setMobileView}
        historyCount={history.length}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div
            className={`lg:col-span-7 ${
              mobileView === 'calculator' ? 'block' : 'hidden lg:block'
            }`}
          >
            <CalculatorPad
              expression={expression}
              previousExpression={previousExpression}
              previewResult={previewResult}
              errorMessage={errorMessage}
              memoryValue={memoryValue}
              isCalculating={isCalculating}
              justEvaluated={justEvaluated}
              copiedMain={copiedMain}
              onCopyMain={handleCopyMain}
              onAppendChar={handleAppendChar}
              onOperator={handleOperator}
              onToggleSign={handleToggleSign}
              onBackspace={handleBackspace}
              onClearAll={handleClearAll}
              onEvaluate={handleEvaluate}
              onMemoryClear={handleMemoryClear}
              onMemoryRecall={handleMemoryRecall}
              onMemoryAdd={handleMemoryAdd}
              onMemorySubtract={handleMemorySubtract}
            />
          </div>

          <div
            className={`lg:col-span-5 ${
              mobileView === 'history' ? 'block' : 'hidden lg:block'
            }`}
          >
            <HistoryPanel
              history={history}
              isLoading={isHistoryLoading}
              loadError={historyLoadError}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectExpression={handleSelectExpression}
              onSelectResult={handleSelectResult}
              onDeleteItem={handleDeleteHistoryItem}
              onClearAll={handleClearAllHistory}
              onRetryLoad={loadHistory}
              onRunExample={handleRunExample}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
