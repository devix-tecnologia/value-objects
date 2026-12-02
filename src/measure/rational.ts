import type { RoundingMode } from './measure.types.js'

/**
 * An exact rational number: integer numerator and denominator (`bigint`),
 * always reduced, with a positive denominator. It is the arithmetic of the
 * Measure: the conversion factors are exact decimals, but the inverse
 * conversion may give a repeating decimal (1 m = 5000/127 in), and the fraction
 * keeps the value with nothing lost until someone asks for rounding.
 */
type Rational = { readonly n: bigint; readonly d: bigint }

const ZERO = 0n
const ONE = 1n
const TEN = 10n

function gcd(a: bigint, b: bigint): bigint {
  let x = a < ZERO ? -a : a
  let y = b < ZERO ? -b : b
  while (y !== ZERO) {
    const rest = x % y
    x = y
    y = rest
  }
  return x
}

function rational(n: bigint, d: bigint = ONE): Rational {
  if (d === ZERO) throw new RangeError('Zero denominator')
  if (d < ZERO) {
    n = -n
    d = -d
  }
  const divisor = gcd(n, d)
  return divisor > ONE ? { n: n / divisor, d: d / divisor } : { n, d }
}

const DECIMAL = /^([+-])?(\d+)(?:\.(\d+))?$/
const FRACTION = /^([+-])?(\d+)\/(\d+)$/

/**
 * Reads a decimal string (`'10'`, `'-2.5'`, `'0.0254'`) or a fraction
 * (`'5000/127'`, the form `value` uses for repeating decimals). No comma, no
 * exponent, no thousands separator: this is machine input, not human input.
 * Returns `undefined` when the string is neither.
 */
function parseRational(text: string): Rational | undefined {
  const t = text.trim()
  const decimal = DECIMAL.exec(t)
  if (decimal) {
    const [, sign, integer, fraction = ''] = decimal
    const n = BigInt(integer + fraction) * (sign === '-' ? -ONE : ONE)
    return rational(n, TEN ** BigInt(fraction.length))
  }
  const fraction = FRACTION.exec(t)
  if (fraction) {
    const [, sign, n, d] = fraction
    if (BigInt(d) === ZERO) return undefined
    return rational(BigInt(n) * (sign === '-' ? -ONE : ONE), BigInt(d))
  }
  return undefined
}

function add(a: Rational, b: Rational): Rational {
  return rational(a.n * b.d + b.n * a.d, a.d * b.d)
}

function subtract(a: Rational, b: Rational): Rational {
  return rational(a.n * b.d - b.n * a.d, a.d * b.d)
}

function multiply(a: Rational, b: Rational): Rational {
  return rational(a.n * b.n, a.d * b.d)
}

function divide(a: Rational, b: Rational): Rational {
  return rational(a.n * b.d, a.d * b.n)
}

function compare(a: Rational, b: Rational): -1 | 0 | 1 {
  const difference = a.n * b.d - b.n * a.d
  return difference === ZERO ? 0 : difference < ZERO ? -1 : 1
}

/**
 * Decimal places of the finite representation, or `undefined` for a
 * repeating decimal: a reduced fraction is a finite decimal only when its
 * denominator has no prime factor other than 2 and 5.
 */
function finiteDecimalPlaces(r: Rational): number | undefined {
  let d = r.d
  let twos = 0
  let fives = 0
  while (d % 2n === ZERO) {
    d /= 2n
    twos++
  }
  while (d % 5n === ZERO) {
    d /= 5n
    fives++
  }
  return d === ONE ? Math.max(twos, fives) : undefined
}

/** The decimal text of an already scaled integer (`n / 10^places`). */
function decimalOfScaled(n: bigint, places: number): string {
  const negative = n < ZERO
  const digits = (negative ? -n : n).toString().padStart(places + 1, '0')
  const integer = digits.slice(0, digits.length - places)
  const fraction = places > 0 ? `.${digits.slice(digits.length - places)}` : ''
  return `${negative ? '-' : ''}${integer}${fraction}`
}

/**
 * The exact text: the decimal when finite (`'2.5'`), the fraction when
 * repeating (`'5000/127'`). Nothing is lost: `parseRational` reads both back.
 */
function exactText(r: Rational): string {
  const places = finiteDecimalPlaces(r)
  if (places === undefined) return `${r.n}/${r.d}`
  return decimalOfScaled((r.n * TEN ** BigInt(places)) / r.d, places)
}

/**
 * Rounds to `places` decimal places. The modes are those of
 * `Intl.NumberFormat`'s `roundingMode` (ECMA-402):
 * - `halfExpand`: ties away from zero (2.5 → 3; −2.5 → −3), the Intl default;
 * - `halfEven`: ties to the even digit (2.5 → 2; 3.5 → 4), the rule of
 *   ABNT NBR 5891 and IEEE 754 (banker's rounding);
 * - `trunc`: toward zero (2.9 → 2; −2.9 → −2);
 * - `expand`: any remainder away from zero (2.1 → 3; −2.1 → −3).
 */
function round(r: Rational, places: number, mode: RoundingMode): Rational {
  const scale = TEN ** BigInt(places)
  const numerator = r.n * scale
  const negative = numerator < ZERO
  const absolute = negative ? -numerator : numerator
  let quotient = absolute / r.d
  const rest = absolute % r.d

  if (rest !== ZERO) {
    const twice = rest * 2n
    const up =
      mode === 'expand' ||
      (mode === 'halfExpand' && twice >= r.d) ||
      (mode === 'halfEven' &&
        (twice > r.d || (twice === r.d && quotient % 2n === ONE)))
    if (up) quotient += ONE
  }

  return rational(negative ? -quotient : quotient, scale)
}

/** The decimal with exactly `places` places (`'2.50'`) of a rounded value. */
function decimalWithPlaces(r: Rational, places: number): string {
  // `r` is already rounded: `r.d` divides 10^places.
  return decimalOfScaled((r.n * TEN ** BigInt(places)) / r.d, places)
}

export {
  type Rational,
  rational,
  parseRational,
  add,
  subtract,
  multiply,
  divide,
  compare,
  finiteDecimalPlaces,
  exactText,
  round,
  decimalWithPlaces,
}
