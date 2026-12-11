import { describe, it, expect } from 'vitest'
import { Domain, Dominio } from './index'

describe('Domain', () => {
  it('normaliza: sem espaços, sem o ponto final, em minúsculas', () => {
    expect(new Domain(' Jardim.EXAMPLE. ').value).toBe('jardim.example')
    expect(new Domain('agencia.bancodobrasil.com.br').labels).toEqual([
      'agencia',
      'bancodobrasil',
      'com',
      'br',
    ])
  })

  it('leva o domínio internacionalizado para punycode', () => {
    expect(new Domain('açaí.com.br').value).toBe('xn--aa-4iaz.com.br')
  })

  it.each([
    '',
    'localhost',
    'jardim',
    'jardim..example',
    '-jardim.example',
    'jardim-.example',
    '@jardim.example',
    'http://jardim.example',
    'jardim.example/leiloes',
    '192.168.0.1',
    'jardim.123',
    `${'a'.repeat(64)}.example`,
  ])('recusa %j', (valor) => {
    expect(new Domain(valor).isValid()).toBe(false)
    expect(() => new Domain(valor).value).toThrow('Invalid domain')
  })

  it('confere o domínio ou o subdomínio por sufixo de rótulo exato', () => {
    const banco = new Domain('bancodobrasil.com.br')
    expect(new Domain('bancodobrasil.com.br').isSameOrSubdomainOf(banco)).toBe(
      true
    )
    expect(
      new Domain('agencia.bancodobrasil.com.br').isSameOrSubdomainOf(
        'BancoDoBrasil.com.br'
      )
    ).toBe(true)
    expect(
      new Domain('bancodobrasil.com.br.golpe.com').isSameOrSubdomainOf(banco)
    ).toBe(false)
    expect(
      new Domain('falsobancodobrasil.com.br').isSameOrSubdomainOf(banco)
    ).toBe(false)
    expect(new Domain('com.br').isSameOrSubdomainOf(banco)).toBe(false)
    expect(new Domain('jardim.example').isSameOrSubdomainOf('invalido')).toBe(
      false
    )
  })

  it('compara pelo valor normalizado e serializa', () => {
    expect(new Domain('Jardim.Example').equals('jardim.example.')).toBe(true)
    expect(
      new Domain('jardim.example').equals(new Domain('atenas.jardim.example'))
    ).toBe(false)
    expect(new Domain('jardim.example').toJSON()).toEqual({
      type: 'DOMAIN',
      formatted: 'jardim.example',
      isValid: true,
      version: '1.0.0',
    })
    expect(new Domain('x').toString()).toBe('')
  })

  it('Dominio é o mesmo construtor', () => {
    expect(Dominio).toBe(Domain)
  })
})
