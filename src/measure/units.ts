import type {
  Dimension,
  Unit,
  UnitOf,
  UnitsByDimension,
} from './measure.types.js'

/**
 * A unit: its symbol and the exact factor to the coherent SI unit of its
 * dimension (m, m², m³, kg, s), as a decimal string. `source` says where the
 * factor comes from.
 */
type UnitDefinition = {
  readonly symbol: string
  readonly factor: string
  readonly source: string
}

/*
 * Sources:
 * - SI: BIPM, "The International System of Units (SI)", 9th edition (2019):
 *   prefixes (Table 7) and non-SI units accepted for use with the SI (Table 8:
 *   minute, hour, day, are, hectare, liter, tonne).
 * - QGUM: Quadro Geral de Unidades de Medida adopted by Brazil, Inmetro
 *   Ordinance 615/2023, aligned with the SI (liter with the symbol L, 16th
 *   CGPM, 1979, Resolution 6).
 * - NIST HB44: NIST Handbook 44 (2026), Appendix C, "General Tables of Units of
 *   Measurement": the international yard and pound (1959) and the
 *   international foot as the only foot from 2023-01-01 (Federal Register,
 *   85 FR 62698, 2020-10-05).
 * - NIST SP 811: "Guide for the Use of the SI", Appendix B.8; the factors in
 *   boldface are exact.
 */
const SI_PREFIX = 'SI (BIPM, 9th ed.), prefixes (Table 7)'
const SI_TABLE_8 = 'SI (BIPM, 9th ed.), Table 8'
const NIST_HB44 = 'NIST Handbook 44 (2026), Appendix C'
const NIST_SP811 = 'NIST SP 811, Appendix B.8 (exact factor)'

const UNITS: {
  readonly [D in Dimension]: {
    readonly [U in UnitsByDimension[D]]: UnitDefinition
  }
} = {
  length: {
    millimeter: { symbol: 'mm', factor: '0.001', source: SI_PREFIX },
    centimeter: { symbol: 'cm', factor: '0.01', source: SI_PREFIX },
    meter: { symbol: 'm', factor: '1', source: 'SI base unit' },
    kilometer: { symbol: 'km', factor: '1000', source: SI_PREFIX },
    // 1 in = 0.0254 m; 1 ft = 12 in = 0.3048 m; 1 yd = 3 ft; 1 mi = 5280 ft.
    inch: { symbol: 'in', factor: '0.0254', source: NIST_HB44 },
    foot: { symbol: 'ft', factor: '0.3048', source: NIST_HB44 },
    yard: { symbol: 'yd', factor: '0.9144', source: NIST_SP811 },
    mile: { symbol: 'mi', factor: '1609.344', source: NIST_HB44 },
  },
  area: {
    'square-centimeter': { symbol: 'cm²', factor: '0.0001', source: SI_PREFIX },
    'square-meter': { symbol: 'm²', factor: '1', source: 'SI coherent unit' },
    'square-kilometer': {
      symbol: 'km²',
      factor: '1000000',
      source: SI_PREFIX,
    },
    are: { symbol: 'a', factor: '100', source: SI_TABLE_8 },
    hectare: { symbol: 'ha', factor: '10000', source: SI_TABLE_8 },
    // 1 ft² = 0.3048² m².
    'square-foot': { symbol: 'ft²', factor: '0.09290304', source: NIST_SP811 },
    // International acre: 43 560 ft² = 4046.856 422 4 m². The acre of the U.S.
    // survey foot (4046.873 m², approximate) is legacy since 2023.
    acre: { symbol: 'ac', factor: '4046.8564224', source: NIST_HB44 },
  },
  volume: {
    milliliter: { symbol: 'mL', factor: '0.000001', source: SI_TABLE_8 },
    liter: { symbol: 'L', factor: '0.001', source: SI_TABLE_8 },
    'cubic-centimeter': {
      symbol: 'cm³',
      factor: '0.000001',
      source: SI_PREFIX,
    },
    'cubic-meter': { symbol: 'm³', factor: '1', source: 'SI coherent unit' },
    // U.S. gallon: 231 in³ = 3.785 411 784 L.
    'us-gallon': {
      symbol: 'US gal',
      factor: '0.003785411784',
      source: NIST_HB44,
    },
    // Imperial (British) gallon: 4.546 09 L.
    'imperial-gallon': {
      symbol: 'imp gal',
      factor: '0.00454609',
      source: NIST_SP811,
    },
    // Petroleum barrel: 42 U.S. gallons = 158.987 294 928 L. Other barrels
    // exist (31, 31½, 36, 40 gallons); this one is petroleum's.
    barrel: { symbol: 'bbl', factor: '0.158987294928', source: NIST_HB44 },
  },
  mass: {
    milligram: { symbol: 'mg', factor: '0.000001', source: SI_PREFIX },
    gram: { symbol: 'g', factor: '0.001', source: SI_PREFIX },
    kilogram: { symbol: 'kg', factor: '1', source: 'SI base unit' },
    tonne: { symbol: 't', factor: '1000', source: SI_TABLE_8 },
    // Avoirdupois pound: 0.453 592 37 kg; ounce = 1/16 lb.
    pound: { symbol: 'lb', factor: '0.45359237', source: NIST_HB44 },
    ounce: { symbol: 'oz', factor: '0.028349523125', source: NIST_HB44 },
  },
  time: {
    millisecond: { symbol: 'ms', factor: '0.001', source: SI_PREFIX },
    second: { symbol: 's', factor: '1', source: 'SI base unit' },
    minute: { symbol: 'min', factor: '60', source: SI_TABLE_8 },
    hour: { symbol: 'h', factor: '3600', source: SI_TABLE_8 },
    // 1 d = 86 400 s; leap seconds are not counted.
    day: { symbol: 'd', factor: '86400', source: SI_TABLE_8 },
  },
}

/** The dimensions, in the order of the table. */
const DIMENSIONS = Object.freeze(
  Object.keys(UNITS) as Dimension[]
) as readonly Dimension[]

/** The dimension of each unit, for the runtime checks. */
const DIMENSION_OF_UNIT: ReadonlyMap<string, Dimension> = new Map(
  DIMENSIONS.flatMap((dimension) =>
    Object.keys(UNITS[dimension]).map((unit) => [unit, dimension] as const)
  )
)

/**
 * The symbol, the exact factor to the SI unit and the source of a unit.
 *
 * @throws TypeError for an unknown unit
 */
function unitDefinition(unit: Unit): UnitDefinition {
  const dimension = DIMENSION_OF_UNIT.get(unit)
  if (dimension === undefined) {
    throw new TypeError(`Unknown unit: ${String(unit)}`)
  }
  return (UNITS[dimension] as Record<string, UnitDefinition>)[unit]
}

/** The units of a dimension, in the order of the table. */
function unitsOf<D extends Dimension>(dimension: D): readonly UnitOf<D>[] {
  return Object.keys(UNITS[dimension]) as UnitOf<D>[]
}

export {
  UNITS,
  DIMENSIONS,
  DIMENSION_OF_UNIT,
  unitDefinition,
  unitsOf,
  type UnitDefinition,
}
