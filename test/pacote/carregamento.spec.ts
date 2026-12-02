import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const NOME_DO_PACOTE = '@devix-tecnologia/value-objects'
const CNPJ_VALIDO = '11222333000181'

const raizDoRepositorio = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../..'
)

function executa(comando: string, args: string[], cwd: string) {
  const resultado = spawnSync(comando, args, { cwd, encoding: 'utf8' })
  return {
    codigo: resultado.status,
    saida: resultado.stdout ?? '',
    erro: [resultado.stderr, resultado.error?.message]
      .filter(Boolean)
      .join('\n'),
  }
}

function executaOuFalha(comando: string, args: string[], cwd: string) {
  const resultado = executa(comando, args, cwd)
  if (resultado.codigo !== 0) {
    throw new Error(
      `"${comando} ${args.join(' ')}" falhou (código ${resultado.codigo}):\n` +
        `${resultado.saida}\n${resultado.erro}`
    )
  }
  return resultado
}

describe('pacote instalado a partir do tarball', () => {
  let pastaTemporaria: string
  let pastaDoConsumidor: string

  beforeAll(() => {
    pastaTemporaria = realpathSync(
      mkdtempSync(join(tmpdir(), 'value-objects-pacote-'))
    )
    // Dentro do repositório o Node acharia o package.json e o node_modules
    // daqui, e o teste deixaria de ver o pacote como o consumidor o recebe.
    expect(relative(realpathSync(raizDoRepositorio), pastaTemporaria)).toMatch(
      /^\.\./
    )

    executaOuFalha('pnpm', ['build'], raizDoRepositorio)
    executaOuFalha(
      'pnpm',
      ['pack', '--pack-destination', pastaTemporaria],
      raizDoRepositorio
    )
    const tarballs = readdirSync(pastaTemporaria).filter((nome) =>
      nome.endsWith('.tgz')
    )
    expect(tarballs).toHaveLength(1)

    pastaDoConsumidor = join(pastaTemporaria, 'consumidor')
    mkdirSync(pastaDoConsumidor)
    writeFileSync(
      join(pastaDoConsumidor, 'package.json'),
      JSON.stringify({ name: 'consumidor', private: true })
    )
    executaOuFalha(
      'npm',
      [
        'install',
        '--no-audit',
        '--no-fund',
        '--no-package-lock',
        join(pastaTemporaria, tarballs[0]),
      ],
      pastaDoConsumidor
    )
  })

  afterAll(() => {
    if (pastaTemporaria) {
      rmSync(pastaTemporaria, { recursive: true, force: true })
    }
  })

  function rodaNoConsumidor(arquivo: string, conteudo: string) {
    writeFileSync(join(pastaDoConsumidor, arquivo), conteudo)
    return executa(process.execPath, [arquivo], pastaDoConsumidor)
  }

  const relata = `process.stdout.write(JSON.stringify({
    exportados: Object.keys(vo).sort(),
    cnpjValido: new vo.CpfCnpj(${JSON.stringify(CNPJ_VALIDO)}).isValid(),
  }))`

  const esperado = {
    exportados: [
      'CORES_DOS_CARACTERES',
      'CpfCnpj',
      'ImagemBase64',
      'PlacaVeiculo',
      'Telefone',
      'USOS_DO_VEICULO',
    ],
    cnpjValido: true,
  }

  it('carrega com require() num arquivo .cjs', () => {
    const resultado = rodaNoConsumidor(
      'carrega.cjs',
      `const vo = require(${JSON.stringify(NOME_DO_PACOTE)})\n${relata}\n`
    )

    expect(resultado.codigo, resultado.erro).toBe(0)
    expect(JSON.parse(resultado.saida)).toEqual(esperado)
  })

  it('carrega com import num arquivo .mjs', () => {
    const resultado = rodaNoConsumidor(
      'carrega.mjs',
      `import * as vo from ${JSON.stringify(NOME_DO_PACOTE)}\n${relata}\n`
    )

    expect(resultado.codigo, resultado.erro).toBe(0)
    expect(JSON.parse(resultado.saida)).toEqual(esperado)
  })

  const PLACA_DE_ALUGUEL = { placa: 'ABC1D23', uso: 'aluguel' }

  const relataBr = `process.stdout.write(JSON.stringify({
    exportados: Object.keys(br).sort(),
    cnpjValido: new br.CpfCnpj(${JSON.stringify(CNPJ_VALIDO)}).isValid(),
    grupo: new br.PlacaVeiculo(${JSON.stringify(PLACA_DE_ALUGUEL.placa)}, { uso: ${JSON.stringify(PLACA_DE_ALUGUEL.uso)} }).grupo,
    mesmaClasseDaRaiz: br.PlacaVeiculo === vo.PlacaVeiculo,
  }))`

  const esperadoBr = {
    exportados: [
      'CORES_DOS_CARACTERES',
      'CpfCnpj',
      'PlacaVeiculo',
      'USOS_DO_VEICULO',
    ],
    cnpjValido: true,
    grupo: 'comercial',
    mesmaClasseDaRaiz: true,
  }

  it('carrega /br com require() num arquivo .cjs', () => {
    const resultado = rodaNoConsumidor(
      'carrega-br.cjs',
      `const br = require(${JSON.stringify(`${NOME_DO_PACOTE}/br`)})\n` +
        `const vo = require(${JSON.stringify(NOME_DO_PACOTE)})\n${relataBr}\n`
    )

    expect(resultado.codigo, resultado.erro).toBe(0)
    expect(JSON.parse(resultado.saida)).toEqual(esperadoBr)
  })

  it('carrega /br com import num arquivo .mjs', () => {
    const resultado = rodaNoConsumidor(
      'carrega-br.mjs',
      `import * as br from ${JSON.stringify(`${NOME_DO_PACOTE}/br`)}\n` +
        `import * as vo from ${JSON.stringify(NOME_DO_PACOTE)}\n${relataBr}\n`
    )

    expect(resultado.codigo, resultado.erro).toBe(0)
    expect(JSON.parse(resultado.saida)).toEqual(esperadoBr)
  })

  const tsc = join(raizDoRepositorio, 'node_modules/typescript/bin/tsc')

  // Tipo de /br no consumidor: a categoria do uso informado, fixada no tipo.
  const usaTiposDeBr = (de: string) =>
    `import { PlacaVeiculo, type CategoriaComercial } from ${JSON.stringify(de)}\n` +
    `const placa = new PlacaVeiculo('ABC1D23', { uso: 'aluguel' })\n` +
    `export const caracteres: 'vermelha' = placa.categoria.caracteres\n` +
    `export const categoria: CategoriaComercial = placa.categoria\n`

  it.each([
    ['CommonJS (node16)', 'tipos-br.cts', ['--module', 'node16']],
    ['ESM (node16)', 'tipos-br.mts', ['--module', 'node16']],
    [
      'moduleResolution node10, que só lê typesVersions',
      'tipos-br-node10.ts',
      [
        '--module',
        'commonjs',
        '--moduleResolution',
        'node10',
        '--ignoreDeprecations',
        '6.0',
      ],
    ],
  ])(
    'entrega os tipos de /br a um consumidor %s',
    (_descricao, arquivo, opcoes) => {
      writeFileSync(
        join(pastaDoConsumidor, arquivo),
        usaTiposDeBr(`${NOME_DO_PACOTE}/br`)
      )

      const resultado = executa(
        process.execPath,
        [tsc, '--noEmit', '--strict', ...opcoes, arquivo],
        pastaDoConsumidor
      )

      expect(resultado.codigo, resultado.saida + resultado.erro).toBe(0)
    }
  )

  it('a raiz continua exportando os tipos brasileiros', () => {
    writeFileSync(
      join(pastaDoConsumidor, 'tipos-raiz.cts'),
      usaTiposDeBr(NOME_DO_PACOTE)
    )

    const resultado = executa(
      process.execPath,
      [tsc, '--noEmit', '--strict', '--module', 'node16', 'tipos-raiz.cts'],
      pastaDoConsumidor
    )

    expect(resultado.codigo, resultado.saida + resultado.erro).toBe(0)
  })

  it('entrega os tipos a um consumidor CommonJS em TypeScript', () => {
    writeFileSync(
      join(pastaDoConsumidor, 'tipos.cts'),
      `import { CpfCnpj } from ${JSON.stringify(NOME_DO_PACOTE)}\n` +
        `export const valido: boolean = new CpfCnpj(${JSON.stringify(CNPJ_VALIDO)}).isValid()\n`
    )
    const resultado = executa(
      process.execPath,
      [tsc, '--noEmit', '--strict', '--module', 'node16', 'tipos.cts'],
      pastaDoConsumidor
    )

    expect(resultado.codigo, resultado.saida + resultado.erro).toBe(0)
  })
})
