import { describe, it, expect } from 'vitest'
import {
  PlacaVeiculo,
  VEHICLE_USES,
  CHARACTER_COLORS,
  type PlateCategory,
  type CharacterColor,
  type VehicleUse,
} from './index'

// Resolução Contran nº 969/2022, Anexo I, item 1.1/1.1.1 e Tabela III
// (DOU de 24/06/2022, Edição 118, Seção 1, p. 57): cor dos caracteres e do
// fundo da PIV conforme o uso do veículo. Revogou a Resolução nº 780/2019 a
// partir de 01/07/2022.
const TABELA_III: ReadonlyArray<
  [VehicleUse, PlateCategory['group'], CharacterColor, 'branca' | 'preta']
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
    expect([...VEHICLE_USES].sort()).toEqual(
      TABELA_III.map(([uso]) => uso).sort()
    )
    expect([...CHARACTER_COLORS].sort()).toEqual(
      [...new Set(TABELA_III.map(([, , cor]) => cor))].sort()
    )
  })

  it.each(TABELA_III)(
    'uso %s: grupo %s, caracteres %s, fundo %s',
    (uso, grupo, caracteres, fundo) => {
      const placa = new PlacaVeiculo('ABC1D23', { use: uso })
      expect(placa.category).toEqual({
        group: grupo,
        use: uso,
        characters: caracteres,
        background: fundo,
      })
      expect(placa.group).toBe(grupo)
      expect(placa.use).toBe(uso)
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
        const placa = new PlacaVeiculo('ABC1D23', { color: cor })
        expect(placa.category).toEqual({
          group: grupo,
          use: uso,
          characters: cor,
          background: fundo,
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
        const placa = new PlacaVeiculo('ABC1D23', { color: cor })
        expect(placa.group).toBe(grupo)
        expect(placa.use).toBeUndefined()
        expect(placa.category).toEqual({
          group: grupo,
          use: undefined,
          characters: cor,
          background: 'branca',
        })
      }
    )

    it('na placa antiga a cor não dá categoria (as cores da Tabela III são da PIV)', () => {
      const placa = new PlacaVeiculo('ABC1234', { color: 'vermelha' })
      expect(placa.isValid()).toBe(true)
      expect(placa.category).toBeUndefined()
      expect(placa.group).toBeUndefined()
    })

    it('na placa inválida a cor não dá categoria', () => {
      expect(
        new PlacaVeiculo('INVALIDA', { color: 'vermelha' }).category
      ).toBeUndefined()
    })
  })

  it('na placa antiga, a categoria existe só para quem informa o uso', () => {
    const placa = new PlacaVeiculo('ABC-1234', { use: 'aluguel' })
    expect(placa.group).toBe('comercial')
    expect(placa.use).toBe('aluguel')
  })

  it('sem uso nem cor, tudo como antes', () => {
    const placa = new PlacaVeiculo('ABC1D23')
    expect(placa.category).toBeUndefined()
    expect(placa.group).toBeUndefined()
    expect(placa.use).toBeUndefined()
    expect(placa.toJSON()).not.toHaveProperty('category')
  })

  it('recusa uso e cor juntos, e uso ou cor fora da tabela', () => {
    const juntos = { use: 'aluguel', color: 'vermelha' } as never
    expect(() => new PlacaVeiculo('ABC1D23', juntos)).toThrow('not both')
    expect(() => new PlacaVeiculo('ABC1D23', { use: 'taxi' } as never)).toThrow(
      'Unknown vehicle use: taxi'
    )
    expect(
      () => new PlacaVeiculo('ABC1D23', { color: 'amarela' } as never)
    ).toThrow('Unknown character color: amarela')
  })

  it('equals compara só os caracteres', () => {
    const aluguel = new PlacaVeiculo('ABC1D23', { use: 'aluguel' })
    const particular = new PlacaVeiculo('ABC1D23', { use: 'particular' })
    const semUso = new PlacaVeiculo('abc1d23')
    expect(aluguel.equals(particular)).toBe(true)
    expect(aluguel.equals(semUso)).toBe(true)
    expect(aluguel.equals('ABC1D23')).toBe(true)
  })

  it('toJSON inclui a categoria quando há', () => {
    expect(new PlacaVeiculo('ABC1D23', { use: 'oficial' }).toJSON()).toEqual({
      type: 'VEHICLE_PLATE',
      value: 'ABC1D23',
      formatted: 'ABC1D23',
      format: 'MERCOSUL',
      isValid: true,
      version: '1.0.0',
      category: {
        group: 'oficial',
        use: 'oficial',
        characters: 'azul',
        background: 'branca',
      },
    })
  })

  it('a categoria devolvida não altera a tabela', () => {
    const placa = new PlacaVeiculo('ABC1D23', { use: 'particular' })
    ;(placa.category as { background: string }).background = 'preta'
    expect(
      new PlacaVeiculo('XYZ1A23', { use: 'particular' }).category.background
    ).toBe('branca')
  })
})
