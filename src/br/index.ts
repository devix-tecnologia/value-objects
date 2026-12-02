// Regras brasileiras: `@devix-tecnologia/value-objects/br`.
// A raiz do pacote reexporta tudo daqui, para quem já importa de lá.
export { CpfCnpj } from './cpf_cnpj/index.js'
export {
  PlacaVeiculo,
  type PlateFormat,
  type VehicleUse,
  type CharacterColor,
  type BackgroundColor,
  type PlateGroup,
  type PlateCategory,
  type ParticularCategory,
  type CommercialCategory,
  type OfficialCategory,
  type DiplomaticCategory,
  type SpecialCategory,
  type CollectionCategory,
  type MercosulCollectionCategory,
  type NationalCollectionCategory,
  type PlateOptions,
  VEHICLE_USES,
  CHARACTER_COLORS,
} from './placa_veiculo/index.js'
