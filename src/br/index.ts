// Regras brasileiras: `@devix-tecnologia/value-objects/br`.
// A raiz do pacote reexporta tudo daqui, para quem já importa de lá.
export { CpfCnpj } from './cpf_cnpj/index.js'
export {
  PlacaVeiculo,
  type PlateFormat,
  type UsoDoVeiculo,
  type CorDosCaracteres,
  type CorDoFundo,
  type GrupoDaPlaca,
  type CategoriaDaPlaca,
  type CategoriaParticular,
  type CategoriaComercial,
  type CategoriaOficial,
  type CategoriaDiplomatica,
  type CategoriaEspecial,
  type CategoriaColecao,
  type CategoriaColecaoMercosul,
  type CategoriaColecaoNacional,
  type OpcoesDaPlaca,
  USOS_DO_VEICULO,
  CORES_DOS_CARACTERES,
} from './placa_veiculo/index.js'
