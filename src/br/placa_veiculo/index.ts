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
 *
 * Os nomes da API (membros, opções, tipos e constantes) estão em inglês, como
 * no resto do pacote; os valores (`'particular'`, `'aluguel'`, `'vermelha'`,
 * `'branca'`, os grupos `'comercial'`, `'colecao'`...) ficam em português,
 * porque são os termos da Resolução.
 */

/** Usos do veículo da Tabela III da Resolução Contran nº 969/2022. */
const VEHICLE_USES = Object.freeze([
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

type VehicleUse = (typeof VEHICLE_USES)[number]

/** Cores dos caracteres da Tabela III da Resolução Contran nº 969/2022. */
const CHARACTER_COLORS = Object.freeze([
  'preta',
  'vermelha',
  'azul',
  'dourada',
  'verde',
  'cinza',
  'prata',
] as const)

type CharacterColor = (typeof CHARACTER_COLORS)[number]

type BackgroundColor = 'branca' | 'preta'

/** Particular: caracteres pretos, fundo branco. */
type ParticularCategory = {
  group: 'particular'
  use: 'particular'
  characters: 'preta'
  background: 'branca'
}

/**
 * Comercial (aluguel e aprendizagem): caracteres vermelhos, fundo branco.
 * `use` fica `undefined` quando a categoria veio da cor.
 */
type CommercialCategory = {
  group: 'comercial'
  use: 'aluguel' | 'aprendizagem' | undefined
  characters: 'vermelha'
  background: 'branca'
}

/**
 * Oficial e representação: caracteres azuis, fundo branco.
 * `use` fica `undefined` quando a categoria veio da cor.
 */
type OfficialCategory = {
  group: 'oficial'
  use: 'oficial' | 'representacao' | undefined
  characters: 'azul'
  background: 'branca'
}

/**
 * Missão diplomática, corpo consular, corpo diplomático, organismo consular
 * e/ou internacional e acordo de cooperação internacional: caracteres
 * dourados, fundo branco. `use` fica `undefined` quando a categoria veio da cor.
 */
type DiplomaticCategory = {
  group: 'diplomatico'
  use:
    | 'missao-diplomatica'
    | 'corpo-consular'
    | 'corpo-diplomatico'
    | 'organismo-consular-ou-internacional'
    | 'acordo-de-cooperacao-internacional'
    | undefined
  characters: 'dourada'
  background: 'branca'
}

/**
 * Especiais (experiência e fabricantes de veículos, peças e implementos):
 * caracteres verdes, fundo branco. `use` fica `undefined` quando a categoria
 * veio da cor.
 */
type SpecialCategory = {
  group: 'especial'
  use: 'experiencia' | 'fabricante' | undefined
  characters: 'verde'
  background: 'branca'
}

/** Coleção, uso no âmbito do Mercosul: caracteres cinza, fundo branco. */
type MercosulCollectionCategory = {
  group: 'colecao'
  use: 'colecao-mercosul'
  characters: 'cinza'
  background: 'branca'
}

/** Coleção, uso restrito ao território nacional: caracteres prata, fundo preto. */
type NationalCollectionCategory = {
  group: 'colecao'
  use: 'colecao-nacional'
  characters: 'prata'
  background: 'preta'
}

type CollectionCategory =
  MercosulCollectionCategory | NationalCollectionCategory

/** Categoria da placa pelo uso do veículo, discriminada por `group`. */
type PlateCategory =
  | ParticularCategory
  | CommercialCategory
  | OfficialCategory
  | DiplomaticCategory
  | SpecialCategory
  | CollectionCategory

type PlateGroup = PlateCategory['group']

/**
 * Informação opcional para a categoria: o uso do veículo OU a cor dos
 * caracteres da placa, nunca os dois.
 */
type PlateOptions =
  { use: VehicleUse; color?: never } | { color: CharacterColor; use?: never }

/** A categoria com `use` trocado por `U`. */
type WithUse<C, U> = { [K in keyof C]: K extends 'use' ? U : C[K] }

/** A categoria de um uso, com o próprio uso. */
type CategoryOfUse<U extends VehicleUse> = PlateCategory extends infer C
  ? C extends PlateCategory
    ? U extends C['use']
      ? WithUse<C, U>
      : never
    : never
  : never

/**
 * A categoria de cada cor dos caracteres. Quando a cor serve a mais de um
 * uso, o uso fica `undefined`: a cor não diz qual é.
 */
type CategoryOfColor = {
  preta: ParticularCategory
  vermelha: WithUse<CommercialCategory, undefined>
  azul: WithUse<OfficialCategory, undefined>
  dourada: WithUse<DiplomaticCategory, undefined>
  verde: WithUse<SpecialCategory, undefined>
  cinza: MercosulCollectionCategory
  prata: NationalCollectionCategory
}

/**
 * A categoria que as opções dão. Pela cor, pode ser `undefined`: a cor só vale
 * para a PIV (Mercosul). Com o uso ou a cor sem literal (a união inteira), dá
 * a união `PlateCategory`.
 */
type CategoryOfOptions<O extends PlateOptions | undefined> = O extends undefined
  ? undefined
  : O extends { use: infer U extends VehicleUse }
    ? VehicleUse extends U
      ? PlateCategory
      : CategoryOfUse<U>
    : O extends { color: infer C extends CharacterColor }
      ? | (CharacterColor extends C ? PlateCategory : CategoryOfColor[C])
        | undefined
      : undefined

/** Um campo da categoria, `undefined` quando não há categoria. */
type CategoryField<C, K extends keyof PlateCategory> = C extends PlateCategory
  ? C[K]
  : undefined

const CATEGORY_OF_USE: { [U in VehicleUse]: CategoryOfUse<U> } = {
  particular: {
    group: 'particular',
    use: 'particular',
    characters: 'preta',
    background: 'branca',
  },
  aluguel: {
    group: 'comercial',
    use: 'aluguel',
    characters: 'vermelha',
    background: 'branca',
  },
  aprendizagem: {
    group: 'comercial',
    use: 'aprendizagem',
    characters: 'vermelha',
    background: 'branca',
  },
  oficial: {
    group: 'oficial',
    use: 'oficial',
    characters: 'azul',
    background: 'branca',
  },
  representacao: {
    group: 'oficial',
    use: 'representacao',
    characters: 'azul',
    background: 'branca',
  },
  'missao-diplomatica': {
    group: 'diplomatico',
    use: 'missao-diplomatica',
    characters: 'dourada',
    background: 'branca',
  },
  'corpo-consular': {
    group: 'diplomatico',
    use: 'corpo-consular',
    characters: 'dourada',
    background: 'branca',
  },
  'corpo-diplomatico': {
    group: 'diplomatico',
    use: 'corpo-diplomatico',
    characters: 'dourada',
    background: 'branca',
  },
  'organismo-consular-ou-internacional': {
    group: 'diplomatico',
    use: 'organismo-consular-ou-internacional',
    characters: 'dourada',
    background: 'branca',
  },
  'acordo-de-cooperacao-internacional': {
    group: 'diplomatico',
    use: 'acordo-de-cooperacao-internacional',
    characters: 'dourada',
    background: 'branca',
  },
  experiencia: {
    group: 'especial',
    use: 'experiencia',
    characters: 'verde',
    background: 'branca',
  },
  fabricante: {
    group: 'especial',
    use: 'fabricante',
    characters: 'verde',
    background: 'branca',
  },
  'colecao-mercosul': {
    group: 'colecao',
    use: 'colecao-mercosul',
    characters: 'cinza',
    background: 'branca',
  },
  'colecao-nacional': {
    group: 'colecao',
    use: 'colecao-nacional',
    characters: 'prata',
    background: 'preta',
  },
}

const CATEGORY_OF_COLOR: CategoryOfColor = {
  preta: CATEGORY_OF_USE.particular,
  vermelha: {
    group: 'comercial',
    use: undefined,
    characters: 'vermelha',
    background: 'branca',
  },
  azul: {
    group: 'oficial',
    use: undefined,
    characters: 'azul',
    background: 'branca',
  },
  dourada: {
    group: 'diplomatico',
    use: undefined,
    characters: 'dourada',
    background: 'branca',
  },
  verde: {
    group: 'especial',
    use: undefined,
    characters: 'verde',
    background: 'branca',
  },
  cinza: CATEGORY_OF_USE['colecao-mercosul'],
  prata: CATEGORY_OF_USE['colecao-nacional'],
}

function isOneOf<T extends string>(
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
 * categoria acompanha a opção: `{ use: 'aluguel' }` dá `group: 'comercial'`,
 * `characters: 'vermelha'` e `use: 'aluguel'` no próprio tipo.
 */
class PlacaVeiculo<
  O extends PlateOptions | undefined = PlateOptions | undefined,
> implements IBaseClassText {
  private _plate: string
  private _format: PlateFormat
  private _isValid: boolean = false
  private _category: PlateCategory | undefined
  private static readonly VERSION = '1.0.0'

  /**
   * @param plate a placa, com ou sem hífen e espaços
   * @param options `{ use }` ou `{ color }` (dos caracteres), nunca os dois. A cor
   *   só dá categoria na placa Mercosul; o uso dá em qualquer formato.
   * @throws Error quando as opções trazem uso e cor juntos, ou um uso ou uma
   *   cor fora da Tabela III
   */
  constructor(plate: string, options?: O) {
    const normalized = this.normalizePlate(plate)
    this._plate = normalized
    this._format = this.detectFormat(normalized)
    this._isValid = this._format !== 'INVALID'
    this._category = this.categoryOfOptions(options)
  }

  private categoryOfOptions(
    options: PlateOptions | undefined
  ): PlateCategory | undefined {
    if (options === undefined || options === null) return undefined

    const { use, color } = options
    if (use !== undefined && color !== undefined) {
      throw new Error('Give the vehicle use or the character color, not both')
    }
    if (use !== undefined) {
      if (!isOneOf(VEHICLE_USES, use)) {
        throw new Error(`Unknown vehicle use: ${String(use)}`)
      }
      return { ...CATEGORY_OF_USE[use] }
    }
    if (color !== undefined) {
      if (!isOneOf(CHARACTER_COLORS, color)) {
        throw new Error(`Unknown character color: ${String(color)}`)
      }
      // As cores da Tabela III são da PIV (Mercosul).
      return this._format === 'MERCOSUL'
        ? { ...CATEGORY_OF_COLOR[color] }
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
  get category(): CategoryOfOptions<O> {
    return this._category as CategoryOfOptions<O>
  }

  /** Grupo da categoria (`particular`, `comercial`...), ou `undefined`. */
  get group(): CategoryField<CategoryOfOptions<O>, 'group'> {
    return this._category?.group as CategoryField<CategoryOfOptions<O>, 'group'>
  }

  /** Uso do veículo, ou `undefined` sem uso ou quando a cor não o define. */
  get use(): CategoryField<CategoryOfOptions<O>, 'use'> {
    return this._category?.use as CategoryField<CategoryOfOptions<O>, 'use'>
  }

  toJSON(): object {
    return {
      type: this.type,
      value: this.unformatted,
      formatted: this.formatted,
      format: this.format,
      isValid: this._isValid,
      version: this.version,
      ...(this._category ? { category: { ...this._category } } : {}),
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
  VEHICLE_USES,
  CHARACTER_COLORS,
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
}
