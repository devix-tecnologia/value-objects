interface ImageFormatInfo {
  name: string
  extension: string
  mimeType: string
  /**
   * Início do base64 de todo arquivo do formato (informativo). A detecção não usa este
   * campo: ela decodifica os primeiros bytes e compara com a assinatura do formato, porque
   * em vários formatos a assinatura não começa no primeiro byte (WebP, HEIC, AVIF) ou
   * não fecha um grupo de 3 bytes, e o base64 dela depende dos bytes seguintes.
   */
  base64Prefix: string[]
}

const imageFormats: Record<string, ImageFormatInfo> = {
  JPEG: {
    name: 'JPEG Image',
    extension: 'jpg',
    mimeType: 'image/jpeg',
    base64Prefix: ['/9j/'],
  },
  PNG: {
    name: 'Portable Network Graphics',
    extension: 'png',
    mimeType: 'image/png',
    base64Prefix: ['iVBORw0KGgo'],
  },
  GIF: {
    name: 'Graphics Interchange Format',
    extension: 'gif',
    mimeType: 'image/gif',
    base64Prefix: ['R0lGODdh', 'R0lGODlh'],
  },
  WEBP: {
    name: 'WebP Image',
    extension: 'webp',
    mimeType: 'image/webp',
    base64Prefix: ['UklGR'],
  },
  BMP: {
    name: 'Bitmap Image File',
    extension: 'bmp',
    mimeType: 'image/bmp',
    base64Prefix: ['Qk'],
  },
  TIFF: {
    name: 'Tagged Image File Format',
    extension: 'tiff',
    mimeType: 'image/tiff',
    base64Prefix: ['SUkqA', 'TU0AK'],
  },
  ICO: {
    name: 'Windows Icon',
    extension: 'ico',
    mimeType: 'image/x-icon',
    base64Prefix: ['AAABA'],
  },
  SVG: {
    name: 'Scalable Vector Graphics',
    extension: 'svg',
    mimeType: 'image/svg+xml',
    base64Prefix: ['PHN2Z', 'PD94bW'],
  },
  HEIC: {
    name: 'High Efficiency Image Format',
    extension: 'heic',
    mimeType: 'image/heic',
    base64Prefix: [],
  },
  AVIF: {
    name: 'AV1 Image File Format',
    extension: 'avif',
    mimeType: 'image/avif',
    base64Prefix: [],
  },
  PSD: {
    name: 'Adobe Photoshop Document',
    extension: 'psd',
    mimeType: 'image/vnd.adobe.photoshop',
    base64Prefix: ['OEJQU'],
  },
  unknown: {
    name: 'Unknown Format',
    extension: '',
    mimeType: 'application/octet-stream',
    base64Prefix: [],
  },
} as const

type ImageFormat = keyof typeof imageFormats | 'unknown'

/** Quantos caracteres de base64 decodificar para ler a assinatura (múltiplo de 4). */
const CARACTERES_PARA_ASSINATURA = 1024

const temBytes = (bytes: number[], esperado: number[], inicio = 0): boolean =>
  esperado.every((byte, i) => bytes[inicio + i] === byte)

const ascii = (texto: string): number[] =>
  texto.split('').map((c) => c.charCodeAt(0))

const MARCAS_HEIC = [
  'heic',
  'heix',
  'hevc',
  'hevx',
  'heim',
  'heis',
  'hevm',
  'hevs',
]
const MARCAS_AVIF = ['avif', 'avis']

const marcaIsoBmff = (bytes: number[]): string | null => {
  if (!temBytes(bytes, ascii('ftyp'), 4)) return null
  return String.fromCharCode(...bytes.slice(8, 12))
}

/**
 * Assinatura de cada formato, em bytes. Fontes: WHATWG MIME Sniffing Standard, "Matching an
 * image type pattern" (ICO, BMP, GIF, WebP, PNG, JPEG); TIFF 6.0 (II*\0 e MM\0*); Adobe
 * Photoshop File Formats Specification (8BPS); ISO/IEC 14496-12 e 23008-12 e AV1 Image File
 * Format (caixa ftyp com a marca principal); SVG 1.1 (elemento raiz svg, documento XML).
 */
const assinaturas: Record<string, (bytes: number[], texto: string) => boolean> =
  {
    JPEG: (b) => temBytes(b, [0xff, 0xd8, 0xff]),
    PNG: (b) => temBytes(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    GIF: (b) => temBytes(b, ascii('GIF87a')) || temBytes(b, ascii('GIF89a')),
    WEBP: (b) => temBytes(b, ascii('RIFF')) && temBytes(b, ascii('WEBPVP'), 8),
    BMP: (b) => temBytes(b, ascii('BM')),
    TIFF: (b) =>
      temBytes(b, [0x49, 0x49, 0x2a, 0x00]) ||
      temBytes(b, [0x4d, 0x4d, 0x00, 0x2a]),
    ICO: (b) => temBytes(b, [0x00, 0x00, 0x01, 0x00]),
    SVG: (_b, texto) => {
      const inicio = texto.replace(/^﻿/, '').trimStart()
      return inicio.startsWith('<') && inicio.includes('<svg')
    },
    HEIC: (b) => MARCAS_HEIC.includes(marcaIsoBmff(b) ?? ''),
    AVIF: (b) => MARCAS_AVIF.includes(marcaIsoBmff(b) ?? ''),
    PSD: (b) => temBytes(b, ascii('8BPS')),
  }

/**
 * Detecta o formato da imagem pela assinatura dos primeiros bytes do conteúdo base64.
 */
function findFormatBySignature(base64Str: string): ImageFormat {
  const trecho =
    base64Str.length > CARACTERES_PARA_ASSINATURA
      ? base64Str.slice(0, CARACTERES_PARA_ASSINATURA)
      : base64Str
  let texto: string
  try {
    texto = atob(trecho)
  } catch {
    return 'unknown'
  }
  const bytes = ascii(texto)
  for (const [format, confere] of Object.entries(assinaturas)) {
    if (confere(bytes, texto)) return format as ImageFormat
  }
  return 'unknown'
}

/** Tipos MIME aceitos em data URI que não são o tipo principal do formato. */
const MIME_ALTERNATIVOS: Record<string, ImageFormat> = {
  'image/jpg': 'JPEG',
  'image/pjpeg': 'JPEG',
  'image/vnd.microsoft.icon': 'ICO',
}

/**
 * Formato a partir do tipo MIME de uma data URI, ou 'unknown' se não for um tipo conhecido.
 */
function findFormatByMimeType(mimeType: string): ImageFormat {
  const tipo = mimeType.trim().toLowerCase()
  if (MIME_ALTERNATIVOS[tipo]) return MIME_ALTERNATIVOS[tipo]
  for (const [format, info] of Object.entries(imageFormats)) {
    if (format !== 'unknown' && info.mimeType === tipo) {
      return format as ImageFormat
    }
  }
  return 'unknown'
}

export {
  imageFormats,
  type ImageFormat,
  type ImageFormatInfo,
  findFormatBySignature,
  findFormatByMimeType,
}
