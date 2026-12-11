import { describe, it, expect } from 'vitest'
import { Url } from './index'

describe('Url', () => {
  it('normaliza pelo WHATWG e expõe esquema, domínio e caminho', () => {
    const url = new Url(' HTTPS://Leiloes.Mileto.Example/Leiloes/123?lote=4 ')
    expect(url.value).toBe('https://leiloes.mileto.example/Leiloes/123?lote=4')
    expect(url.protocol).toBe('https')
    expect(url.domain.value).toBe('leiloes.mileto.example')
    expect(url.path).toBe('/Leiloes/123')
  })

  it.each([
    'mileto.example',
    'ftp://mileto.example',
    'javascript:alert(1)',
    'https://localhost/leilao',
    'https://192.168.0.1/leilao',
    'https://mileto.example@golpe.example/leilao',
    'https://usuario:senha@mileto.example/',
    'https://mileto',
    '',
  ])('recusa %j', (valor) => {
    expect(new Url(valor).isValid()).toBe(false)
    expect(() => new Url(valor).value).toThrow('Invalid url')
  })

  it('aceita outros esquemas só quando pedidos', () => {
    expect(
      new Url('ftp://mileto.example', { protocols: ['ftp'] }).isValid()
    ).toBe(true)
    expect(
      new Url('http://mileto.example', { protocols: ['https'] }).isValid()
    ).toBe(false)
  })

  it('confere o domínio, o subdomínio e o caminho, segmento a segmento', () => {
    const site = new Url('https://mileto.example/leiloes')
    expect(new Url('https://mileto.example/leiloes/123').isWithin(site)).toBe(
      true
    )
    expect(new Url('https://lotes.mileto.example/leiloes').isWithin(site)).toBe(
      true
    )
    expect(
      new Url('https://mileto.example/leiloes-falsos/1').isWithin(site)
    ).toBe(false)
    expect(new Url('https://mileto.example/outros').isWithin(site)).toBe(false)
    expect(
      new Url('https://mileto.example.golpe.example/leiloes').isWithin(site)
    ).toBe(false)
    expect(new Url('https://falsomileto.example/leiloes').isWithin(site)).toBe(
      false
    )
    expect(
      new Url('https://mileto.example/qualquer').isWithin('mileto.example')
    ).toBe(true)
    expect(
      new Url('https://mileto.example/qualquer').isWithin(
        new Url('https://mileto.example/')
      )
    ).toBe(true)
    expect(
      new Url('https://mileto.example/leiloes/9').isWithin(
        'mileto.example',
        '/leiloes/'
      )
    ).toBe(true)
  })

  it('compara pelo valor normalizado e serializa', () => {
    expect(
      new Url('HTTPS://Mileto.Example').equals('https://mileto.example/')
    ).toBe(true)
    expect(new Url('https://mileto.example/').toJSON()).toEqual({
      type: 'URL',
      formatted: 'https://mileto.example/',
      isValid: true,
      version: '1.0.0',
    })
  })
})
