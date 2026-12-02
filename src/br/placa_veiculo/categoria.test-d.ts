import { describe, expectTypeOf, it } from 'vitest'
import {
  PlacaVeiculo,
  type PlateCategory,
  type PlateGroup,
  type VehicleUse,
} from './index'

// Tipos da categoria (Contran, Resolução nº 969/2022, Anexo I, Tabela III).
// Rodam no `pnpm test` (typecheck do Vitest).
describe('tipos da categoria da placa', () => {
  it('o uso fixa grupo, cores e uso no tipo', () => {
    const placa = new PlacaVeiculo('ABC1D23', { use: 'aluguel' })
    expectTypeOf(placa.category).toEqualTypeOf<{
      group: 'comercial'
      use: 'aluguel'
      characters: 'vermelha'
      background: 'branca'
    }>()
    expectTypeOf(placa.group).toEqualTypeOf<'comercial'>()
    expectTypeOf(placa.use).toEqualTypeOf<'aluguel'>()

    expectTypeOf(
      new PlacaVeiculo('ABC1D23', { use: 'colecao-nacional' }).category
    ).toEqualTypeOf<{
      group: 'colecao'
      use: 'colecao-nacional'
      characters: 'prata'
      background: 'preta'
    }>()
  })

  it('a cor ambígua deixa o uso indefinido no tipo; a categoria pode faltar (placa antiga)', () => {
    const placa = new PlacaVeiculo('ABC1D23', { color: 'vermelha' })
    expectTypeOf(placa.category).toEqualTypeOf<
      | {
          group: 'comercial'
          use: undefined
          characters: 'vermelha'
          background: 'branca'
        }
      | undefined
    >()
    expectTypeOf(placa.use).toEqualTypeOf<undefined>()
    expectTypeOf(placa.group).toEqualTypeOf<'comercial' | undefined>()
  })

  it('a cor de um uso só dá o uso no tipo', () => {
    expectTypeOf(
      new PlacaVeiculo('ABC1D23', { color: 'cinza' }).use
    ).toEqualTypeOf<'colecao-mercosul' | undefined>()
  })

  it('sem opções, a categoria é a união ou undefined', () => {
    const placa = new PlacaVeiculo('ABC1D23')
    expectTypeOf(placa.category).toEqualTypeOf<PlateCategory | undefined>()
    expectTypeOf(placa.group).toEqualTypeOf<PlateGroup | undefined>()
    expectTypeOf(placa.use).toEqualTypeOf<VehicleUse | undefined>()
  })

  it('a união é discriminada por grupo', () => {
    const categoria = new PlacaVeiculo('ABC1D23').category
    if (categoria?.group === 'oficial') {
      expectTypeOf(categoria.characters).toEqualTypeOf<'azul'>()
      expectTypeOf(categoria.use).toEqualTypeOf<
        'oficial' | 'representacao' | undefined
      >()
    }
    if (categoria?.group === 'colecao') {
      expectTypeOf(categoria.background).toEqualTypeOf<'branca' | 'preta'>()
      if (categoria.characters === 'prata') {
        expectTypeOf(categoria.use).toEqualTypeOf<'colecao-nacional'>()
      }
    }
  })

  it('placa com opção específica cabe onde se espera PlacaVeiculo', () => {
    expectTypeOf(
      new PlacaVeiculo('ABC1D23', { use: 'fabricante' })
    ).toExtend<PlacaVeiculo>()
  })

  it('uso e cor juntos não compilam, nem uso ou cor fora da tabela', () => {
    // @ts-expect-error uso e cor são alternativos (união), nunca os dois
    new PlacaVeiculo('ABC1D23', { use: 'aluguel', color: 'vermelha' })
    // @ts-expect-error "taxi" não é uso da Tabela III
    new PlacaVeiculo('ABC1D23', { use: 'taxi' })
    // @ts-expect-error "amarela" não é cor da Tabela III
    new PlacaVeiculo('ABC1D23', { color: 'amarela' })
  })
})
