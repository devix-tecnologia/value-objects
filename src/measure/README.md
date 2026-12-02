# Measure

A value in a unit — `10 L`, `5 km`, `2 m²` — with the **dimension** and the **unit** in the
type. Conversions are exact (no floating point) and only between units of the same dimension:
liters to meters does not compile.

```typescript
import { measure, Measure } from '@devix-tecnologia/value-objects'
```

## Taxonomy

Following the International System of Units (SI) and the Brazilian _Quadro Geral de Unidades de
Medida_ (Inmetro), which adopts it:

| Term                   | What it is                     | In the type                                                       |
| ---------------------- | ------------------------------ | ----------------------------------------------------------------- |
| Dimension (_grandeza_) | What is measured               | `Dimension`: `'length' \| 'area' \| 'volume' \| 'mass' \| 'time'` |
| Unit (_unidade_)       | The ruler of a dimension       | `UnitOf<'volume'>`: `'liter' \| 'milliliter' \| …`                |
| Measure (_medida_)     | The value object: value + unit | `Measure<'volume', 'liter'>`                                      |

## Usage

```typescript
const tank = measure(50, 'liter') // Measure<'volume', 'liter'>
tank.dimension // 'volume'
tank.unit // 'liter'
tank.value // '50' (exact decimal, as a string)
tank.formatted // '50 L'

measure('2.5', 'kilometer').formatted // '2.5 km'
measure(10n, 'meter').formatted // '10 m'
Measure.of(3, 'hour').formatted // '3 h' (same as measure())
```

The value is an integer, a decimal string (with a dot) or a `bigint`. A number with decimals
(`2.5`) gives an invalid measure — in floating point `0.1` is not 0.1 — so pass `'2.5'`. A
malformed string (`'1,5'`, `'1e3'`, `'abc'`) is invalid too; `isValid()` tells, and reading the
value of an invalid measure throws. An unknown unit throws a `TypeError`.

### Conversion

```typescript
const liters = measure(10, 'liter')

liters.convert('milliliter') // Measure<'volume', 'milliliter'>: '10000 mL'
liters.convert('us-gallon').round(3).formatted // '2.642 US gal'
measure(1, 'mile').convert('meter').value // '1609.344'
measure(90, 'minute').convert('hour').formatted // '1.5 h'

liters.convert('meter') // ✗ does not compile: volume is not length
```

`convert(m, unit)` is the same as a function. The factors are exact, so a round trip loses
nothing. When the result is a repeating decimal (1 m is 5000/127 in), the measure keeps the
exact fraction until you round it:

```typescript
const inches = measure(1, 'meter').convert('inch')
inches.value // '5000/127'
inches.isFiniteDecimal // false
inches.round(4).formatted // '39.3701 in'
inches.convert('meter').value // '1' (exact)
```

### Rounding and formatting

Rounding is always explicit, with the number of decimal places. The modes have the names of
`Intl.NumberFormat`'s `roundingMode`:

| Mode                     | 2.5 → | −2.5 → | 2.1 → |
| ------------------------ | ----- | ------ | ----- |
| `'halfExpand'` (default) | 3     | −3     | 2     |
| `'halfEven'`             | 2     | −2     | 2     |
| `'trunc'`                | 2     | −2     | 2     |
| `'expand'`               | 3     | −3     | 3     |

`'halfEven'` is the rule of ABNT NBR 5891 (banker's rounding).

```typescript
const m = measure('2.5', 'liter')
m.round(0).value // '3'
m.round(0, 'halfEven').value // '2'

m.format({ decimals: 2 }) // '2.50 L'
m.format({ decimals: 2, locale: 'pt-BR' }) // '2,50 L'
measure('1234567.891', 'meter').format({ locale: 'pt-BR' }) // '1.234.567,891 m'
```

`format` hands the decimal to `Intl.NumberFormat` as a string, so no digit is lost. Without
`decimals` it prints the exact value, and a repeating decimal throws a `RangeError` (give the
decimals). The symbol follows the SI: after the number, separated by a space.

### Operations in the same dimension

```typescript
const km = measure(1, 'kilometer')

km.add(measure(500, 'meter')).formatted // '1.5 km' (in the unit of the first)
km.subtract(measure(1500, 'meter')).formatted // '-0.5 km'
km.compare(measure(999, 'meter')) // 1 (-1, 0 or 1; fits Array.prototype.sort)
km.equals(measure(1000, 'meter')) // true: the same quantity, in any unit

measure(10, 'liter').add(measure(10, 'meter')) // ✗ does not compile
```

`add`, `subtract` and `compare` also exist as functions (`add(a, b)`), with the same checks.

From JavaScript, without the types, converting, adding, subtracting or comparing across
dimensions throws a `TypeError`; `equals` returns `false`.

### JSON

```typescript
measure('2.5', 'liter').toJSON()
// { type: 'MEASURE', dimension: 'volume', unit: 'liter', value: '2.5', symbol: 'L' }

Measure.fromJSON({ unit: 'liter', value: '2.5' }) // Measure<'volume', 'liter'>
```

`value` is the exact decimal, or the exact fraction (`'5000/127'`) for a repeating decimal, so
`toJSON` and `fromJSON` lose nothing.

### Units table

`unitsOf('volume')` lists the units of a dimension, `DIMENSIONS` the dimensions and
`unitDefinition('us-gallon')` gives `{ symbol, factor, source }`, the exact factor to the SI unit
and where it comes from.

## Units and sources

Every factor is exact and goes to the coherent SI unit of the dimension.

| Dimension | Unit                | Symbol    | Factor            | Source                                         |
| --------- | ------------------- | --------- | ----------------- | ---------------------------------------------- |
| length    | `millimeter`        | `mm`      | 0.001 m           | SI, prefixes                                   |
|           | `centimeter`        | `cm`      | 0.01 m            | SI, prefixes                                   |
|           | `meter`             | `m`       | 1 m               | SI base unit                                   |
|           | `kilometer`         | `km`      | 1000 m            | SI, prefixes                                   |
|           | `inch`              | `in`      | 0.0254 m          | International yard and pound (1959); NIST HB44 |
|           | `foot`              | `ft`      | 0.3048 m          | Same; the only foot since 2023 (85 FR 62698)   |
|           | `yard`              | `yd`      | 0.9144 m          | Same; NIST SP 811                              |
|           | `mile`              | `mi`      | 1609.344 m        | 5280 ft; NIST HB44                             |
| area      | `square-centimeter` | `cm²`     | 0.0001 m²         | SI, prefixes                                   |
|           | `square-meter`      | `m²`      | 1 m²              | SI coherent unit                               |
|           | `square-kilometer`  | `km²`     | 1 000 000 m²      | SI, prefixes                                   |
|           | `are`               | `a`       | 100 m²            | SI, Table 8                                    |
|           | `hectare`           | `ha`      | 10 000 m²         | SI, Table 8                                    |
|           | `square-foot`       | `ft²`     | 0.09290304 m²     | NIST SP 811                                    |
|           | `acre`              | `ac`      | 4046.8564224 m²   | 43 560 ft² (international foot); NIST HB44     |
| volume    | `milliliter`        | `mL`      | 0.000001 m³       | SI, Table 8                                    |
|           | `liter`             | `L`       | 0.001 m³          | SI, Table 8 (symbol L: 16th CGPM, 1979)        |
|           | `cubic-centimeter`  | `cm³`     | 0.000001 m³       | SI, prefixes                                   |
|           | `cubic-meter`       | `m³`      | 1 m³              | SI coherent unit                               |
|           | `us-gallon`         | `US gal`  | 0.003785411784 m³ | 231 in³; NIST HB44                             |
|           | `imperial-gallon`   | `imp gal` | 0.00454609 m³     | NIST SP 811 (exact)                            |
|           | `barrel`            | `bbl`     | 0.158987294928 m³ | 42 US gal (petroleum); NIST HB44               |
| mass      | `milligram`         | `mg`      | 0.000001 kg       | SI, prefixes                                   |
|           | `gram`              | `g`       | 0.001 kg          | SI, prefixes                                   |
|           | `kilogram`          | `kg`      | 1 kg              | SI base unit                                   |
|           | `tonne`             | `t`       | 1000 kg           | SI, Table 8                                    |
|           | `pound`             | `lb`      | 0.45359237 kg     | International yard and pound (1959); NIST HB44 |
|           | `ounce`             | `oz`      | 0.028349523125 kg | 1/16 lb (avoirdupois); NIST HB44               |
| time      | `millisecond`       | `ms`      | 0.001 s           | SI, prefixes                                   |
|           | `second`            | `s`       | 1 s               | SI base unit                                   |
|           | `minute`            | `min`     | 60 s              | SI, Table 8                                    |
|           | `hour`              | `h`       | 3600 s            | SI, Table 8                                    |
|           | `day`               | `d`       | 86 400 s          | SI, Table 8 (no leap second)                   |

Sources:

- **SI**: BIPM, [_The International System of Units (SI)_](https://www.bipm.org/en/publications/si-brochure),
  9th edition: prefixes (Table 7) and non-SI units accepted for use with the SI (Table 8).
- **Inmetro**: _Quadro Geral de Unidades de Medida_ adopted by Brazil, Inmetro Ordinance 615/2023,
  aligned with the SI.
- **NIST HB44**: [NIST Handbook 44](https://www.nist.gov/pml/owm/publications/nist-handbooks/handbook-44)
  (2026), Appendix C, _General Tables of Units of Measurement_.
- **NIST SP 811**: [_Guide for the Use of the SI_, Appendix B.8](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8);
  the factors in boldface are exact.

Month and year are not units here: they have no fixed duration. The U.S. survey foot and its
acre are left out: they are legacy since 2023. Other barrels (31, 36, 40 gallons) exist; `barrel`
is the petroleum one.

## Why money is not a Measure

A unit conversion is a **fixed, exact factor**: 1 in is 0.0254 m today and forever. Converting
between currencies depends on an **exchange rate**: external, dated, with a source and a spread.
Money is a value with a currency (ISO 4217), but turning reais into dollars is not a conversion
of units; it is a quote, and it belongs to the code that knows where the quote came from. That
is why the money value object on the [roadmap](../../README.md#roadmap) keeps the amount and the
currency together and does not convert.

## Next steps

Not in this version, on purpose:

- **Temperature**: the scales have an offset (°C = K − 273.15; °F), so a temperature is not a
  factor times a unit. It also needs two kinds — a temperature (20 °C) and a temperature
  difference (20 K) — because adding two temperatures makes no sense, but adding a difference
  does.
- **Derived dimensions**: speed (length ÷ time), density, flow; and area and volume as products
  of lengths (`2 m × 3 m = 6 m²`), with the dimension computed in the type.
- More units on request (nautical mile, fluid ounce, carat…).

## Validation rules

- The unit must be one of the table above (`TypeError` otherwise).
- The value is an integer `number` (safe integer), a `bigint`, a decimal string
  (`/^[+-]?\d+(\.\d+)?$/`) or a fraction string (`'5000/127'`, non-zero denominator).
- Converting, adding, subtracting and comparing require the same dimension.
