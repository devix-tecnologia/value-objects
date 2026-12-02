import type { IBaseClassText, ValidConfig } from '../types/base_class.js'
import type {
  Dimension,
  DimensionOf,
  FormatOptions,
  MeasureInput,
  MeasureJSON,
  NoInference,
  RoundingMode,
  Unit,
  UnitOf,
} from './measure.types.js'
import * as R from './rational.js'
import { DIMENSION_OF_UNIT, unitDefinition } from './units.js'

const ROUNDING_MODES: readonly RoundingMode[] = [
  'halfExpand',
  'halfEven',
  'trunc',
  'expand',
]

function dimensionOfUnit(unit: unknown): Dimension {
  const dimension =
    typeof unit === 'string' ? DIMENSION_OF_UNIT.get(unit) : undefined
  if (dimension === undefined) {
    throw new TypeError(`Unknown unit: ${String(unit)}`)
  }
  return dimension
}

/** The input value as a rational, or `undefined` when it is not accepted. */
function parseInput(value: unknown): R.Rational | undefined {
  if (typeof value === 'bigint') return R.rational(value)
  if (typeof value === 'number') {
    // Safe integers only: a number with decimals was already rounded by
    // floating point (0.1 is not 0.1). Pass the decimal string.
    return Number.isSafeInteger(value) ? R.rational(BigInt(value)) : undefined
  }
  if (typeof value === 'string') return R.parseRational(value)
  return undefined
}

function checkDecimals(decimals: unknown): number {
  if (
    typeof decimals !== 'number' ||
    !Number.isInteger(decimals) ||
    decimals < 0 ||
    decimals > 100
  ) {
    throw new RangeError(
      `Decimal places must be an integer from 0 to 100, not ${String(decimals)}`
    )
  }
  return decimals
}

function checkMode(mode: unknown): RoundingMode {
  if (!ROUNDING_MODES.includes(mode as RoundingMode)) {
    throw new RangeError(`Unknown rounding mode: ${String(mode)}`)
  }
  return mode as RoundingMode
}

function factorOf(unit: Unit): R.Rational {
  return R.parseRational(unitDefinition(unit).factor) as R.Rational
}

/**
 * Measure (medida): a value in a unit, with the dimension and the unit in the
 * type.
 *
 * `Measure<'volume', 'liter'>` converts only to another unit of volume, and
 * adds, subtracts and compares only with another volume: liter with meter does
 * not compile. A JavaScript caller gets a `TypeError` at runtime.
 *
 * The value is exact: the conversion factors are exact decimals and the
 * arithmetic is rational (`bigint`), with no floating point. When a conversion
 * gives a repeating decimal (1 m in inches), the measure keeps the fraction;
 * rounding is always asked for, with the number of decimal places (`round`,
 * `format`).
 *
 * Create it with `measure(10, 'liter')` or `Measure.of(10, 'liter')`: the
 * dimension is inferred from the unit.
 */
class Measure<
  D extends Dimension = Dimension,
  U extends Unit = UnitOf<D>,
> implements IBaseClassText {
  private static readonly VERSION = '1.0.0'

  /** What is measured: `'length'`, `'area'`, `'volume'`, `'mass'` or `'time'`. */
  readonly dimension: D
  /** The unit: `'liter'`, `'meter'`... */
  readonly unit: U
  private readonly _value: R.Rational | undefined
  private readonly _input: unknown

  private constructor(input: unknown, unit: U, exact?: R.Rational) {
    this.dimension = dimensionOfUnit(unit) as D
    this.unit = unit
    this._input = input
    this._value = exact ?? parseInput(input)
  }

  /** Internal: a measure from a value that is already exact. */
  private static exact<D extends Dimension, U extends Unit>(
    value: R.Rational,
    unit: U
  ): Measure<D, U> {
    return new Measure<D, U>(R.exactText(value), unit, value)
  }

  /**
   * Creates a measure. Same as the `measure()` factory.
   *
   * @param value an integer (`10`), a decimal string (`'2.5'`, `'-0.75'`), a
   *   fraction (`'5000/127'`, as `value` returns a repeating decimal) or a
   *   `bigint` (`10n`). A number with decimals (`2.5`) gives an invalid
   *   measure: pass `'2.5'`.
   * @param unit the unit; the dimension comes from it.
   * @throws TypeError for an unknown unit
   */
  static of<U extends Unit>(value: MeasureInput, unit: U): MeasureOf<U> {
    return new Measure(value, unit) as MeasureOf<U>
  }

  /**
   * Rebuilds a measure from `toJSON()`. Checks the unit and, when present, the
   * dimension.
   *
   * @throws TypeError for an unknown unit, or a unit of another dimension
   */
  static fromJSON<U extends Unit>(json: {
    unit: U
    value: string
    dimension?: string
  }): MeasureOf<U> {
    const dimension = dimensionOfUnit(json?.unit)
    if (json.dimension !== undefined && json.dimension !== dimension) {
      throw new TypeError(
        `The unit ${json.unit} is of ${dimension}, not of ${json.dimension}`
      )
    }
    return Measure.of(json.value, json.unit)
  }

  get type(): string {
    return 'MEASURE'
  }

  get version(): string {
    return Measure.VERSION
  }

  get validation(): string {
    return 'Exact decimal value in a known unit (SI, Inmetro QGUM and the exact definitions of the non-SI units)'
  }

  /** The unit symbol: `'L'`, `'km'`, `'m²'`. */
  get symbol(): string {
    return unitDefinition(this.unit).symbol
  }

  /**
   * The exact value as text: the decimal (`'2.5'`) or, when repeating, the
   * fraction (`'5000/127'`). For a rounded decimal, use `round(decimals)`.
   *
   * @throws Error when the measure is invalid
   */
  get value(): string {
    return R.exactText(this.exactValue())
  }

  /** Is the value a finite decimal? `false` for a repeating one: round it first. */
  get isFiniteDecimal(): boolean {
    return R.finiteDecimalPlaces(this.exactValue()) !== undefined
  }

  /**
   * The value and the unit symbol, separated by a space as the SI asks:
   * `'10 L'`, `'2.5 km'`, `'5000/127 in'` (repeating: round it, or use
   * `format({ decimals })`).
   *
   * @throws Error when the measure is invalid
   */
  get formatted(): string {
    return `${this.value} ${this.symbol}`
  }

  /**
   * Formats with decimal places and locale: `format({ decimals: 2, locale:
   * 'pt-BR' })` gives `'2,50 L'`. Without `decimals`, the exact value (a
   * repeating decimal throws: give the decimals). The number goes to
   * `Intl.NumberFormat` as a decimal string, with no floating point.
   *
   * @throws RangeError for a repeating decimal without `decimals`, or invalid
   *   decimals or rounding mode
   */
  format(options: FormatOptions = {}): string {
    const value = this.exactValue()
    let decimal: string
    let places: number
    if (options.decimals === undefined) {
      const finite = R.finiteDecimalPlaces(value)
      if (finite === undefined) {
        throw new RangeError(
          `${R.exactText(value)} ${this.symbol} is a repeating decimal: give the decimals`
        )
      }
      places = finite
      decimal = R.exactText(value)
    } else {
      places = checkDecimals(options.decimals)
      const mode = checkMode(options.roundingMode ?? 'halfExpand')
      decimal = R.decimalWithPlaces(R.round(value, places, mode), places)
    }

    if (options.locale === undefined) return `${decimal} ${this.symbol}`

    const formatter = new Intl.NumberFormat(options.locale, {
      minimumFractionDigits: places,
      maximumFractionDigits: places,
    })
    // Intl.NumberFormat takes the decimal string and formats it without losing
    // digits (ECMA-402, Intl.NumberFormat v3; Node.js 22+).
    return `${formatter.format(decimal as unknown as number)} ${this.symbol}`
  }

  /**
   * Converts to another unit of the same dimension, losing nothing: the factor
   * is exact. `measure(10, 'liter').convert('milliliter')` is a
   * `Measure<'volume', 'milliliter'>` of 10000. Liter to meter does not
   * compile.
   *
   * @throws TypeError when the target is of another dimension (JavaScript call)
   * @throws Error when the measure is invalid
   */
  convert<T extends UnitOf<D>>(target: T): Measure<D, T> {
    const dimension = dimensionOfUnit(target)
    if (dimension !== this.dimension) {
      throw new TypeError(
        `Cannot convert ${this.dimension} (${this.unit}) to ${dimension} (${target})`
      )
    }
    return Measure.exact<D, T>(
      R.divide(
        R.multiply(this.exactValue(), factorOf(this.unit)),
        factorOf(target)
      ),
      target
    )
  }

  /**
   * Rounds to `decimals` decimal places, in the same unit. The modes are those
   * of `Intl.NumberFormat`: `'halfExpand'` (default, ties away from zero),
   * `'halfEven'` (ABNT NBR 5891, banker's rounding), `'trunc'` (toward zero)
   * and `'expand'` (away from zero).
   *
   * @throws RangeError for decimals outside 0–100 or an unknown mode
   */
  round(decimals: number, mode: RoundingMode = 'halfExpand'): Measure<D, U> {
    return Measure.exact<D, U>(
      R.round(this.exactValue(), checkDecimals(decimals), checkMode(mode)),
      this.unit
    )
  }

  /**
   * Adds another measure of the same dimension. The result is in this unit:
   * `1 km + 500 m = 1.5 km`.
   *
   * @throws TypeError when the other is of another dimension (JavaScript call)
   */
  add(other: Measure<D, UnitOf<D>>): Measure<D, U> {
    return Measure.exact<D, U>(
      R.add(this.exactValue(), this.inMyUnit(other, 'add')),
      this.unit
    )
  }

  /**
   * Subtracts another measure of the same dimension, in this unit. The result
   * may be negative.
   *
   * @throws TypeError when the other is of another dimension (JavaScript call)
   */
  subtract(other: Measure<D, UnitOf<D>>): Measure<D, U> {
    return Measure.exact<D, U>(
      R.subtract(this.exactValue(), this.inMyUnit(other, 'subtract')),
      this.unit
    )
  }

  /**
   * Compares with another measure of the same dimension, in any unit: -1 when
   * this one is smaller, 0 when equal, 1 when larger. Fits `Array.prototype.sort`.
   *
   * @throws TypeError when the other is of another dimension (JavaScript call)
   */
  compare(other: Measure<D, UnitOf<D>>): -1 | 0 | 1 {
    return R.compare(this.exactValue(), this.inMyUnit(other, 'compare'))
  }

  /**
   * The same quantity, in any unit of the dimension: `1 km` equals `1000 m`.
   * Another dimension, an invalid measure or something that is not a Measure:
   * `false`.
   */
  equals(other: Measure<D, UnitOf<D>>): boolean
  equals(other: unknown): boolean
  equals(other: unknown): boolean {
    if (!(other instanceof Measure)) return false
    if (!this.isValid() || !other.isValid()) return false
    if (other.dimension !== this.dimension) return false
    return this.compare(other as Measure<D, UnitOf<D>>) === 0
  }

  isValid(config: ValidConfig = { raiseException: false }): boolean {
    const valid = this._value !== undefined
    if (config.raiseException && !valid) {
      throw new Error(
        `Invalid measure: ${String(this._input)} (use an integer, a decimal string or a bigint)`
      )
    }
    return valid
  }

  /**
   * `{ type, dimension, unit, value, symbol }`, with the exact `value` (decimal
   * or fraction). `Measure.fromJSON` reads it back.
   *
   * @throws Error when the measure is invalid
   */
  toJSON(): MeasureJSON<D, U> {
    return {
      type: 'MEASURE',
      dimension: this.dimension,
      unit: this.unit,
      value: this.value,
      symbol: this.symbol,
    }
  }

  toString(): string {
    return this.formatted
  }

  private exactValue(): R.Rational {
    this.isValid({ raiseException: true })
    return this._value as R.Rational
  }

  /** The other measure converted to this unit, after the checks. */
  private inMyUnit(other: unknown, operation: string): R.Rational {
    if (!(other instanceof Measure)) {
      throw new TypeError(`Can only ${operation} a Measure`)
    }
    if (other.dimension !== this.dimension) {
      throw new TypeError(
        `Cannot ${operation} ${this.dimension} (${this.unit}) and ${other.dimension} (${other.unit})`
      )
    }
    return (other as Measure<D, UnitOf<D>>)
      .convert(this.unit as unknown as UnitOf<D>)
      .exactValue()
  }
}

/** The measure of a unit: `MeasureOf<'liter'>` is `Measure<'volume', 'liter'>`. */
type MeasureOf<U extends Unit> = Measure<DimensionOf<U>, U>

/**
 * Creates a measure, with the dimension inferred from the unit:
 * `measure(10, 'liter')` is a `Measure<'volume', 'liter'>`.
 *
 * @param value an integer, a decimal string (`'2.5'`), a fraction (`'5000/127'`) or a `bigint`
 * @throws TypeError for an unknown unit
 */
function measure<U extends Unit>(value: MeasureInput, unit: U): MeasureOf<U> {
  return Measure.of(value, unit)
}

/** `m.convert(target)` as a function. Only units of the same dimension. */
function convert<D extends Dimension, T extends UnitOf<D>>(
  m: Measure<D, UnitOf<D>>,
  target: T
): Measure<D, T> {
  return m.convert(target)
}

/** `a.add(b)` as a function: the same dimension, in `a`'s unit. */
function add<D extends Dimension, U extends Unit>(
  a: Measure<D, U>,
  b: Measure<NoInference<D>, UnitOf<NoInference<D>>>
): Measure<D, U> {
  return a.add(b as Measure<D, UnitOf<D>>)
}

/** `a.subtract(b)` as a function: the same dimension, in `a`'s unit. */
function subtract<D extends Dimension, U extends Unit>(
  a: Measure<D, U>,
  b: Measure<NoInference<D>, UnitOf<NoInference<D>>>
): Measure<D, U> {
  return a.subtract(b as Measure<D, UnitOf<D>>)
}

/** `a.compare(b)` as a function: -1, 0 or 1. */
function compare<D extends Dimension>(
  a: Measure<D, UnitOf<D>>,
  b: Measure<NoInference<D>, UnitOf<NoInference<D>>>
): -1 | 0 | 1 {
  return a.compare(b as Measure<D, UnitOf<D>>)
}

export { Measure, measure, convert, add, subtract, compare, type MeasureOf }
