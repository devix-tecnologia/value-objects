import { IBaseClassText, ValidConfig } from '../types/base_class.js'
import { Domain } from '../domain/index.js'

export interface UrlOptions {
  /** Os esquemas aceitos, sem os dois pontos. Padrão: `https` e `http`. */
  readonly protocols?: readonly string[]
}

/**
 * Cria objeto de valor para URLs, pelo parser do WHATWG (o mesmo dos navegadores).
 * Só `https` e `http` por padrão. O host precisa ser um domínio (`Domain`): endereço IP e `localhost` não valem.
 * Usuário e senha no endereço também não (`https://banco.example@golpe.example` engana quem lê): a URL é inválida.
 *
 * `isWithin` diz se a URL está num domínio (ou subdomínio dele) e, se pedido, num caminho dentro dele, por segmento:
 * `/leiloes` aceita `/leiloes` e `/leiloes/123`, mas não `/leiloes-falsos`.
 *
 * `Url` é também o nome em português.
 */
class Url implements IBaseClassText {
  private readonly _url: URL | undefined
  private readonly _domain: Domain | undefined
  private readonly _isValid: boolean
  private static readonly VERSION = '1.0.0'

  constructor(value: string, options: UrlOptions = {}) {
    const protocols = (options.protocols ?? ['https', 'http']).map(
      (p) => `${p.toLowerCase()}:`
    )
    let url: URL | undefined
    try {
      url = typeof value === 'string' ? new URL(value.trim()) : undefined
    } catch {
      url = undefined
    }
    this._url = url
    this._domain = url === undefined ? undefined : new Domain(url.hostname)
    this._isValid =
      url !== undefined &&
      protocols.includes(url.protocol) &&
      url.username === '' &&
      url.password === '' &&
      this._domain !== undefined &&
      this._domain.isValid()
  }

  get type(): string {
    return 'URL'
  }

  get version(): string {
    return Url.VERSION
  }

  get validation(): string {
    return 'URL do WHATWG, esquema aceito (https e http por padrão), host que é domínio, sem usuário e senha'
  }

  /** A URL normalizada pelo WHATWG (esquema e host em minúsculas, host em ASCII). */
  get value(): string {
    this.isValid({ raiseException: true })
    return (this._url as URL).href
  }

  get formatted(): string {
    return this.value
  }

  /** O esquema, sem os dois pontos. */
  get protocol(): string {
    return this.url.protocol.slice(0, -1)
  }

  get domain(): Domain {
    this.isValid({ raiseException: true })
    return this._domain as Domain
  }

  /** O caminho, começando por `/`. */
  get path(): string {
    return this.url.pathname
  }

  private get url(): URL {
    this.isValid({ raiseException: true })
    return this._url as URL
  }

  /**
   * Se a URL está no domínio (ou num subdomínio dele) e, com `path`, dentro desse caminho, segmento a segmento.
   * Aceita outra `Url` como base: vale o domínio e o caminho dela.
   */
  isWithin(base: Url | Domain | string, path?: string): boolean {
    if (!this._isValid) return false
    let domain: Domain | string
    let prefix = path
    if (base instanceof Url) {
      if (!base.isValid()) return false
      domain = base.domain
      prefix = path ?? base.path
    } else {
      domain = base
    }
    if (!(this._domain as Domain).isSameOrSubdomainOf(domain)) return false
    if (prefix === undefined) return true
    const normalized = `/${prefix.replace(/^\/+|\/+$/g, '')}`
    if (normalized === '/') return true
    const pathname = (this._url as URL).pathname
    return pathname === normalized || pathname.startsWith(`${normalized}/`)
  }

  isValid(config: ValidConfig = { raiseException: false }): boolean {
    if (config.raiseException && !this._isValid) {
      throw new Error('Invalid url')
    }
    return this._isValid
  }

  equals(other: Url | unknown): boolean {
    if (!this._isValid) return false
    const url =
      other instanceof Url
        ? other
        : typeof other === 'string'
          ? new Url(other)
          : undefined
    return url !== undefined && url.isValid() && url.value === this.value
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

export { Url }
