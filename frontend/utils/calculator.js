/**
 * Client-side calculator formatting and live preview evaluation utilities (JavaScript).
 */

const OPERATORS = ['+', '−', '×', '÷', '-', '*', '/'];

export function isOperatorChar(ch) {
  return OPERATORS.includes(ch);
}

export function toAsciiExpression(displayExpr) {
  return String(displayExpr)
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '')
    .trim();
}

export function formatResultValue(value) {
  if (!Number.isFinite(value)) {
    return null;
  }
  const rounded = Number(value.toPrecision(12));
  if (Object.is(rounded, -0)) {
    return '0';
  }
  if (Math.abs(rounded) >= 1e14 || (Math.abs(rounded) > 0 && Math.abs(rounded) < 1e-9)) {
    return rounded.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return String(rounded);
}

/**
 * Formats numbers in an expression or single numeric string with locale grouping
 * while preserving trailing decimals (e.g. "1234." -> "1,234.").
 */
export function formatDisplayExpression(expr) {
  if (!expr) return '0';
  return expr.replace(/\d+(?:\.\d*)?/g, (match) => {
    if (match.includes('e') || match.includes('E')) return match;
    const [intPart, decPart] = match.split('.');
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  });
}

/**
 * Safe recursive-descent evaluator for live client preview.
 * Returns null if the expression is incomplete or invalid while typing.
 */
export function tryPreviewEvaluate(displayExpr) {
  const expr = toAsciiExpression(displayExpr);
  if (!expr) return null;

  // Only show preview when there is at least one operator or percentage
  if (!/[+\-*/%()]/.test(expr)) {
    return null;
  }

  try {
    const tokens = [];
    let i = 0;
    while (i < expr.length) {
      const ch = expr[i];
      if (/\s/.test(ch)) {
        i += 1;
        continue;
      }
      if (/[0-9.]/.test(ch)) {
        let numStr = '';
        let dots = 0;
        while (i < expr.length && /[0-9.]/.test(expr[i])) {
          if (expr[i] === '.') dots += 1;
          if (dots > 1) return null;
          numStr += expr[i];
          i += 1;
        }
        if (numStr === '.') return null;
        const val = Number(numStr);
        if (!Number.isFinite(val)) return null;
        tokens.push({ type: 'number', value: val });
        continue;
      }
      if (['+', '-', '*', '/', '%', '(', ')'].includes(ch)) {
        tokens.push({ type: 'operator', value: ch });
        i += 1;
        continue;
      }
      return null;
    }

    if (tokens.length === 0) return null;
    let cursor = 0;
    const peek = () => tokens[cursor] || null;
    const consume = () => {
      const t = tokens[cursor];
      cursor += 1;
      return t;
    };

    function parseExpression() {
      let left = parseTerm();
      while (peek() && peek().type === 'operator' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parsePostfix();
      while (peek() && peek().type === 'operator' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parsePostfix();
        if (op === '/') {
          if (right === 0) return NaN;
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parsePostfix() {
      let val = parseUnary();
      while (peek() && peek().type === 'operator' && peek().value === '%') {
        consume();
        const next = peek();
        if (next && (next.type === 'number' || (next.type === 'operator' && next.value === '('))) {
          const div = parseUnary();
          if (div === 0) return NaN;
          val = val % div;
        } else {
          val = val / 100;
        }
      }
      return val;
    }

    function parseUnary() {
      const t = peek();
      if (t && t.type === 'operator' && (t.value === '+' || t.value === '-')) {
        consume();
        const operand = parseUnary();
        return t.value === '-' ? -operand : operand;
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new Error('incomplete');
      if (t.type === 'number') {
        consume();
        if (peek() && peek().type === 'operator' && peek().value === '(') {
          return t.value * parsePrimary();
        }
        return t.value;
      }
      if (t.type === 'operator' && t.value === '(') {
        consume();
        const inner = parseExpression();
        const closing = peek();
        if (!closing || closing.type !== 'operator' || closing.value !== ')') {
          throw new Error('incomplete');
        }
        consume();
        if (peek() && (peek().type === 'number' || (peek().type === 'operator' && peek().value === '('))) {
          return inner * parsePrimary();
        }
        return inner;
      }
      throw new Error('incomplete');
    }

    const res = parseExpression();
    if (cursor < tokens.length || !Number.isFinite(res)) return null;
    return formatResultValue(res);
  } catch {
    return null;
  }
}

export function formatHistoryTime(isoString) {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    const isSameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();

    if (isSameDay) {
      return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}
