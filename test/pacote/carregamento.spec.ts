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
    aliases: vo.Telefone === vo.Phone && vo.ImagemBase64 === vo.Base64Image && vo.Medida === vo.Measure && vo.medida === vo.measure,
    telefone: new vo.Telefone('27 97643-0476') instanceof vo.Phone,
    email: vo.EnderecoDeEmail === vo.Email && new vo.Email('A@Jardim.Example').isFrom(new vo.Dominio('jardim.example')),
    url: new vo.Url('https://lotes.jardim.example/leiloes/1').isWithin('jardim.example', '/leiloes'),
    medida: vo.measure(10, 'liter').convert('milliliter').formatted,
    medidaPorOf: vo.Measure.of('2.5', 'kilometer').add(vo.measure(500, 'meter')).formatted,
    dizima: vo.measure(1, 'meter').convert('inch').round(4).format({ decimals: 4, locale: 'pt-BR' }),
  }))`

  const esperado = {
    exportados: [
      'Base64Image',
      'CHARACTER_COLORS',
      'CpfCnpj',
      'DIMENSIONS',
      'Domain',
      'Dominio',
      'Email',
      'EnderecoDeEmail',
      'ImagemBase64',
      'Measure',
      'Medida',
      'Phone',
      'PlacaVeiculo',
      'Telefone',
      'Url',
      'VEHICLE_USES',
      'add',
      'compare',
      'convert',
      'measure',
      'medida',
      'subtract',
      'unitDefinition',
      'unitsOf',
    ],
    cnpjValido: true,
    aliases: true,
    telefone: true,
    email: true,
    url: true,
    medida: '10000 mL',
    medidaPorOf: '3 km',
    dizima: '39,3701 in',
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

  const PLACA_DE_ALUGUEL = { placa: 'ABC1D23', use: 'aluguel' }

  const relataBr = `process.stdout.write(JSON.stringify({
    exportados: Object.keys(br).sort(),
    cnpjValido: new br.CpfCnpj(${JSON.stringify(CNPJ_VALIDO)}).isValid(),
    grupo: new br.PlacaVeiculo(${JSON.stringify(PLACA_DE_ALUGUEL.placa)}, { use: ${JSON.stringify(PLACA_DE_ALUGUEL.use)} }).group,
    mesmaClasseDaRaiz: br.PlacaVeiculo === vo.PlacaVeiculo,
  }))`

  const esperadoBr = {
    exportados: ['CHARACTER_COLORS', 'CpfCnpj', 'PlacaVeiculo', 'VEHICLE_USES'],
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
    `import { PlacaVeiculo, type CommercialCategory } from ${JSON.stringify(de)}\n` +
    `const placa = new PlacaVeiculo('ABC1D23', { use: 'aluguel' })\n` +
    `export const caracteres: 'vermelha' = placa.category.characters\n` +
    `export const categoria: CommercialCategory = placa.category\n`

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

  // Tipos da Measure e dos aliases no consumidor: a grandeza e a unidade no
  // tipo, conversão entre grandezas recusada, Telefone igual a Phone.
  const usaTiposDaRaiz = (de: string) =>
    `import { measure, type Measure, Phone, Telefone, Base64Image, ImagemBase64 } from ${JSON.stringify(de)}\n` +
    `const ml: Measure<'volume', 'milliliter'> = measure(10, 'liter').convert('milliliter')\n` +
    `// @ts-expect-error volume não converte em comprimento\n` +
    `measure(10, 'liter').convert('meter')\n` +
    `// @ts-expect-error litro mais metro\n` +
    `measure(10, 'liter').add(measure(1, 'meter'))\n` +
    `const telefone: Phone = new Telefone('27 97643-0476')\n` +
    `const imagem: ImagemBase64 = new Base64Image('')\n` +
    `export { ml, telefone, imagem, Phone, ImagemBase64 }\n`

  it.each([
    ['CommonJS (node16)', 'tipos-raiz-measure.cts', ['--module', 'node16']],
    ['ESM (node16)', 'tipos-raiz-measure.mts', ['--module', 'node16']],
  ])(
    'entrega os tipos da Measure e dos aliases a um consumidor %s',
    (_descricao, arquivo, opcoes) => {
      writeFileSync(
        join(pastaDoConsumidor, arquivo),
        usaTiposDaRaiz(NOME_DO_PACOTE)
      )

      const resultado = executa(
        process.execPath,
        [tsc, '--noEmit', '--strict', '--target', 'es2020', ...opcoes, arquivo],
        pastaDoConsumidor
      )

      expect(resultado.codigo, resultado.saida + resultado.erro).toBe(0)
    }
  )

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
