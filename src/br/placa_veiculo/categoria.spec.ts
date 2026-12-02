import { describe, it, expect } from 'vitest'
import {
  PlacaVeiculo,
  USOS_DO_VEICULO,
  CORES_DOS_CARACTERES,
  type CategoriaDaPlaca,
  type CorDosCaracteres,
  type UsoDoVeiculo,
} from './index'

// Resolução Contran nº 969/2022, Anexo I, item 1.1/1.1.1 e Tabela III
// (DOU de 24/06/2022, Edição 118, Seção 1, p. 57): cor dos caracteres e do
// fundo da PIV conforme o uso do veículo. Revogou a Resolução nº 780/2019 a
// partir de 01/07/2022.
const TABELA_III: ReadonlyArray<
  [
    UsoDoVeiculo,
    CategoriaDaPlaca['grupo'],
    CorDosCaracteres,
    'branca' | 'preta',
  ]
> = [
  ['particular', 'particular', 'preta', 'branca'],
  ['aluguel', 'comercial', 'vermelha', 'branca'],
  ['aprendizagem', 'comercial', 'vermelha', 'branca'],
  ['oficial', 'oficial', 'azul', 'branca'],
  ['representacao', 'oficial', 'azul', 'branca'],
  ['missao-diplomatica', 'diplomatico', 'dourada', 'branca'],
  ['corpo-consular', 'diplomatico', 'dourada', 'branca'],
  ['corpo-diplomatico', 'diplomatico', 'dourada', 'branca'],
  ['organismo-consular-ou-internacional', 'diplomatico', 'dourada', 'branca'],
  ['acordo-de-cooperacao-internacional', 'diplomatico', 'dourada', 'branca'],
  ['experiencia', 'especial', 'verde', 'branca'],
  ['fabricante', 'especial', 'verde', 'branca'],
  ['colecao-mercosul', 'colecao', 'cinza', 'branca'],
  ['colecao-nacional', 'colecao', 'prata', 'preta'],
]

describe('PlacaVeiculo: categoria (Contran, Resolução nº 969/2022, Tabela III)', () => {
  it('a lista de usos é a da Tabela III, sem uso a mais', () => {
    expect([...USOS_DO_VEICULO].sort()).toEqual(
      TABELA_III.map(([uso]) => uso).sort()
    )
    expect([...CORES_DOS_CARACTERES].sort()).toEqual(
      [...new Set(TABELA_III.map(([, , cor]) => cor))].sort()
    )
  })

  it.each(TABELA_III)(
    'uso %s: grupo %s, caracteres %s, fundo %s',
    (uso, grupo, caracteres, fundo) => {
      const placa = new PlacaVeiculo('ABC1D23', { uso })
      expect(placa.categoria).toEqual({ grupo, uso, caracteres, fundo })
      expect(placa.grupo).toBe(grupo)
      expect(placa.uso).toBe(uso)
    }
  )

  describe('pela cor dos caracteres', () => {
    it.each([
      ['preta', 'particular', 'particular', 'branca'],
      ['cinza', 'colecao', 'colecao-mercosul', 'branca'],
      ['prata', 'colecao', 'colecao-nacional', 'preta'],
    ] as const)(
      'a cor %s só serve a um uso: grupo %s, uso %s',
      (cor, grupo, uso, fundo) => {
        const placa = new PlacaVeiculo('ABC1D23', { cor })
        expect(placa.categoria).toEqual({
          grupo,
          uso,
          caracteres: cor,
          fundo,
        })
      }
    )

    it.each([
      ['vermelha', 'comercial'],
      ['azul', 'oficial'],
      ['verde', 'especial'],
      ['dourada', 'diplomatico'],
    ] as const)(
      'a cor %s serve a mais de um uso: grupo %s, uso indefinido',
      (cor, grupo) => {
        const placa = new PlacaVeiculo('ABC1D23', { cor })
        expect(placa.grupo).toBe(grupo)
        expect(placa.uso).toBeUndefined()
        expect(placa.categoria).toEqual({
          grupo,
          uso: undefined,
          caracteres: cor,
          fundo: 'branca',
        })
      }
    )

    it('na placa antiga a cor não dá categoria (as cores da Tabela III são da PIV)', () => {
      const placa = new PlacaVeiculo('ABC1234', { cor: 'vermelha' })
      expect(placa.isValid()).toBe(true)
      expect(placa.categoria).toBeUndefined()
      expect(placa.grupo).toBeUndefined()
    })

    it('na placa inválida a cor não dá categoria', () => {
      expect(
        new PlacaVeiculo('INVALIDA', { cor: 'vermelha' }).categoria
      ).toBeUndefined()
    })
  })

  it('na placa antiga, a categoria existe só para quem informa o uso', () => {
    const placa = new PlacaVeiculo('ABC-1234', { uso: 'aluguel' })
    expect(placa.grupo).toBe('comercial')
    expect(placa.uso).toBe('aluguel')
  })

  it('sem uso nem cor, tudo como antes', () => {
    const placa = new PlacaVeiculo('ABC1D23')
    expect(placa.categoria).toBeUndefined()
    expect(placa.grupo).toBeUndefined()
    expect(placa.uso).toBeUndefined()
    expect(placa.toJSON()).not.toHaveProperty('categoria')
  })

  it('recusa uso e cor juntos, e uso ou cor fora da tabela', () => {
    const juntos = { uso: 'aluguel', cor: 'vermelha' } as never
    expect(() => new PlacaVeiculo('ABC1D23', juntos)).toThrow('não os dois')
    expect(() => new PlacaVeiculo('ABC1D23', { uso: 'taxi' } as never)).toThrow(
      'Uso do veículo desconhecido: taxi'
    )
    expect(
      () => new PlacaVeiculo('ABC1D23', { cor: 'amarela' } as never)
    ).toThrow('Cor dos caracteres desconhecida: amarela')
  })

  it('equals compara só os caracteres', () => {
    const aluguel = new PlacaVeiculo('ABC1D23', { uso: 'aluguel' })
    const particular = new PlacaVeiculo('ABC1D23', { uso: 'particular' })
    const semUso = new PlacaVeiculo('abc1d23')
    expect(aluguel.equals(particular)).toBe(true)
    expect(aluguel.equals(semUso)).toBe(true)
    expect(aluguel.equals('ABC1D23')).toBe(true)
  })

  it('toJSON inclui a categoria quando há', () => {
    expect(new PlacaVeiculo('ABC1D23', { uso: 'oficial' }).toJSON()).toEqual({
      type: 'VEHICLE_PLATE',
      value: 'ABC1D23',
      formatted: 'ABC1D23',
      format: 'MERCOSUL',
      isValid: true,
      version: '1.0.0',
      categoria: {
        grupo: 'oficial',
        uso: 'oficial',
        caracteres: 'azul',
        fundo: 'branca',
      },
    })
  })

  it('a categoria devolvida não altera a tabela', () => {
    const placa = new PlacaVeiculo('ABC1D23', { uso: 'particular' })
    ;(placa.categoria as { fundo: string }).fundo = 'preta'
    expect(
      new PlacaVeiculo('XYZ1A23', { uso: 'particular' }).categoria.fundo
    ).toBe('branca')
  })
})
