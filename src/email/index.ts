import { IBaseClassText, ValidConfig } from '../types/base_class.js'
import { Domain } from '../domain/index.js'

/**
 * A parte local na forma "dot-atom" da RFC 5322: os caracteres permitidos, com pontos só entre eles.
 * A forma entre aspas (`"a b"@exemplo.com`) é válida pela RFC, mas quase nenhum serviço a aceita: aqui não vale.
 */
const LOCAL_PART =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/

/**
 * Cria objeto de valor para endereços de e-mail.
 * Sem espaços nas pontas e em minúsculas: a RFC 5321 permite que a parte local distinga a caixa, mas na prática os
 * provedores não distinguem, e tratar `Ana@X.com` e `ana@x.com` como dois endereços abre a porta para contas
 * duplicadas. O domínio vai para a forma ASCII (IDNA). Parte local de até 64 caracteres, endereço de até 254.
 *
 * `isFrom` diz se o endereço é de um domínio ou de um subdomínio dele, por sufixo de rótulo exato.
 *
 * `EnderecoDeEmail` é o mesmo construtor (alias).
 */
class Email implements IBaseClassText {
  private readonly _local: string
  private readonly _domain: Domain | undefined
  private readonly _isValid: boolean
  private static readonly VERSION = '1.0.0'

  constructor(value: string) {
    const trimmed = typeof value === 'string' ? value.trim().toLowerCase() : ''
    const at = trimmed.lastIndexOf('@')
    this._local = at > 0 ? trimmed.slice(0, at) : ''
    this._domain = at > 0 ? new Domain(trimmed.slice(at + 1)) : undefined
    this._isValid =
      this._domain !== undefined &&
      this._domain.isValid() &&
      this._local.length <= 64 &&
      LOCAL_PART.test(this._local) &&
      `${this._local}@${this._domain.value}`.length <= 254
  }

  get type(): string {
    return 'EMAIL'
  }

  get version(): string {
    return Email.VERSION
  }

  get validation(): string {
    return 'Parte local "dot-atom" da RFC 5322 (até 64), domínio pelos rótulos da RFC 1035/1123, até 254 caracteres'
  }

  /** O endereço sem espaços nas pontas, em minúsculas, com o domínio na forma ASCII. */
  get value(): string {
    this.isValid({ raiseException: true })
    return `${this._local}@${this.domain.value}`
  }

  get formatted(): string {
    return this.value
  }

  /** A parte antes do `@`. */
  get local(): string {
    this.isValid({ raiseException: true })
    return this._local
  }

  /** O domínio do endereço. */
  get domain(): Domain {
    this.isValid({ raiseException: true })
    return this._domain as Domain
  }

  /** Se o endereço é do domínio ou de um subdomínio dele. */
  isFrom(domain: Domain | string): boolean {
    return this._isValid && (this._domain as Domain).isSameOrSubdomainOf(domain)
  }

  isValid(config: ValidConfig = { raiseException: false }): boolean {
    if (config.raiseException && !this._isValid) {
      throw new Error('Invalid email')
    }
    return this._isValid
  }

  equals(other: Email | unknown): boolean {
    if (!this._isValid) return false
    const email =
      other instanceof Email
        ? other
        : typeof other === 'string'
          ? new Email(other)
          : undefined
    return email !== undefined && email.isValid() && email.value === this.value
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
    return this._isValid ? this.value : ''
  }
}

/** `EnderecoDeEmail` é o mesmo construtor e o mesmo tipo de `Email`. */
export { Email, Email as EnderecoDeEmail }
