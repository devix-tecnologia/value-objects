import { describe, it, expect } from 'vitest'
import { Email, EnderecoDeEmail } from './index'

describe('Email', () => {
  it('normaliza: sem espaços nas pontas e em minúsculas, com o domínio em ASCII', () => {
    const email = new Email('  Metrodoro@Atenas.Jardim.Example ')
    expect(email.value).toBe('metrodoro@atenas.jardim.example')
    expect(email.local).toBe('metrodoro')
    expect(email.domain.value).toBe('atenas.jardim.example')
    expect(new Email('ana@açaí.com.br').value).toBe('ana@xn--aa-4iaz.com.br')
  })

  it.each([
    'ana.maria+leiloes@exemplo.com.br',
    "o'brien@exemplo.ie",
    'a_b-c@sub.exemplo.org',
  ])('aceita %j', (valor) => {
    expect(new Email(valor).isValid()).toBe(true)
  })

  it.each([
    '',
    'ana',
    'ana@',
    '@exemplo.com',
    'ana@exemplo',
    'ana@@exemplo.com',
    'ana..maria@exemplo.com',
    '.ana@exemplo.com',
    'ana.@exemplo.com',
    'ana maria@exemplo.com',
    '"ana maria"@exemplo.com',
    'ana@exemplo..com',
    'ana@192.168.0.1',
    `${'a'.repeat(65)}@exemplo.com`,
  ])('recusa %j', (valor) => {
    expect(new Email(valor).isValid()).toBe(false)
    expect(() => new Email(valor).value).toThrow('Invalid email')
  })

  it('diz se é do domínio ou de um subdomínio dele, sem cair nos que só parecem', () => {
    expect(
      new Email('a@bancodobrasil.com.br').isFrom('bancodobrasil.com.br')
    ).toBe(true)
    expect(
      new Email('a@agencia.bancodobrasil.com.br').isFrom('bancodobrasil.com.br')
    ).toBe(true)
    expect(
      new Email('a@bancodobrasil.com.br.golpe.com').isFrom(
        'bancodobrasil.com.br'
      )
    ).toBe(false)
    expect(
      new Email('a@falsobancodobrasil.com.br').isFrom('bancodobrasil.com.br')
    ).toBe(false)
    expect(new Email('invalido').isFrom('bancodobrasil.com.br')).toBe(false)
  })

  it('compara pelo valor normalizado e serializa', () => {
    expect(new Email('Ana@Exemplo.com').equals('ana@exemplo.com')).toBe(true)
    expect(
      new Email('ana@exemplo.com').equals(new Email('ana@exemplo.com.br'))
    ).toBe(false)
    expect(new Email('ana@exemplo.com').toJSON()).toEqual({
      type: 'EMAIL',
      formatted: 'ana@exemplo.com',
      isValid: true,
      version: '1.0.0',
    })
    expect(`${new Email('Ana@Exemplo.com')}`).toBe('ana@exemplo.com')
  })

  it('EnderecoDeEmail é o mesmo construtor', () => {
    expect(EnderecoDeEmail).toBe(Email)
  })
})
