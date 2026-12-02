import { describe, expectTypeOf, it } from 'vitest'
import {
  PlacaVeiculo,
  type CategoriaDaPlaca,
  type GrupoDaPlaca,
  type UsoDoVeiculo,
} from './index'

// Tipos da categoria (Contran, Resolução nº 969/2022, Anexo I, Tabela III).
// Rodam no `pnpm test` (typecheck do Vitest).
describe('tipos da categoria da placa', () => {
  it('o uso fixa grupo, cores e uso no tipo', () => {
    const placa = new PlacaVeiculo('ABC1D23', { uso: 'aluguel' })
    expectTypeOf(placa.categoria).toEqualTypeOf<{
      grupo: 'comercial'
      uso: 'aluguel'
      caracteres: 'vermelha'
      fundo: 'branca'
    }>()
    expectTypeOf(placa.grupo).toEqualTypeOf<'comercial'>()
    expectTypeOf(placa.uso).toEqualTypeOf<'aluguel'>()

    expectTypeOf(
      new PlacaVeiculo('ABC1D23', { uso: 'colecao-nacional' }).categoria
    ).toEqualTypeOf<{
      grupo: 'colecao'
      uso: 'colecao-nacional'
      caracteres: 'prata'
      fundo: 'preta'
    }>()
  })

  it('a cor ambígua deixa o uso indefinido no tipo; a categoria pode faltar (placa antiga)', () => {
    const placa = new PlacaVeiculo('ABC1D23', { cor: 'vermelha' })
    expectTypeOf(placa.categoria).toEqualTypeOf<
      | {
          grupo: 'comercial'
          uso: undefined
          caracteres: 'vermelha'
          fundo: 'branca'
        }
      | undefined
    >()
    expectTypeOf(placa.uso).toEqualTypeOf<undefined>()
    expectTypeOf(placa.grupo).toEqualTypeOf<'comercial' | undefined>()
  })

  it('a cor de um uso só dá o uso no tipo', () => {
    expectTypeOf(
      new PlacaVeiculo('ABC1D23', { cor: 'cinza' }).uso
    ).toEqualTypeOf<'colecao-mercosul' | undefined>()
  })

  it('sem opções, a categoria é a união ou undefined', () => {
    const placa = new PlacaVeiculo('ABC1D23')
    expectTypeOf(placa.categoria).toEqualTypeOf<CategoriaDaPlaca | undefined>()
    expectTypeOf(placa.grupo).toEqualTypeOf<GrupoDaPlaca | undefined>()
    expectTypeOf(placa.uso).toEqualTypeOf<UsoDoVeiculo | undefined>()
  })

  it('a união é discriminada por grupo', () => {
    const categoria = new PlacaVeiculo('ABC1D23').categoria
    if (categoria?.grupo === 'oficial') {
      expectTypeOf(categoria.caracteres).toEqualTypeOf<'azul'>()
      expectTypeOf(categoria.uso).toEqualTypeOf<
        'oficial' | 'representacao' | undefined
      >()
    }
    if (categoria?.grupo === 'colecao') {
      expectTypeOf(categoria.fundo).toEqualTypeOf<'branca' | 'preta'>()
      if (categoria.caracteres === 'prata') {
        expectTypeOf(categoria.uso).toEqualTypeOf<'colecao-nacional'>()
      }
    }
  })

  it('placa com opção específica cabe onde se espera PlacaVeiculo', () => {
    expectTypeOf(
      new PlacaVeiculo('ABC1D23', { uso: 'fabricante' })
    ).toExtend<PlacaVeiculo>()
  })

  it('uso e cor juntos não compilam, nem uso ou cor fora da tabela', () => {
    // @ts-expect-error uso e cor são alternativos (união), nunca os dois
    new PlacaVeiculo('ABC1D23', { uso: 'aluguel', cor: 'vermelha' })
    // @ts-expect-error "taxi" não é uso da Tabela III
    new PlacaVeiculo('ABC1D23', { uso: 'taxi' })
    // @ts-expect-error "amarela" não é cor da Tabela III
    new PlacaVeiculo('ABC1D23', { cor: 'amarela' })
  })
})
