import { describe, expect, it } from 'vitest'
import {
  DIMENSIONS,
  Measure,
  add,
  compare,
  convert,
  measure,
  subtract,
  unitDefinition,
  unitsOf,
  type Unit,
} from './index'

// Exact factors and their sources: SI (BIPM, 9th ed.), Tables 7 and 8;
// Inmetro QGUM (Ordinance 615/2023); NIST Handbook 44 (2026), Appendix C;
// NIST SP 811, Appendix B.8 (boldface = exact).

describe('Measure: creation', () => {
  it('takes an integer, a decimal string, a fraction or a bigint', () => {
    expect(measure(10, 'liter').value).toBe('10')
    expect(measure('2.50', 'kilometer').value).toBe('2.5')
    expect(measure('-0.75', 'kilogram').value).toBe('-0.75')
    expect(measure(10n, 'meter').value).toBe('10')
    expect(measure('5000/127', 'inch').value).toBe('5000/127')
    expect(measure('10/4', 'inch').value).toBe('2.5')
    expect(Measure.of(3, 'hour').formatted).toBe('3 h')
  })

  it('gets the dimension from the unit', () => {
    expect(measure(10, 'liter').dimension).toBe('volume')
    expect(measure(10, 'meter').dimension).toBe('length')
    expect(measure(10, 'hectare').dimension).toBe('area')
    expect(measure(10, 'pound').dimension).toBe('mass')
    expect(measure(10, 'minute').dimension).toBe('time')
  })

  it('a number with decimals, NaN, Infinity or an unsafe integer is invalid', () => {
    for (const value of [
      2.5,
      0.1,
      Number.NaN,
      Infinity,
      Number.MAX_SAFE_INTEGER + 1,
    ]) {
      const m = measure(value, 'liter')
      expect(m.isValid()).toBe(false)
      expect(() => m.value).toThrow(/Invalid measure/)
      expect(() => m.isValid({ raiseException: true })).toThrow()
    }
  })

  it('a malformed string is invalid (comma, exponent, separators, zero denominator)', () => {
    for (const value of [
      '',
      'abc',
      '1,5',
      '1e3',
      '1.000.000',
      '.5',
      '5.',
      '1/0',
    ])
      expect(measure(value, 'liter').isValid()).toBe(false)
  })

  it('an unknown unit throws (JavaScript caller)', () => {
    expect(() => measure(10, 'parsec' as Unit)).toThrow(TypeError)
  })
})

describe('Measure: formatted, format, toJSON, toString', () => {
  it('formatted joins the value and the SI symbol with a space', () => {
    expect(measure(10, 'liter').formatted).toBe('10 L')
    expect(measure(50, 'liter').toString()).toBe('50 L')
    expect(measure(5, 'kilometer').formatted).toBe('5 km')
    expect(measure(2, 'square-meter').formatted).toBe('2 m²')
    expect(measure(1, 'cubic-meter').formatted).toBe('1 m³')
    expect(measure(250, 'milliliter').formatted).toBe('250 mL')
    expect(measure(1, 'tonne').formatted).toBe('1 t')
  })

  it('format with decimals, rounding mode and locale', () => {
    const m = measure('2.5', 'liter')
    expect(m.format({ decimals: 2 })).toBe('2.50 L')
    expect(m.format({ decimals: 2, locale: 'pt-BR' })).toBe('2,50 L')
    expect(m.format({ decimals: 0 })).toBe('3 L')
    expect(m.format({ decimals: 0, roundingMode: 'halfEven' })).toBe('2 L')
    expect(measure('1234567.891', 'meter').format({ locale: 'pt-BR' })).toBe(
      '1.234.567,891 m'
    )
    expect(measure('1234567.891', 'meter').format({ locale: 'en-US' })).toBe(
      '1,234,567.891 m'
    )
  })

  it('format keeps every digit (no floating point in Intl.NumberFormat)', () => {
    const m = measure('12345678901234567890.123456789', 'meter')
    expect(m.format({ locale: 'en-US' })).toBe(
      '12,345,678,901,234,567,890.123456789 m'
    )
  })

  it('format of a repeating decimal needs the decimals', () => {
    const inches = measure(1, 'meter').convert('inch')
    expect(() => inches.format()).toThrow(RangeError)
    expect(inches.format({ decimals: 3 })).toBe('39.370 in')
    expect(() => inches.format({ decimals: -1 })).toThrow(RangeError)
    expect(() => inches.format({ decimals: 1.5 })).toThrow(RangeError)
  })

  it('toJSON carries the dimension, the unit and the exact value as a string', () => {
    expect(measure('2.5', 'liter').toJSON()).toEqual({
      type: 'MEASURE',
      dimension: 'volume',
      unit: 'liter',
      value: '2.5',
      symbol: 'L',
    })
    expect(
      JSON.parse(JSON.stringify(measure(1, 'meter').convert('inch')))
    ).toMatchObject({
      unit: 'inch',
      value: '5000/127',
    })
  })

  it('fromJSON reads toJSON back, with nothing lost', () => {
    const inches = measure(1, 'meter').convert('inch')
    const back = Measure.fromJSON(JSON.parse(JSON.stringify(inches)))
    expect(back.equals(inches)).toBe(true)
    expect(back.convert('meter').value).toBe('1')
    expect(() =>
      Measure.fromJSON({ dimension: 'length', unit: 'liter', value: '1' })
    ).toThrow(TypeError)
  })

  it('metadata', () => {
    const m = measure(1, 'liter')
    expect(m.type).toBe('MEASURE')
    expect(m.version).toBe('1.0.0')
    expect(m.validation).toMatch(/SI/)
    expect(m.symbol).toBe('L')
  })
})

describe('Measure: exact conversion', () => {
  it.each([
    // SI prefixes and Table 8
    [10, 'liter', 'milliliter', '10000'],
    [1, 'cubic-meter', 'liter', '1000'],
    [1, 'liter', 'cubic-centimeter', '1000'],
    [5, 'kilometer', 'meter', '5000'],
    [1, 'hectare', 'square-meter', '10000'],
    [1, 'square-kilometer', 'hectare', '100'],
    [1, 'hectare', 'are', '100'],
    [1, 'tonne', 'kilogram', '1000'],
    [1, 'kilogram', 'milligram', '1000000'],
    [1, 'day', 'hour', '24'],
    [1, 'hour', 'second', '3600'],
    [90, 'minute', 'hour', '1.5'],
    [1, 'second', 'millisecond', '1000'],
    // Exact definitions of the non-SI units (NIST HB44 / SP 811)
    [1, 'inch', 'millimeter', '25.4'],
    [1, 'foot', 'meter', '0.3048'],
    [1, 'foot', 'inch', '12'],
    [1, 'yard', 'foot', '3'],
    [1, 'mile', 'meter', '1609.344'],
    [1, 'mile', 'foot', '5280'],
    [1, 'square-foot', 'square-meter', '0.09290304'],
    [1, 'acre', 'square-meter', '4046.8564224'],
    [1, 'acre', 'square-foot', '43560'],
    [1, 'us-gallon', 'liter', '3.785411784'],
    [1, 'imperial-gallon', 'liter', '4.54609'],
    [1, 'barrel', 'us-gallon', '42'],
    [1, 'barrel', 'liter', '158.987294928'],
    [1, 'pound', 'kilogram', '0.45359237'],
    [1, 'pound', 'ounce', '16'],
    [1, 'ounce', 'gram', '28.349523125'],
  ] as const)('%s %s = %s %s', (value, from, to, expected) => {
    expect(measure(value, from).convert(to).value).toBe(expected)
  })

  it('1 us-gallon is 231 cubic inches: 231 × (0.0254 m)³', () => {
    const cubicMeters = `${231n * 254n ** 3n}/${10n ** 12n}`
    expect(measure(cubicMeters, 'cubic-meter').convert('us-gallon').value).toBe(
      '1'
    )
  })

  it('a repeating result keeps the fraction; round asks for the decimals', () => {
    const inches = measure(1, 'meter').convert('inch')
    expect(inches.unit).toBe('inch')
    expect(inches.value).toBe('5000/127')
    expect(inches.isFiniteDecimal).toBe(false)
    expect(inches.round(4).value).toBe('39.3701')
    expect(inches.round(4).isFiniteDecimal).toBe(true)
    expect(inches.convert('meter').value).toBe('1')
    expect(measure(100, 'minute').convert('hour').round(2).formatted).toBe(
      '1.67 h'
    )
  })

  it('round trips lose nothing', () => {
    const units = unitsOf('volume')
    for (const from of units)
      for (const to of units)
        expect(measure('12.345', from).convert(to).convert(from).value).toBe(
          '12.345'
        )
  })

  it('convert as a function', () => {
    expect(convert(measure(10, 'liter'), 'milliliter').formatted).toBe(
      '10000 mL'
    )
  })

  it('conversion between dimensions throws (JavaScript caller)', () => {
    const liters = measure(10, 'liter') as unknown as Measure
    expect(() => liters.convert('meter' as never)).toThrow(TypeError)
    expect(() => liters.convert('meter' as never)).toThrow(
      /Cannot convert volume \(liter\) to length \(meter\)/
    )
  })

  it('converting an invalid measure throws', () => {
    expect(() => measure(0.5, 'liter').convert('milliliter')).toThrow(
      /Invalid measure/
    )
  })
})

describe('Measure: rounding', () => {
  it.each([
    ['2.5', 0, 'halfExpand', '3'],
    ['-2.5', 0, 'halfExpand', '-3'],
    ['2.5', 0, 'halfEven', '2'],
    ['3.5', 0, 'halfEven', '4'],
    ['2.51', 0, 'halfEven', '3'],
    ['2.9', 0, 'trunc', '2'],
    ['-2.9', 0, 'trunc', '-2'],
    ['2.1', 0, 'expand', '3'],
    ['-2.1', 0, 'expand', '-3'],
    ['1.005', 2, 'halfExpand', '1.01'],
    ['1.2345', 2, 'halfExpand', '1.23'],
    ['10', 2, 'halfExpand', '10'],
  ] as const)(
    '%s with %i decimals, %s = %s',
    (value, decimals, mode, expected) => {
      expect(measure(value, 'meter').round(decimals, mode).value).toBe(expected)
    }
  )

  it('the default mode is halfExpand, like Intl.NumberFormat', () => {
    expect(measure('0.125', 'meter').round(2).value).toBe('0.13')
  })

  it('invalid decimals or mode throw', () => {
    expect(() => measure(1, 'meter').round(-1)).toThrow(RangeError)
    expect(() => measure(1, 'meter').round(101)).toThrow(RangeError)
    expect(() => measure(1, 'meter').round(2, 'up' as never)).toThrow(
      RangeError
    )
  })
})

describe('Measure: operations in the same dimension', () => {
  it('add and subtract give the result in the unit of the first', () => {
    const km = measure(1, 'kilometer')
    expect(km.add(measure(500, 'meter')).formatted).toBe('1.5 km')
    expect(measure(500, 'meter').add(km).formatted).toBe('1500 m')
    expect(km.subtract(measure(1500, 'meter')).formatted).toBe('-0.5 km')
    expect(add(measure(10, 'liter'), measure(50, 'liter')).formatted).toBe(
      '60 L'
    )
    expect(
      subtract(measure(1, 'liter'), measure(250, 'milliliter')).formatted
    ).toBe('0.75 L')
  })

  it('compare in any unit of the dimension', () => {
    expect(measure(1, 'kilometer').compare(measure(999, 'meter'))).toBe(1)
    expect(measure(1, 'foot').compare(measure(12, 'inch'))).toBe(0)
    expect(compare(measure(1, 'pound'), measure(1, 'kilogram'))).toBe(-1)
    const sorted = [
      measure(1, 'mile'),
      measure(1, 'kilometer'),
      measure(1000, 'foot'),
    ].sort((a, b) => a.compare(b))
    expect(sorted.map((m) => m.unit)).toEqual(['foot', 'kilometer', 'mile'])
  })

  it('equals is the same quantity in any unit', () => {
    expect(measure(1, 'kilometer').equals(measure(1000, 'meter'))).toBe(true)
    expect(measure(1, 'liter').equals(measure(1000, 'milliliter'))).toBe(true)
    expect(measure(1, 'liter').equals(measure(1001, 'milliliter'))).toBe(false)
  })

  it('equals of another dimension, an invalid measure or another thing is false', () => {
    expect(measure(1, 'liter').equals(measure(1, 'meter'))).toBe(false)
    expect(measure(1, 'liter').equals(measure(0.5, 'liter'))).toBe(false)
    expect(measure(1, 'liter').equals('1 L')).toBe(false)
    expect(measure(0.5, 'liter').equals(measure(0.5, 'liter'))).toBe(false)
  })

  it('add, subtract and compare between dimensions throw (JavaScript caller)', () => {
    const liters = measure(10, 'liter') as unknown as Measure
    const meters = measure(10, 'meter') as unknown as Measure
    expect(() => liters.add(meters)).toThrow(
      /Cannot add volume \(liter\) and length \(meter\)/
    )
    expect(() => liters.subtract(meters)).toThrow(TypeError)
    expect(() => liters.compare(meters)).toThrow(TypeError)
    expect(() => liters.add(10 as never)).toThrow(/Can only add a Measure/)
  })
})

describe('units table', () => {
  it('every unit has a symbol, an exact decimal factor and a source', () => {
    for (const dimension of DIMENSIONS)
      for (const unit of unitsOf(dimension)) {
        const definition = unitDefinition(unit)
        expect(definition.symbol).not.toBe('')
        expect(definition.factor).toMatch(/^\d+(\.\d+)?$/)
        expect(definition.source).not.toBe('')
      }
  })

  it('the five dimensions of this step', () => {
    expect(DIMENSIONS).toEqual(['length', 'area', 'volume', 'mass', 'time'])
  })
})
