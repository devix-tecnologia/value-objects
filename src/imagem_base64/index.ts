import { IBaseClassText, ValidConfig } from '../types/base_class.js'
import {
  imageFormats,
  type ImageFormat,
  type ImageFormatInfo,
  findFormatBySignature,
  findFormatByMimeType,
} from './image-formats.js'

/**
 * Cria objeto de valor para imagens em base64.
 * Valida se a string fornecida é uma imagem base64 válida.
 * Detecta o formato da imagem.
 * Aceita tanto strings base64 puras quanto data URIs.
 *
 * `ImagemBase64` é o mesmo construtor, com o nome antigo (alias).
 */
class Base64Image implements IBaseClassText {
  private _content: string = ''
  private _format: ImageFormat = 'unknown'
  private _isValid: boolean = false
  private _isDataUri: boolean = false
  private static readonly VERSION = '1.0.0'

  constructor(content: string) {
    this._content = content
    this.validate()
  }

  get type(): string {
    return 'BASE64_IMAGE'
  }

  get version(): string {
    return Base64Image.VERSION
  }

  get validation(): string {
    return 'Validação de string base64 e assinatura de formato de imagem'
  }

  get formatted(): string {
    return this.DataUri
  }

  get format(): ImageFormat {
    this.isValid({ raiseException: true })
    return this._format
  }

  get content(): string {
    this.isValid({ raiseException: true })
    return this._isDataUri ? this._content.split(',')[1] : this._content
  }

  get formatInfo(): ImageFormatInfo {
    this.isValid({ raiseException: true })
    return imageFormats[this._format]
  }

  private get DataUri(): string {
    this.isValid({ raiseException: true })
    if (this._isDataUri) {
      return this._content
    }
    return `data:${imageFormats[this._format].mimeType};base64,${this._content}`
  }

  toJSON(): object {
    if (!this._isValid) {
      return {
        type: this.type,
        isValid: false,
        version: this.version,
      }
    }

    return {
      type: this.type,
      formatted: this.formatted,
      format: this._format,
      isValid: true,
      version: this.version,
      mimeType: imageFormats[this._format].mimeType,
      isDataUri: this._isDataUri,
    }
  }

  toString(): string {
    if (!this._isValid) return ''
    return this.formatted
  }

  isValid(config: ValidConfig = { raiseException: false }): boolean {
    if (config.raiseException && !this._isValid) {
      throw new Error('Invalid base64 image')
    }
    return this._isValid
  }

  equals(other: Base64Image | unknown): boolean {
    if (!this._isValid) return false

    try {
      const otherImage =
        other instanceof Base64Image ? other : new Base64Image(other as string)
      if (!otherImage.isValid()) return false

      return this.content === otherImage.content
    } catch {
      return false
    }
  }

  private validate(): void {
    if (!this._content || typeof this._content !== 'string') {
      return
    }

    // Verifica se é data URI: data:image/<subtipo>[;parâmetros];base64,<conteúdo>
    // (RFC 2397: sem ";base64" os dados são texto com codificação por cento)
    if (this._content.startsWith('data:image/')) {
      this._isDataUri = true
      const virgula = this._content.indexOf(',')
      if (virgula < 0) return
      const [mimeType, ...parametros] = this._content
        .slice('data:'.length, virgula)
        .split(';')
      const base64Content = this._content.slice(virgula + 1)

      if (!parametros.some((p) => p.trim().toLowerCase() === 'base64')) {
        return
      }
      if (!this.isBase64String(base64Content)) {
        return
      }

      this._format = findFormatByMimeType(mimeType)
      this._isValid = this._format !== 'unknown'
      return
    }

    // Verifica se é base64 puro
    if (!this.isBase64String(this._content)) {
      return
    }

    // Detecta o formato
    this._format = findFormatBySignature(this._content)
    this._isValid = this._format !== 'unknown'
  }

  private isBase64String(str: string): boolean {
    if (!str) return false
    try {
      const regex =
        /^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{3}=|[A-Za-z0-9+/]{2}==)?$/
      return regex.test(str.trim())
    } catch {
      return false
    }
  }
}

/** O nome antigo de `Base64Image`: o mesmo construtor e o mesmo tipo. */
export { Base64Image, Base64Image as ImagemBase64 }
