import { IBaseClassText, ValidConfig } from '../types/base_class.js'

/** Um rótulo: letras, números e hífen, de 1 a 63 caracteres, sem hífen nas pontas (RFC 1035 e 1123). */
const LABEL = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/

/** O último rótulo: só letras (`br`, `com`) ou um rótulo internacionalizado em punycode (`xn--p1ai`). */
const TOP_LEVEL = /^([a-z]{2,63}|xn--[a-z0-9-]{1,59})$/

/**
 * O nome de domínio para a forma ASCII: sem espaços nas pontas, sem o ponto final, em minúsculas e, se tiver
 * caracteres de fora do ASCII, em punycode (IDNA, pelo parser de URL do WHATWG, que existe no Node e nos navegadores).
 * Volta `undefined` se não dá para converter.
 */
export function toAsciiDomain(value: string): string | undefined {
  const trimmed = value.trim().replace(/\.$/, '').toLowerCase()
  if (trimmed === '' || /[\s/\\@:?#[\]]/.test(trimmed)) return undefined
  if (/^[\x00-\x7f]*$/.test(trimmed)) return trimmed
  try {
    return new URL(`http://${trimmed}`).hostname
  } catch {
    return undefined
  }
}

/**
 * Cria objeto de valor para nomes de domínio (`jardim.example`, `atenas.jardim.example`).
 * Pelo menos dois rótulos, até 253 caracteres. Endereços IP e `localhost` não são domínios aqui.
 * O valor fica na forma ASCII, em minúsculas: `Exemplo.COM.` e `exemplo.com` são o mesmo domínio.
 *
 * `isSameOrSubdomainOf` confere por sufixo de rótulo exato: `jardim.example` aceita `atenas.jardim.example`, mas não
 * `jardim.example.golpe.example` nem `falsojardim.example`.
 *
 * `Dominio` é o mesmo construtor (alias).
 */
class Domain implements IBaseClassText {
  private readonly _value: string
  private readonly _isValid: boolean
  private static readonly VERSION = '1.0.0'

  constructor(value: string) {
    const ascii = typeof value === 'string' ? toAsciiDomain(value) : undefined
    this._value = ascii ?? ''
    this._isValid = ascii !== undefined && Domain.isValidAscii(ascii)
  }

  private static isValidAscii(value: string): boolean {
    if (value.length > 253) return false
    const labels = value.split('.')
    if (labels.length < 2) return false
    if (!labels.every((label) => LABEL.test(label))) return false
    return TOP_LEVEL.test(labels[labels.length - 1])
  }

  get type(): string {
    return 'DOMAIN'
  }

  get version(): string {
    return Domain.VERSION
  }

  get validation(): string {
    return 'Rótulos da RFC 1035/1123, pelo menos dois, até 253 caracteres, na forma ASCII (IDNA)'
  }

  /** O domínio na forma ASCII, em minúsculas. */
  get value(): string {
    this.isValid({ raiseException: true })
    return this._value
  }

  get formatted(): string {
    return this.value
  }

  /** Os rótulos, da esquerda para a direita. */
  get labels(): readonly string[] {
    return this.value.split('.')
  }

  /** Se este domínio é `other` ou um subdomínio dele, por sufixo de rótulo exato. */
  isSameOrSubdomainOf(other: Domain | string): boolean {
    if (!this._isValid) return false
    const parent = other instanceof Domain ? other : new Domain(other)
    if (!parent.isValid()) return false
    return (
      this._value === parent._value || this._value.endsWith(`.${parent._value}`)
    )
  }

  isValid(config: ValidConfig = { raiseException: false }): boolean {
    if (config.raiseException && !this._isValid) {
      throw new Error('Invalid domain')
    }
    return this._isValid
  }

  equals(other: Domain | unknown): boolean {
    if (!this._isValid) return false
    const domain =
      other instanceof Domain
        ? other
        : typeof other === 'string'
          ? new Domain(other)
          : undefined
    return (
      domain !== undefined && domain.isValid() && domain._value === this._value
    )
  }

  toJSON(): object {
    if (!this._isValid)
      return { type: this.type, isValid: false, version: this.version }
    return {
      type: this.type,
      formatted: this.formatted,
      isValid: true,
      version: this.version,
    }
  }

  toString(): string {
    return this._isValid ? this._value : ''
  }
}

/** `Dominio` é o mesmo construtor e o mesmo tipo de `Domain`. */
export { Domain, Domain as Dominio }
