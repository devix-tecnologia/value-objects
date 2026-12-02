/*
 * The taxonomy of the Measure follows the International System of Units (SI,
 * BIPM brochure, 9th edition) and the Brazilian Quadro Geral de Unidades de
 * Medida (Inmetro Ordinance 615/2023), which adopts it:
 *
 * - dimension (grandeza): what is measured (length, area, volume, mass, time);
 * - unit (unidade): the ruler of a dimension (meter, kilometer; liter, milliliter);
 * - measure (medida): the value object, a value in a unit.
 */

/** What is measured. Temperature and derived dimensions come in a later step. */
type Dimension = 'length' | 'area' | 'volume' | 'mass' | 'time'

/** Units of length. The SI base unit is the meter. */
type LengthUnit =
  | 'millimeter'
  | 'centimeter'
  | 'meter'
  | 'kilometer'
  | 'inch'
  | 'foot'
  | 'yard'
  | 'mile'

/** Units of area. The coherent SI unit is the square meter. */
type AreaUnit =
  | 'square-centimeter'
  | 'square-meter'
  | 'square-kilometer'
  | 'are'
  | 'hectare'
  | 'square-foot'
  | 'acre'

/** Units of volume. The coherent SI unit is the cubic meter. */
type VolumeUnit =
  | 'milliliter'
  | 'liter'
  | 'cubic-centimeter'
  | 'cubic-meter'
  | 'us-gallon'
  | 'imperial-gallon'
  | 'barrel'

/** Units of mass. The SI base unit is the kilogram. */
type MassUnit = 'milligram' | 'gram' | 'kilogram' | 'tonne' | 'pound' | 'ounce'

/**
 * Units of time. The SI base unit is the second. Month and year are left out:
 * they have no fixed duration.
 */
type TimeUnit = 'millisecond' | 'second' | 'minute' | 'hour' | 'day'

/** The units of each dimension. */
type UnitsByDimension = {
  length: LengthUnit
  area: AreaUnit
  volume: VolumeUnit
  mass: MassUnit
  time: TimeUnit
}

/** The units of a dimension (or of several, when `D` is a union). */
type UnitOf<D extends Dimension> = UnitsByDimension[D]

/** Every known unit. */
type Unit = UnitOf<Dimension>

/** The dimension of a unit: `DimensionOf<'liter'>` is `'volume'`. */
type DimensionOf<U extends Unit> = {
  [D in Dimension]: U extends UnitOf<D> ? D : never
}[Dimension]

/**
 * The input value: a (safe) integer number, a decimal string (`'10.5'`, with a
 * dot), a fraction string (`'5000/127'`) or a `bigint`. A number with decimals
 * is not accepted: `0.1` is no longer 0.1 in floating point. Pass `'0.1'`.
 */
type MeasureInput = number | string | bigint

/**
 * How to round, with the names of `Intl.NumberFormat`'s `roundingMode`.
 * See `Measure.round`.
 */
type RoundingMode = 'halfExpand' | 'halfEven' | 'trunc' | 'expand'

/** Options of `Measure.format`. */
type FormatOptions = {
  /** Decimal places; without them, the exact value (a repeating decimal needs them). */
  decimals?: number
  /** Rounding mode; `'halfExpand'` by default. */
  roundingMode?: RoundingMode
  /** Locale for `Intl.NumberFormat` (`'pt-BR'`, `'en-US'`...). */
  locale?: string | string[]
}

/** What `toJSON()` returns. */
type MeasureJSON<D extends Dimension = Dimension, U extends Unit = Unit> = {
  type: 'MEASURE'
  dimension: D
  unit: U
  /** Exact decimal (`'2.5'`) or, when repeating, the exact fraction (`'5000/127'`). */
  value: string
  symbol: string
}

/**
 * Stops TypeScript from inferring a type parameter from this position. It is
 * TypeScript 5.4's `NoInfer`, written so that older versions understand it.
 */
type NoInference<T> = [T][T extends unknown ? 0 : never]

export type {
  Dimension,
  LengthUnit,
  AreaUnit,
  VolumeUnit,
  MassUnit,
  TimeUnit,
  UnitsByDimension,
  UnitOf,
  Unit,
  DimensionOf,
  MeasureInput,
  RoundingMode,
  FormatOptions,
  MeasureJSON,
  NoInference,
}
