import { describe, it, expect } from 'vitest'
import { Base64Image, ImagemBase64 } from './index'

describe('ImagemBase64', () => {
  // Base64 real de imagens mínimas para teste
  const exemplos = {
    jpeg: {
      puro: '/9j/4AAQSkZJRgABAQAAAAAAAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
      dataUri:
        'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAAAAAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
    },
    png: {
      puro: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==',
      dataUri:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==',
    },
  }

  describe('Validação de formato', () => {
    it('detecta JPEG corretamente', () => {
      const img = new ImagemBase64(exemplos.jpeg.puro)
      expect(img.isValid()).toBe(true)
      expect(img.format).toBe('JPEG')
      expect(img.formatInfo.mimeType).toBe('image/jpeg')
    })

    it('detecta PNG corretamente', () => {
      const img = new ImagemBase64(exemplos.png.puro)
      expect(img.isValid()).toBe(true)
      expect(img.format).toBe('PNG')
      expect(img.formatInfo.mimeType).toBe('image/png')
    })

    it('rejeita string inválida', () => {
      const img = new ImagemBase64('invalid-base64')
      expect(img.isValid()).toBe(false)
      expect(() => img.formatInfo).toThrow(/Invalid base64 image/)
      expect(() => img.format).toThrow(/Invalid base64 image/)
    })

    it('rejeita string vazia', () => {
      const img = new ImagemBase64('')
      expect(img.isValid()).toBe(false)
    })
  })

  describe('Data URI', () => {
    it('reconhece data URI JPEG', () => {
      const img = new ImagemBase64(exemplos.jpeg.dataUri)
      expect(img.isValid()).toBe(true)
      expect(img.format).toBe('JPEG')
    })

    it('converte base64 puro para data URI', () => {
      const img = new ImagemBase64(exemplos.png.puro)
      expect(img.formatted).toBe(exemplos.png.dataUri)
    })

    it('mantém data URI original', () => {
      const img = new ImagemBase64(exemplos.jpeg.dataUri)
      expect(img.formatted).toBe(exemplos.jpeg.dataUri)
    })
  })

  describe('Serialização', () => {
    it('implementa toJSON corretamente', () => {
      const img = new ImagemBase64(exemplos.jpeg.puro)
      const json = img.toJSON()
      expect(json).toEqual({
        type: 'BASE64_IMAGE',
        formatted: exemplos.jpeg.dataUri,
        format: 'JPEG',
        isValid: true,
        version: expect.any(String),
        mimeType: 'image/jpeg',
        isDataUri: false,
      })
    })

    it('implementa toString corretamente', () => {
      const img = new ImagemBase64(exemplos.jpeg.puro)
      expect(img.toString()).toBe(exemplos.jpeg.dataUri)
    })
  })

  describe('Comparação', () => {
    it('compara imagens iguais', () => {
      const img1 = new ImagemBase64(exemplos.jpeg.puro)
      const img2 = new ImagemBase64(exemplos.jpeg.puro)
      expect(img1.equals(img2)).toBe(true)
    })

    it('compara imagem com string', () => {
      const img = new ImagemBase64(exemplos.jpeg.puro)
      expect(img.equals(exemplos.jpeg.puro)).toBe(true)
    })

    it('compara imagens diferentes', () => {
      const img1 = new ImagemBase64(exemplos.jpeg.puro)
      const img2 = new ImagemBase64(exemplos.png.puro)
      expect(img1.equals(img2)).toBe(false)
    })

    it('compara com string inválida', () => {
      const img = new ImagemBase64(exemplos.jpeg.puro)
      expect(img.equals('não é base64')).toBe(false)
    })

    it('compara data URI com base64 puro do mesmo conteúdo', () => {
      const imgDataUri = new ImagemBase64(exemplos.jpeg.dataUri)
      const imgPuro = new ImagemBase64(exemplos.jpeg.puro)
      expect(imgDataUri.equals(imgPuro)).toBe(true)
    })
  })

  // Assinaturas (números mágicos) dos formatos, pela especificação de cada um e pelo
  // WHATWG MIME Sniffing Standard, seção "Matching an image type pattern"
  // (https://mimesniff.spec.whatwg.org/#matching-an-image-type-pattern):
  // ICO 00 00 01 00; BMP "BM"; GIF "GIF87a" e "GIF89a"; WebP "RIFF" + 4 bytes + "WEBPVP";
  // PNG 89 50 4E 47 0D 0A 1A 0A; JPEG FF D8 FF. TIFF "II*\0" e "MM\0*" (TIFF 6.0);
  // PSD "8BPS" (Adobe Photoshop File Formats Specification); HEIC e AVIF: caixa "ftyp"
  // nos bytes 4 a 7 com a marca "heic"/"heix"/"avif"... (ISO/IEC 14496-12 e 23008-12,
  // AV1 Image File Format). O tamanho da caixa e os bytes seguintes variam, por isso um
  // prefixo base64 terminado em "=" nunca casa com um arquivo real.
  const base64DeBytes = (bytes: number[]): string =>
    btoa(String.fromCharCode(...bytes))
  const ascii = (texto: string): number[] =>
    texto.split('').map((c) => c.charCodeAt(0))

  describe('Assinaturas reais de arquivo', () => {
    const arquivos: { formato: string; base64: string }[] = [
      {
        // WebP 1x1 sem perdas, arquivo real
        formato: 'WEBP',
        base64: 'UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==',
      },
      {
        formato: 'GIF',
        base64: base64DeBytes([
          ...ascii('GIF87a'),
          1,
          0,
          1,
          0,
          0x80,
          0,
          0,
          0,
          0,
          0,
          0xff,
          0xff,
          0xff,
        ]),
      },
      {
        formato: 'TIFF',
        base64: base64DeBytes([...ascii('II*'), 0, 8, 0, 0, 0, 1, 0]),
      },
      {
        formato: 'TIFF',
        base64: base64DeBytes([...ascii('MM'), 0, 0x2a, 0, 0, 0, 8, 0, 1]),
      },
      {
        formato: 'PSD',
        base64: base64DeBytes([...ascii('8BPS'), 0, 1, 0, 0, 0, 0, 0, 0]),
      },
      {
        // Ícone com duas imagens (16x16 e 32x32)
        formato: 'ICO',
        base64: base64DeBytes([0, 0, 1, 0, 2, 0, 16, 16, 0, 0, 1, 0, 32, 0]),
      },
      {
        formato: 'HEIC',
        base64: base64DeBytes([
          0,
          0,
          0,
          0x18,
          ...ascii('ftypheic'),
          0,
          0,
          0,
          0,
          ...ascii('mif1heic'),
        ]),
      },
      {
        formato: 'AVIF',
        base64: base64DeBytes([
          0,
          0,
          0,
          0x20,
          ...ascii('ftypavif'),
          0,
          0,
          0,
          0,
          ...ascii('avifmif1miaf'),
        ]),
      },
      {
        formato: 'SVG',
        base64: btoa(
          '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'
        ),
      },
      {
        formato: 'SVG',
        base64: btoa(
          '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg"/>'
        ),
      },
    ]

    it.each(arquivos)(
      'detecta $formato pela assinatura do arquivo ($base64)',
      ({ formato, base64 }) => {
        const img = new ImagemBase64(base64)
        expect(img.isValid()).toBe(true)
        expect(img.format).toBe(formato)
      }
    )

    it('não confunde áudio WAV (RIFF....WAVE) com WebP', () => {
      const wav = base64DeBytes([
        ...ascii('RIFF'),
        36,
        0,
        0,
        0,
        ...ascii('WAVEfmt '),
      ])
      expect(new ImagemBase64(wav).isValid()).toBe(false)
    })
  })

  // O tipo MIME de cada formato (IANA Media Types): image/svg+xml, image/x-icon
  // (ou image/vnd.microsoft.icon), image/vnd.adobe.photoshop.
  describe('Tipo MIME', () => {
    const svg = btoa('<svg xmlns="http://www.w3.org/2000/svg"/>')

    it('monta a data URI do SVG com image/svg+xml', () => {
      const img = new ImagemBase64(svg)
      expect(img.formatted).toBe(`data:image/svg+xml;base64,${svg}`)
      expect(img.toJSON()).toMatchObject({ mimeType: 'image/svg+xml' })
    })

    it('monta a data URI do ICO com o tipo MIME do formato', () => {
      const ico = base64DeBytes([0, 0, 1, 0, 1, 0, 16, 16, 0, 0, 1, 0, 32, 0])
      expect(new ImagemBase64(ico).formatted).toBe(
        `data:image/x-icon;base64,${ico}`
      )
    })

    it('lê o formato da data URI image/svg+xml', () => {
      const img = new ImagemBase64(`data:image/svg+xml;base64,${svg}`)
      expect(img.isValid()).toBe(true)
      expect(img.format).toBe('SVG')
      expect(img.formatInfo.mimeType).toBe('image/svg+xml')
    })

    it('lê o formato da data URI image/jpg como JPEG e image/vnd.microsoft.icon como ICO', () => {
      expect(
        new ImagemBase64(`data:image/jpg;base64,${exemplos.jpeg.puro}`).format
      ).toBe('JPEG')
      const ico = base64DeBytes([0, 0, 1, 0, 1, 0, 16, 16, 0, 0, 1, 0, 32, 0])
      expect(
        new ImagemBase64(`data:image/vnd.microsoft.icon;base64,${ico}`).format
      ).toBe('ICO')
    })

    it('rejeita data URI de tipo de imagem desconhecido', () => {
      const img = new ImagemBase64(`data:image/foo;base64,${exemplos.png.puro}`)
      expect(img.isValid()).toBe(false)
    })

    // RFC 2397: sem ";base64" os dados da data URI são texto com codificação por cento,
    // não base64.
    it('rejeita data URI sem ;base64', () => {
      const img = new ImagemBase64(`data:image/png,${exemplos.png.puro}`)
      expect(img.isValid()).toBe(false)
    })
  })

  describe('Tratamento de Erros', () => {
    it('lança erro ao acessar propriedades de imagem inválida', () => {
      const img = new ImagemBase64('invalid-base64')
      expect(() => img.formatted).toThrow(/Invalid base64 image/)
      expect(() => img.content).toThrow(/Invalid base64 image/)
    })

    it('lança erro quando solicitado em isValid', () => {
      const img = new ImagemBase64('invalid-base64')
      expect(() => img.isValid({ raiseException: true })).toThrow(
        /Invalid base64 image/
      )
    })
  })
})

describe('Base64Image e o alias ImagemBase64', () => {
  it('são o mesmo construtor', () => {
    expect(ImagemBase64).toBe(Base64Image)
    expect(
      new ImagemBase64(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg=='
      )
    ).toBeInstanceOf(Base64Image)
  })
})
