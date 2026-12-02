// Measure (medida): a value in a unit, with the dimension and the unit in the type.
export {
  Measure,
  measure,
  convert,
  add,
  subtract,
  compare,
  type MeasureOf,
} from './measure.js'
export {
  DIMENSIONS,
  unitsOf,
  unitDefinition,
  type UnitDefinition,
} from './units.js'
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
} from './measure.types.js'
