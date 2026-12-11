/**
 * Safe recursive-descent mathematical expression evaluator in plain JavaScript.
 * Supports +, -, *, /, %, parentheses (), unary +/-, and decimal numbers.
 * Never uses eval() or dynamic Function execution.
 */

const MAX_EXPRESSION_LENGTH = 200;

/**
 * Normalizes display symbols (×, ÷, −) to standard ASCII operators.
 * @param {string} raw
 * @returns {string}
 */
export function normalizeExpression(raw) {
  return raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '')
    .trim();
}

/**
 * Formats a numeric result cleanly without IEEE-754 floating point artifacts.
 * @param {number} value
 * @returns {string}
 */
export function formatResultNumber(value) {
  if (!Number.isFinite(value)) {
    throw new Error('Result is out of range');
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
 * Tokenizes a normalized math expression.
 * @param {string} expr
 */
function tokenize(expr) {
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
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') {
          dotCount += 1;
          if (dotCount > 1) {
            throw new Error('Invalid decimal number');
          }
        }
        numStr += expr[i];
        i += 1;
      }
      if (numStr === '.') {
        throw new Error('Invalid decimal number');
      }
      const parsed = Number(numStr);
      if (!Number.isFinite(parsed)) {
        throw new Error('Number out of range');
      }
      tokens.push({ type: 'number', value: parsed });
      continue;
    }

    if (['+', '-', '*', '/', '%', '(', ')'].includes(ch)) {
      tokens.push({ type: 'operator', value: ch });
      i += 1;
      continue;
    }

    throw new Error(`Unsupported character "${ch}" in expression`);
  }

  return tokens;
}

/**
 * Evaluates a mathematical expression safely.
 * @param {string} rawExpression
 * @returns {{ normalizedExpression: string, resultValue: number, formattedResult: string }}
 */
export function evaluateExpression(rawExpression) {
  if (typeof rawExpression !== 'string') {
    throw new Error('Expression must be a string');
  }

  const normalized = normalizeExpression(rawExpression);

  if (!normalized) {
    throw new Error('Expression cannot be empty');
  }

  if (normalized.length > MAX_EXPRESSION_LENGTH) {
    throw new Error(`Expression exceeds ${MAX_EXPRESSION_LENGTH} characters`);
  }

  const tokens = tokenize(normalized);
  if (tokens.length === 0) {
    throw new Error('Expression cannot be empty');
  }

  let cursor = 0;

  function peek() {
    return tokens[cursor] || null;
  }

  function consume() {
    const tok = tokens[cursor];
    cursor += 1;
    return tok;
  }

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

    while (
      peek() &&
      peek().type === 'operator' &&
      (peek().value === '*' || peek().value === '/')
    ) {
      const op = consume().value;
      const right = parsePostfix();
      if (op === '/') {
        if (right === 0) {
          throw new Error('Cannot divide by zero');
        }
        left = left / right;
      } else {
        left = left * right;
      }
    }

    return left;
  }

  function parsePostfix() {
    let value = parseUnary();

    while (peek() && peek().type === 'operator' && peek().value === '%') {
      consume();
      // Support both postfix percentage (e.g. 50% -> 0.5) and binary modulo if followed by a number/paren
      const next = peek();
      if (
        next &&
        (next.type === 'number' || (next.type === 'operator' && next.value === '('))
      ) {
        const divisor = parseUnary();
        if (divisor === 0) {
          throw new Error('Cannot divide by zero');
        }
        value = value % divisor;
      } else {
        value = value / 100;
      }
    }

    return value;
  }

  function parseUnary() {
    const token = peek();
    if (token && token.type === 'operator' && (token.value === '+' || token.value === '-')) {
      consume();
      const operand = parseUnary();
      return token.value === '-' ? -operand : operand;
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const token = peek();
    if (!token) {
      throw new Error('Unexpected end of expression');
    }

    if (token.type === 'number') {
      consume();
      // Implicit multiplication when number is immediately followed by '('
      if (peek() && peek().type === 'operator' && peek().value === '(') {
        return token.value * parsePrimary();
      }
      return token.value;
    }

    if (token.type === 'operator' && token.value === '(') {
      consume();
      const inner = parseExpression();
      const closing = peek();
      if (!closing || closing.type !== 'operator' || closing.value !== ')') {
        throw new Error('Missing closing parenthesis');
      }
      consume();
      // Implicit multiplication when ')' is followed by '(' or number
      if (
        peek() &&
        (peek().type === 'number' || (peek().type === 'operator' && peek().value === '('))
      ) {
        return inner * parsePrimary();
      }
      return inner;
    }

    throw new Error(`Unexpected token "${token.value}"`);
  }

  const resultValue = parseExpression();

  if (cursor < tokens.length) {
    throw new Error(`Unexpected token "${tokens[cursor].value}"`);
  }

  const formattedResult = formatResultNumber(resultValue);

  return {
    normalizedExpression: normalized,
    resultValue,
    formattedResult,
  };
}
