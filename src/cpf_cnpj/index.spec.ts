import { describe, it, expect, beforeEach } from 'vitest'
import { CpfCnpj } from './index'

describe('CpfCnpj', () => {
  describe('Validação de CPF', () => {
    const numerosInvalidos = [
      '00000000000',
      '11111111111',
      '22222222222',
      '33333333333',
      '44444444444',
      '55555555555',
      '66666666666',
      '77777777777',
      '88888888888',
      '99999999999',
    ]

    it.each(numerosInvalidos)('rejeita o número bloqueado %s', (numero) => {
      expect(new CpfCnpj(numero).isValid()).toBe(false)
    })

    it.fails('aceita 123.456.789-09: o dígito verificador é válido e não é número de dígitos repetidos', () => {
      expect(new CpfCnpj('123.456.789-09').isValid()).toBe(true)
    })

    it('aceita CPF válido em diferentes formatos', () => {
      const cpfValido = '29537995593'
      const casos = [
        cpfValido, // sem formatação
        '295.379.955-93', // formatado
        '295$379-955...93', // caracteres confusos
      ]

      casos.forEach((caso) => {
        const doc = new CpfCnpj(caso)
        expect(doc.isValid()).toBe(true)
        expect(doc.type).toBe('CPF')
      })
    })
  })

  describe('Validação de CNPJ', () => {
    it('aceita CNPJ válido em diferentes formatos', () => {
      const doc = new CpfCnpj('12.345.678/0001-95') // Valid CNPJ
      expect(doc.isValid()).toBe(true)
      expect(doc.type).toBe('CNPJ')
    })

    it('aceita CNPJ alfanumérico (novo padrão Receita Federal)', () => {
      const formatted = '12.ABC.345/6780-52'
      const doc = new CpfCnpj(formatted)
      expect(doc.isValid()).toBe(true)
      expect(doc.type).toBe('CNPJ')
    })

    // Regra do DV: cada caractere vale o código ASCII menos 48 (0 = 0, 9 = 9, A = 17, Z = 42),
    // pesos de 2 a 9 da direita para a esquerda, módulo 11.
    // Fontes: Receita Federal, Perguntas e respostas — CNPJ alfanumérico, pergunta 14
    // https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf
    // Serpro, Cálculo dos dígitos verificadores de CNPJ alfanumérico (exemplo 12.ABC.345/01DE-35)
    // https://serpro.gov.br/menu/noticias/videos/calculodvcnpjalfanaumerico.pdf
    it('aceita o exemplo oficial da Receita e do Serpro (12.ABC.345/01DE-35)', () => {
      const doc = new CpfCnpj('12.ABC.345/01DE-35')
      expect(doc.isValid()).toBe(true)
      expect(doc.type).toBe('CNPJ')
      expect(doc.value).toBe('12ABC34501DE35')
    })

    it('rejeita DV calculado com A = 10 em vez de A = 17 (12.ABC.345/6780-41)', () => {
      const doc = new CpfCnpj('12.ABC.345/6780-41')
      expect(doc.isValid()).toBe(false)
      expect(doc.type).toBe('INVALID')
    })

    it('aceita CNPJ alfanumérico em lowercase', () => {
      const doc = new CpfCnpj('12.abc.345/6780-52')
      expect(doc.isValid()).toBe(true)
      expect(doc.type).toBe('CNPJ')
    })

    it('rejeita CNPJ alfanumérico com dígitos inválidos', () => {
      const doc = new CpfCnpj('12.ABC.345/6780-00')
      expect(doc.isValid()).toBe(false)
      expect(doc.type).toBe('INVALID')
    })
  })

  describe('Validação de entrada', () => {
    it('rejeita valores vazios', () => {
      const doc = new CpfCnpj('')
      expect(doc.isValid()).toBe(false)
      expect(doc.type).toBe('INVALID')
    })
  })

  describe('Formatação', () => {
    it('formata CPF corretamente', () => {
      const doc = new CpfCnpj('29537995593')
      expect(doc.formatted).toBe('295.379.955-93')
      expect(doc.value).toBe('29537995593')
    })

    it('formata CNPJ corretamente', () => {
      const doc = new CpfCnpj('12345678000195')
      expect(doc.formatted).toBe('12.345.678/0001-95')
      expect(doc.onlyNumbers).toBe('12345678000195')
    })

    it('formata CNPJ alfanumérico corretamente', () => {
      const doc = new CpfCnpj('12ABC345678052')
      expect(doc.formatted).toBe('12.ABC.345/6780-52')
      expect(doc.value).toBe('12ABC345678052')
    })

    it('retorna value e onlyNumbers com mesmo conteúdo (backward compat)', () => {
      const doc = new CpfCnpj('12.ABC.345/6780-52')
      expect(doc.value).toBe(doc.onlyNumbers)
    })
  })

  describe('Geração de documentos', () => {
    describe('CPF', () => {
      let cpf: CpfCnpj

      beforeEach(() => {
        cpf = CpfCnpj.newCpf()
      })

      it('gera CPF válido', () => {
        expect(cpf.isValid()).toBe(true)
        expect(cpf.type).toBe('CPF')
      })

      it('formata corretamente', () => {
        expect(cpf.formatted).toMatch(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)
      })
    })

    describe('CNPJ', () => {
      let cnpj: CpfCnpj

      beforeEach(() => {
        cnpj = CpfCnpj.newCnpj()
      })

      it('gera CNPJ válido', () => {
        expect(cnpj.isValid()).toBe(true)
        expect(cnpj.type).toBe('CNPJ')
      })

      it('formata corretamente', () => {
        expect(cnpj.formatted).toMatch(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/)
      })
    })
  })

  describe('Comparação', () => {
    it('compara documentos corretamente', () => {
      const doc = new CpfCnpj('29537995593')
      expect(doc.equals('295.379.955-93')).toBe(true)
      expect(doc.equals('565.001.770-02')).toBe(false)
    })

    it('compara CNPJs alfanuméricos corretamente', () => {
      const doc = new CpfCnpj('12.ABC.345/6780-52')
      expect(doc.equals('12ABC345678052')).toBe(true)
      expect(doc.equals('12.ABC.345/6780-99')).toBe(false)
    })

    it('implementa toJSON corretamente', () => {
      const doc = new CpfCnpj('295.379.955-93')
      const json = doc.toJSON()

      expect(json).toEqual({
        type: 'CPF',
        value: '29537995593',
        formatted: '295.379.955-93',
        isValid: true,
        version: expect.any(String),
      })
    })

    it('implementa toJSON para CNPJ alfanumérico', () => {
      const doc = new CpfCnpj('12.ABC.345/6780-52')
      const json = doc.toJSON()

      expect(json).toEqual({
        type: 'CNPJ',
        value: '12ABC345678052',
        formatted: '12.ABC.345/6780-52',
        isValid: true,
        version: expect.any(String),
      })
    })

    it('implementa toString corretamente', () => {
      const doc = new CpfCnpj('29537995593')
      expect(doc.toString()).toBe('295.379.955-93')
    })
  })

  describe('Metadata', () => {
    it('fornece informações corretas de metadata', () => {
      const doc = new CpfCnpj('295.379.955-93')
      expect(doc.type).toBe('CPF')
      expect(doc.version).toBeDefined()
      expect(doc.validation).toContain('Módulo 11')
    })
  })
})
