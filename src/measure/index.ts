// Measure (medida): a value in a unit, with the dimension and the unit in the type.
// `Medida` e `medida` são aliases em português (o mesmo construtor e a mesma fábrica), como `Telefone` e `ImagemBase64`.
export {
  Measure,
  Measure as Medida,
  measure,
  measure as medida,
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
  Dimension as Grandeza,
  LengthUnit,
  AreaUnit,
  VolumeUnit,
  MassUnit,
  TimeUnit,
  UnitsByDimension,
  UnitOf,
  Unit,
  Unit as Unidade,
  DimensionOf,
  MeasureInput,
  RoundingMode,
  FormatOptions,
  MeasureJSON,
} from './measure.types.js'
