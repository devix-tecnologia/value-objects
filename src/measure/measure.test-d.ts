import { describe, expectTypeOf, it } from 'vitest'
import {
  Measure,
  add,
  compare,
  convert,
  measure,
  subtract,
  type Dimension,
  type DimensionOf,
  type MeasureJSON,
  type MeasureOf,
  type Unit,
  type UnitOf,
  type VolumeUnit,
} from './index'

// Typestate in the devix-stack style (TS-06, negative proof): the dimension
// and the unit live in the type; conversion and operations across dimensions
// do not compile. Run by `pnpm test` (Vitest typecheck).

describe('Measure types', () => {
  it('the factory infers the dimension from the unit', () => {
    expectTypeOf(measure(10, 'liter')).toEqualTypeOf<
      Measure<'volume', 'liter'>
    >()
    expectTypeOf(measure('5', 'kilometer')).toEqualTypeOf<
      Measure<'length', 'kilometer'>
    >()
    expectTypeOf(Measure.of(1n, 'pound')).toEqualTypeOf<
      Measure<'mass', 'pound'>
    >()
    expectTypeOf(measure(10, 'liter').dimension).toEqualTypeOf<'volume'>()
    expectTypeOf(measure(10, 'liter').unit).toEqualTypeOf<'liter'>()
    expectTypeOf<MeasureOf<'hectare'>>().toEqualTypeOf<
      Measure<'area', 'hectare'>
    >()
  })

  it('the taxonomy: dimension of a unit, units of a dimension', () => {
    expectTypeOf<DimensionOf<'us-gallon'>>().toEqualTypeOf<'volume'>()
    expectTypeOf<DimensionOf<'minute'>>().toEqualTypeOf<'time'>()
    expectTypeOf<UnitOf<'volume'>>().toEqualTypeOf<VolumeUnit>()
  })

  it('convert keeps the dimension and puts the new unit in the type', () => {
    const liters = measure(10, 'liter')
    expectTypeOf(liters.convert('milliliter')).toEqualTypeOf<
      Measure<'volume', 'milliliter'>
    >()
    expectTypeOf(convert(liters, 'us-gallon')).toEqualTypeOf<
      Measure<'volume', 'us-gallon'>
    >()
  })

  it('conversion between dimensions does not compile', () => {
    const liters = measure(10, 'liter')
    // @ts-expect-error liter (volume) does not convert to meter (length)
    liters.convert('meter')
    // @ts-expect-error the function form refuses it too
    convert(liters, 'kilogram')
    // @ts-expect-error an unknown unit does not compile
    measure(10, 'parsec')
  })

  it('add and subtract keep the unit of the first', () => {
    const km = measure(1, 'kilometer')
    const m = measure(500, 'meter')
    expectTypeOf(km.add(m)).toEqualTypeOf<Measure<'length', 'kilometer'>>()
    expectTypeOf(m.subtract(km)).toEqualTypeOf<Measure<'length', 'meter'>>()
    expectTypeOf(add(km, m)).toEqualTypeOf<Measure<'length', 'kilometer'>>()
    expectTypeOf(subtract(m, km)).toEqualTypeOf<Measure<'length', 'meter'>>()
    expectTypeOf(km.compare(m)).toEqualTypeOf<-1 | 0 | 1>()
    expectTypeOf(compare(km, m)).toEqualTypeOf<-1 | 0 | 1>()
  })

  it('operations between dimensions do not compile', () => {
    const liters = measure(10, 'liter')
    const meters = measure(10, 'meter')
    // @ts-expect-error liter plus meter
    liters.add(meters)
    // @ts-expect-error liter minus meter
    liters.subtract(meters)
    // @ts-expect-error liter compared with meter
    liters.compare(meters)
    // @ts-expect-error liter equals meter: the typed overload refuses it
    liters.equals(meters as Measure<'volume', 'meter'>)
    // @ts-expect-error the function form does not infer a union of dimensions
    add(liters, meters)
    // @ts-expect-error volume and length do not mix
    subtract(liters, meters)
    // @ts-expect-error volume and length do not mix
    compare(liters, meters)
  })

  it('round keeps the type; toJSON carries dimension and unit', () => {
    const inches = measure(1, 'meter').convert('inch')
    expectTypeOf(inches.round(2)).toEqualTypeOf<Measure<'length', 'inch'>>()
    expectTypeOf(inches.toJSON()).toEqualTypeOf<MeasureJSON<'length', 'inch'>>()
    expectTypeOf(inches.value).toEqualTypeOf<string>()
    expectTypeOf(Measure.fromJSON({ unit: 'liter', value: '1' })).toEqualTypeOf<
      Measure<'volume', 'liter'>
    >()
  })

  it('a unit chosen at runtime gives the union', () => {
    const unit = 'liter' as Unit
    expectTypeOf(measure(1, unit).dimension).toEqualTypeOf<
      'length' | 'area' | 'volume' | 'mass' | 'time'
    >()
  })

  it('the constructor is private: use measure() or Measure.of()', () => {
    // @ts-expect-error private constructor
    new Measure(10, 'liter')
  })
})

describe('aliases em português', () => {
  it('Medida, medida, Grandeza e Unidade são os mesmos que Measure, measure, Dimension e Unit', async () => {
    const raiz = await import('../index.js')
    expectTypeOf(raiz.Medida).toEqualTypeOf(raiz.Measure)
    expectTypeOf(raiz.medida(10, 'liter')).toEqualTypeOf<Measure<'volume', 'liter'>>()
    expectTypeOf<import('../index.js').Grandeza>().toEqualTypeOf<Dimension>()
    expectTypeOf<import('../index.js').Unidade>().toEqualTypeOf<Unit>()
  })
})
