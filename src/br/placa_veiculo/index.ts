import { IBaseClassText, ValidConfig } from '../../types/base_class.js'

type PlateFormat = 'ANTIGA' | 'MERCOSUL' | 'INVALID'

/*
 * Cores da Placa de Identificação Veicular (PIV, padrão Mercosul) conforme o
 * uso do veículo: Resolução Contran nº 969/2022, Anexo I, item 1.1/1.1.1 e
 * Tabela III (DOU de 24/06/2022, Edição 118, Seção 1, p. 57), que revogou a
 * Resolução nº 780/2019 a partir de 01/07/2022. A faixa superior é azul em
 * todas.
 *
 * As cores valem só para a PIV. A placa no padrão antigo tinha outra tabela de
 * cores, de outra resolução, que não está implementada: nela a categoria só
 * existe quando o uso é informado, e as cores da categoria continuam sendo as
 * da PIV.
 */

/** Usos do veículo da Tabela III da Resolução Contran nº 969/2022. */
const USOS_DO_VEICULO = Object.freeze([
  // Particular
  'particular',
  // Comercial
  'aluguel',
  'aprendizagem',
  // Oficial e representação
  'oficial',
  'representacao',
  // Diplomático e consular
  'missao-diplomatica',
  'corpo-consular',
  'corpo-diplomatico',
  'organismo-consular-ou-internacional',
  'acordo-de-cooperacao-internacional',
  // Especiais
  'experiencia',
  'fabricante',
  // Coleção
  'colecao-mercosul',
  'colecao-nacional',
] as const)

type UsoDoVeiculo = (typeof USOS_DO_VEICULO)[number]

/** Cores dos caracteres da Tabela III da Resolução Contran nº 969/2022. */
const CORES_DOS_CARACTERES = Object.freeze([
  'preta',
  'vermelha',
  'azul',
  'dourada',
  'verde',
  'cinza',
  'prata',
] as const)

type CorDosCaracteres = (typeof CORES_DOS_CARACTERES)[number]

type CorDoFundo = 'branca' | 'preta'

/** Particular: caracteres pretos, fundo branco. */
type CategoriaParticular = {
  grupo: 'particular'
  uso: 'particular'
  caracteres: 'preta'
  fundo: 'branca'
}

/**
 * Comercial (aluguel e aprendizagem): caracteres vermelhos, fundo branco.
 * `uso` fica `undefined` quando a categoria veio da cor.
 */
type CategoriaComercial = {
  grupo: 'comercial'
  uso: 'aluguel' | 'aprendizagem' | undefined
  caracteres: 'vermelha'
  fundo: 'branca'
}

/**
 * Oficial e representação: caracteres azuis, fundo branco.
 * `uso` fica `undefined` quando a categoria veio da cor.
 */
type CategoriaOficial = {
  grupo: 'oficial'
  uso: 'oficial' | 'representacao' | undefined
  caracteres: 'azul'
  fundo: 'branca'
}

/**
 * Missão diplomática, corpo consular, corpo diplomático, organismo consular
 * e/ou internacional e acordo de cooperação internacional: caracteres
 * dourados, fundo branco. `uso` fica `undefined` quando a categoria veio da cor.
 */
type CategoriaDiplomatica = {
  grupo: 'diplomatico'
  uso:
    | 'missao-diplomatica'
    | 'corpo-consular'
    | 'corpo-diplomatico'
    | 'organismo-consular-ou-internacional'
    | 'acordo-de-cooperacao-internacional'
    | undefined
  caracteres: 'dourada'
  fundo: 'branca'
}

/**
 * Especiais (experiência e fabricantes de veículos, peças e implementos):
 * caracteres verdes, fundo branco. `uso` fica `undefined` quando a categoria
 * veio da cor.
 */
type CategoriaEspecial = {
  grupo: 'especial'
  uso: 'experiencia' | 'fabricante' | undefined
  caracteres: 'verde'
  fundo: 'branca'
}

/** Coleção, uso no âmbito do Mercosul: caracteres cinza, fundo branco. */
type CategoriaColecaoMercosul = {
  grupo: 'colecao'
  uso: 'colecao-mercosul'
  caracteres: 'cinza'
  fundo: 'branca'
}

/** Coleção, uso restrito ao território nacional: caracteres prata, fundo preto. */
type CategoriaColecaoNacional = {
  grupo: 'colecao'
  uso: 'colecao-nacional'
  caracteres: 'prata'
  fundo: 'preta'
}

type CategoriaColecao = CategoriaColecaoMercosul | CategoriaColecaoNacional

/** Categoria da placa pelo uso do veículo, discriminada por `grupo`. */
type CategoriaDaPlaca =
  | CategoriaParticular
  | CategoriaComercial
  | CategoriaOficial
  | CategoriaDiplomatica
  | CategoriaEspecial
  | CategoriaColecao

type GrupoDaPlaca = CategoriaDaPlaca['grupo']

/**
 * Informação opcional para a categoria: o uso do veículo OU a cor dos
 * caracteres da placa, nunca os dois.
 */
type OpcoesDaPlaca =
  { uso: UsoDoVeiculo; cor?: never } | { cor: CorDosCaracteres; uso?: never }

/** A categoria com `uso` trocado por `U`. */
type ComUso<C, U> = { [K in keyof C]: K extends 'uso' ? U : C[K] }

/** A categoria de um uso, com o próprio uso. */
type CategoriaDoUso<U extends UsoDoVeiculo> = CategoriaDaPlaca extends infer C
  ? C extends CategoriaDaPlaca
    ? U extends C['uso']
      ? ComUso<C, U>
      : never
    : never
  : never

/**
 * A categoria de cada cor dos caracteres. Quando a cor serve a mais de um
 * uso, o uso fica `undefined`: a cor não diz qual é.
 */
type CategoriaDaCor = {
  preta: CategoriaParticular
  vermelha: ComUso<CategoriaComercial, undefined>
  azul: ComUso<CategoriaOficial, undefined>
  dourada: ComUso<CategoriaDiplomatica, undefined>
  verde: ComUso<CategoriaEspecial, undefined>
  cinza: CategoriaColecaoMercosul
  prata: CategoriaColecaoNacional
}

/**
 * A categoria que as opções dão. Pela cor, pode ser `undefined`: a cor só vale
 * para a PIV (Mercosul). Com o uso ou a cor sem literal (a união inteira), dá
 * a união `CategoriaDaPlaca`.
 */
type CategoriaDasOpcoes<O extends OpcoesDaPlaca | undefined> =
  O extends undefined
    ? undefined
    : O extends { uso: infer U extends UsoDoVeiculo }
      ? UsoDoVeiculo extends U
        ? CategoriaDaPlaca
        : CategoriaDoUso<U>
      : O extends { cor: infer C extends CorDosCaracteres }
        ? | (CorDosCaracteres extends C ? CategoriaDaPlaca : CategoriaDaCor[C])
          | undefined
        : undefined

/** Um campo da categoria, `undefined` quando não há categoria. */
type CampoDaCategoria<
  C,
  K extends keyof CategoriaDaPlaca,
> = C extends CategoriaDaPlaca ? C[K] : undefined

const CATEGORIA_DO_USO: { [U in UsoDoVeiculo]: CategoriaDoUso<U> } = {
  particular: {
    grupo: 'particular',
    uso: 'particular',
    caracteres: 'preta',
    fundo: 'branca',
  },
  aluguel: {
    grupo: 'comercial',
    uso: 'aluguel',
    caracteres: 'vermelha',
    fundo: 'branca',
  },
  aprendizagem: {
    grupo: 'comercial',
    uso: 'aprendizagem',
    caracteres: 'vermelha',
    fundo: 'branca',
  },
  oficial: {
    grupo: 'oficial',
    uso: 'oficial',
    caracteres: 'azul',
    fundo: 'branca',
  },
  representacao: {
    grupo: 'oficial',
    uso: 'representacao',
    caracteres: 'azul',
    fundo: 'branca',
  },
  'missao-diplomatica': {
    grupo: 'diplomatico',
    uso: 'missao-diplomatica',
    caracteres: 'dourada',
    fundo: 'branca',
  },
  'corpo-consular': {
    grupo: 'diplomatico',
    uso: 'corpo-consular',
    caracteres: 'dourada',
    fundo: 'branca',
  },
  'corpo-diplomatico': {
    grupo: 'diplomatico',
    uso: 'corpo-diplomatico',
    caracteres: 'dourada',
    fundo: 'branca',
  },
  'organismo-consular-ou-internacional': {
    grupo: 'diplomatico',
    uso: 'organismo-consular-ou-internacional',
    caracteres: 'dourada',
    fundo: 'branca',
  },
  'acordo-de-cooperacao-internacional': {
    grupo: 'diplomatico',
    uso: 'acordo-de-cooperacao-internacional',
    caracteres: 'dourada',
    fundo: 'branca',
  },
  experiencia: {
    grupo: 'especial',
    uso: 'experiencia',
    caracteres: 'verde',
    fundo: 'branca',
  },
  fabricante: {
    grupo: 'especial',
    uso: 'fabricante',
    caracteres: 'verde',
    fundo: 'branca',
  },
  'colecao-mercosul': {
    grupo: 'colecao',
    uso: 'colecao-mercosul',
    caracteres: 'cinza',
    fundo: 'branca',
  },
  'colecao-nacional': {
    grupo: 'colecao',
    uso: 'colecao-nacional',
    caracteres: 'prata',
    fundo: 'preta',
  },
}

const CATEGORIA_DA_COR: CategoriaDaCor = {
  preta: CATEGORIA_DO_USO.particular,
  vermelha: {
    grupo: 'comercial',
    uso: undefined,
    caracteres: 'vermelha',
    fundo: 'branca',
  },
  azul: {
    grupo: 'oficial',
    uso: undefined,
    caracteres: 'azul',
    fundo: 'branca',
  },
  dourada: {
    grupo: 'diplomatico',
    uso: undefined,
    caracteres: 'dourada',
    fundo: 'branca',
  },
  verde: {
    grupo: 'especial',
    uso: undefined,
    caracteres: 'verde',
    fundo: 'branca',
  },
  cinza: CATEGORIA_DO_USO['colecao-mercosul'],
  prata: CATEGORIA_DO_USO['colecao-nacional'],
}

function ehUmDos<T extends string>(
  lista: readonly T[],
  valor: unknown
): valor is T {
  return (
    typeof valor === 'string' && (lista as readonly string[]).includes(valor)
  )
}

/**
 * Value Object para Placa de Veículo brasileira.
 * Suporta dois formatos:
 * - Formato Antigo: ABC1234 (3 letras + 4 números)
 * - Formato Mercosul: ABC1D23 (3 letras + 1 número + 1 letra + 2 números)
 *
 * Opcionalmente recebe o uso do veículo ou a cor dos caracteres e dá a
 * categoria (Resolução Contran nº 969/2022, Anexo I, Tabela III). O tipo da
 * categoria acompanha a opção: `{ uso: 'aluguel' }` dá `grupo: 'comercial'`,
 * `caracteres: 'vermelha'` e `uso: 'aluguel'` no próprio tipo.
 */
class PlacaVeiculo<
  O extends OpcoesDaPlaca | undefined = OpcoesDaPlaca | undefined,
> implements IBaseClassText {
  private _plate: string
  private _format: PlateFormat
  private _isValid: boolean = false
  private _categoria: CategoriaDaPlaca | undefined
  private static readonly VERSION = '1.0.0'

  /**
   * @param plate a placa, com ou sem hífen e espaços
   * @param opcoes `{ uso }` ou `{ cor }` (dos caracteres), nunca os dois. A cor
   *   só dá categoria na placa Mercosul; o uso dá em qualquer formato.
   * @throws Error quando as opções trazem uso e cor juntos, ou um uso ou uma
   *   cor fora da Tabela III
   */
  constructor(plate: string, opcoes?: O) {
    const normalized = this.normalizePlate(plate)
    this._plate = normalized
    this._format = this.detectFormat(normalized)
    this._isValid = this._format !== 'INVALID'
    this._categoria = this.categoriaDasOpcoes(opcoes)
  }

  private categoriaDasOpcoes(
    opcoes: OpcoesDaPlaca | undefined
  ): CategoriaDaPlaca | undefined {
    if (opcoes === undefined || opcoes === null) return undefined

    const { uso, cor } = opcoes
    if (uso !== undefined && cor !== undefined) {
      throw new Error('Informe o uso do veículo ou a cor da placa, não os dois')
    }
    if (uso !== undefined) {
      if (!ehUmDos(USOS_DO_VEICULO, uso)) {
        throw new Error(`Uso do veículo desconhecido: ${String(uso)}`)
      }
      return { ...CATEGORIA_DO_USO[uso] }
    }
    if (cor !== undefined) {
      if (!ehUmDos(CORES_DOS_CARACTERES, cor)) {
        throw new Error(`Cor dos caracteres desconhecida: ${String(cor)}`)
      }
      // As cores da Tabela III são da PIV (Mercosul).
      return this._format === 'MERCOSUL'
        ? { ...CATEGORIA_DA_COR[cor] }
        : undefined
    }
    return undefined
  }

  private normalizePlate(plate: string): string {
    // Remove espaços, hífens e converte para maiúsculas
    return plate.replace(/[\s\-]+/g, '').toUpperCase()
  }

  private detectFormat(plate: string): PlateFormat {
    // Formato Antigo: ABC1234
    const oldPattern = /^[A-Z]{3}\d{4}$/
    // Formato Mercosul: ABC1D23
    const mercosulPattern = /^[A-Z]{3}\d[A-Z]\d{2}$/

    if (oldPattern.test(plate)) {
      return 'ANTIGA'
    }

    if (mercosulPattern.test(plate)) {
      return 'MERCOSUL'
    }

    return 'INVALID'
  }

  get type(): string {
    return 'VEHICLE_PLATE'
  }

  get version(): string {
    return PlacaVeiculo.VERSION
  }

  get validation(): string {
    return 'Validação de formato de placa brasileira (Antiga e Mercosul)'
  }

  get format(): PlateFormat {
    return this._format
  }

  get formatted(): string {
    this.isValid({ raiseException: true })

    if (this._format === 'ANTIGA') {
      // ABC-1234
      return `${this._plate.slice(0, 3)}-${this._plate.slice(3)}`
    }

    // ABC1D23: a placa Mercosul não tem hífen (Contran, Resolução nº 780/2019)
    return this._plate
  }

  get unformatted(): string {
    this.isValid({ raiseException: true })
    return this._plate
  }

  /**
   * Categoria pelo uso do veículo (Resolução Contran nº 969/2022, Anexo I,
   * Tabela III), ou `undefined` sem uso nem cor. As cores são as da PIV.
   */
  get categoria(): CategoriaDasOpcoes<O> {
    return this._categoria as CategoriaDasOpcoes<O>
  }

  /** Grupo da categoria (`particular`, `comercial`...), ou `undefined`. */
  get grupo(): CampoDaCategoria<CategoriaDasOpcoes<O>, 'grupo'> {
    return this._categoria?.grupo as CampoDaCategoria<
      CategoriaDasOpcoes<O>,
      'grupo'
    >
  }

  /** Uso do veículo, ou `undefined` sem uso ou quando a cor não o define. */
  get uso(): CampoDaCategoria<CategoriaDasOpcoes<O>, 'uso'> {
    return this._categoria?.uso as CampoDaCategoria<
      CategoriaDasOpcoes<O>,
      'uso'
    >
  }

  toJSON(): object {
    return {
      type: this.type,
      value: this.unformatted,
      formatted: this.formatted,
      format: this.format,
      isValid: this._isValid,
      version: this.version,
      ...(this._categoria ? { categoria: { ...this._categoria } } : {}),
    }
  }

  toString(): string {
    return this.formatted
  }

  isValid(config: ValidConfig = { raiseException: false }): boolean {
    if (config.raiseException && !this._isValid) {
      throw new Error('Invalid vehicle plate')
    }
    return this._isValid
  }

  /** Compara só os caracteres; o uso e a cor não entram. */
  equals(other: PlacaVeiculo | unknown): boolean {
    if (!this._isValid) return false

    try {
      const otherPlate =
        other instanceof PlacaVeiculo
          ? other
          : new PlacaVeiculo(other as string)
      return this.unformatted === otherPlate.unformatted
    } catch {
      return false
    }
  }

  /**
   * Verifica se a placa está no formato Mercosul
   */
  isMercosul(): boolean {
    return this._format === 'MERCOSUL'
  }

  /**
   * Verifica se a placa está no formato antigo
   */
  isOldFormat(): boolean {
    return this._format === 'ANTIGA'
  }
}

export {
  PlacaVeiculo,
  USOS_DO_VEICULO,
  CORES_DOS_CARACTERES,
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
}
