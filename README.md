![value-objects](docs/banner.png)

[![npm](https://img.shields.io/npm/v/@devix-tecnologia/value-objects)](https://www.npmjs.com/package/@devix-tecnologia/value-objects)
[![downloads](https://img.shields.io/npm/dm/@devix-tecnologia/value-objects)](https://www.npmjs.com/package/@devix-tecnologia/value-objects)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
[![CI](https://github.com/devix-tecnologia/value-objects/actions/workflows/package_deploy.yml/badge.svg)](https://github.com/devix-tecnologia/value-objects/actions/workflows/package_deploy.yml)

# @devix-tecnologia/value-objects

Value objects for TypeScript — validated, formatted, typed — with first-class Brazilian support:
one place for the rules of phone numbers, base64 images, CPF, CNPJ (alphanumeric included) and
vehicle plates. No runtime dependencies; ESM and CommonJS, with types.

## Quick start

```bash
pnpm add @devix-tecnologia/value-objects   # or: npm i @devix-tecnologia/value-objects
```

```typescript
import { Telefone, ImagemBase64 } from '@devix-tecnologia/value-objects'
import { CpfCnpj, PlacaVeiculo } from '@devix-tecnologia/value-objects/br'

new Telefone('27 97645-5555').formatted // '+55 27 97645-5555'
new ImagemBase64(base64OrDataUri).format // 'PNG', 'JPEG', 'WEBP'…
new CpfCnpj('52998224725').formatted // '529.982.247-25'
new CpfCnpj('12ABC34501DE35').isValid() // true (alphanumeric CNPJ)
new PlacaVeiculo('abc1d23').formatted // 'ABC1D23' (format: 'MERCOSUL')
```

Requires Node.js 22 or later. The types work with TypeScript 4.7 or later.

## Why value objects?

> **Governments ship breaking changes too.**

A CPF, a CNPJ, a plate or a phone number looks like a string. It is not: it carries rules —
check digits, formats, valid area codes — and those rules belong to someone else. The Receita
Federal, Contran, Anatel and the IETF change them on their schedule, not yours.

When every project copies the rule (a regex here, a `parseInt` there, a numeric database column
somewhere else), each change becomes a hunt across repositories. A value object keeps the rule
in **one place**: a single source of truth that every package and project imports. That is
cohesion, and it is cheaper: when the rule changes, you update one dependency instead of
auditing every codebase.

The alphanumeric CNPJ is the real example. In October 2024 the Receita Federal announced that
CNPJs would accept letters (IN RFB 2,229/2024), and on 31 July 2026 it issued the first one.
Every `/^\d{14}$/`, every `Number(cnpj)` and every numeric column broke on that day. Projects
that validated the CNPJ in one place changed one version number.

It was not the first time, and it will not be the last:

![The rules change: timeline of the CPF, CNPJ, vehicle plate, phone, money, base64 and e-mail rules, 1942–2026](docs/timeline.png)

Eight currencies in 52 years, a ninth digit on every mobile phone, a new plate with new colors,
letters in the CNPJ. The rules will change again; this package exists so that, when they do, the change
lands in one place. Every date, body and document is in [docs/TIMELINE.md](docs/TIMELINE.md).

## Groups and import paths

| Path                                 | Group           | Exports                                                                  |
| ------------------------------------ | --------------- | ------------------------------------------------------------------------ |
| `@devix-tecnologia/value-objects`    | Universal       | `Telefone`, `ImagemBase64` and, for compatibility, everything from `/br` |
| `@devix-tecnologia/value-objects/br` | Brazilian rules | `CpfCnpj`, `PlacaVeiculo`, their types and constants                     |

`Telefone` stays in the root: it is international, with the Brazilian numbering plan applied
when the country code is 55. The root still re-exports the Brazilian value objects, so existing
`import { CpfCnpj } from '@devix-tecnologia/value-objects'` keeps working.

The class names are in Portuguese: they are the public API and stay as they are.

## Value objects

Every value object has `isValid()`, `formatted`, `toJSON()`, `toString()` and `equals()`, plus
`type`, `version` and `validation` metadata.

| Class          | Path  | What it holds                                                                         | Details                                    |
| -------------- | ----- | ------------------------------------------------------------------------------------- | ------------------------------------------ |
| `Telefone`     | root  | Phone number, with country code and Brazilian area code (DDD)                         | [README](./src/telefone/README.md)         |
| `ImagemBase64` | root  | Base64 image or data URI, with the format read from the file bytes                    | [README](./src/imagem_base64/README.md)    |
| `CpfCnpj`      | `/br` | CPF or CNPJ, numeric or alphanumeric                                                  | [README](./src/br/cpf_cnpj/README.md)      |
| `PlacaVeiculo` | `/br` | Vehicle plate, old (`ABC-1234`) or Mercosul (`ABC1D23`), with its category and colors | [README](./src/br/placa_veiculo/README.md) |

### Telefone

```typescript
const tel = new Telefone('+55 11 91234-5678')
tel.isValid() // true
tel.formatted // '+55 11 91234-5678'
tel.value // '5511912345678'
tel.country // 'BR'
tel.estate // 'SP' (state of the area code)

new Telefone({ countryCode: '+1', areaCode: '415', phoneNum: '555-0123' })
  .formatted // '+1 415 555-0123'
```

### ImagemBase64

```typescript
const img = new ImagemBase64('data:image/png;base64,iVBORw0KGgo…')
img.isValid() // true
img.format // 'PNG' (from the data URI type, or from the file signature in plain base64)
img.content // the base64 without the data URI prefix
img.formatted // the data URI
```

### CpfCnpj

```typescript
const cpf = new CpfCnpj('529.982.247-25')
cpf.type // 'CPF'
cpf.value // '52998224725'

const cnpj = new CpfCnpj('12ABC34501DE35')
cnpj.type // 'CNPJ'
cnpj.formatted // '12.ABC.345/01DE-35'
```

### PlacaVeiculo

```typescript
new PlacaVeiculo('abc-1234').formatted // 'ABC-1234' (format: 'ANTIGA')
new PlacaVeiculo('abc 1d23').formatted // 'ABC1D23' (format: 'MERCOSUL', no hyphen)

const plate = new PlacaVeiculo('ABC1D23', { uso: 'aluguel' })
plate.categoria
// { grupo: 'comercial', uso: 'aluguel', caracteres: 'vermelha', fundo: 'branca' }

new PlacaVeiculo('ABC1D23', { cor: 'azul' }).grupo // 'oficial'
```

The category comes from the vehicle's use **or** from the color of the characters (never
both: it does not compile), following Contran Resolution 969/2022, Annex I, Table III.

## Invalid values

- `CpfCnpj`, `PlacaVeiculo` and `ImagemBase64` accept any string in the constructor;
  `isValid()` tells whether it is valid.
- `Telefone` throws in the constructor when it cannot read a phone number from the string;
  pass an object (`{ countryCode, areaCode, phoneNum }`) to build one field by field.
- `PlacaVeiculo` throws when the options bring both `uso` and `cor`, or a value outside
  Table III.
- `formatted`, `value`, `unformatted` and `isValid({ raiseException: true })` throw an `Error`
  when the value is invalid. Check `isValid()` first when the input comes from a user.

```typescript
const doc = new CpfCnpj(input)
if (doc.isValid()) save(doc.formatted)
```

## Rules and sources

Each rule follows the official source, cited in the tests. The history of each rule is in
[docs/TIMELINE.md](docs/TIMELINE.md).

| Value object  | Rule                                                                                       | Source                                                                                                                                                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CPF           | Check digits by modulo 11; sequences of a repeated digit are refused                       | Receita Federal                                                                                                                                                                                                                                             |
| CNPJ          | Alphanumeric: each character is worth its ASCII code minus 48, then modulo 11              | IN RFB 2,229/2024; [Receita Federal Q&A](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) and [Serpro](https://serpro.gov.br/menu/noticias/videos/calculodvcnpjalfanaumerico.pdf) |
| Phone         | Brazilian area codes (DDD); subscriber number with 8 digits, or 9 starting with 9          | Anatel, Resolution 553/2010 (ninth digit) and Resolution 749/2022 (numbering regulation)                                                                                                                                                                    |
| Vehicle plate | Mercosul plate without hyphen (`ABC1D23`); old plate `ABC-1234`                            | [Contran Resolution 969/2022](https://www.gov.br/transportes/pt-br/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao9692022.pdf), which replaced Resolution 780/2019 on 2022-07-01                                                              |
| Plate colors  | Category by use or by character color; background white, or black for national collection  | Contran Resolution 969/2022, Annex I, item 1.1/1.1.1 and Table III (DOU of 2022-06-24, Section 1, p. 57)                                                                                                                                                    |
| Base64 image  | Format by the file signature (magic bytes); data URI as in RFC 2397; base64 as in RFC 4648 | WHATWG MIME Sniffing and each format's specification                                                                                                                                                                                                        |

## Changelog

The changes of each version are in the [GitHub releases](https://github.com/devix-tecnologia/value-objects/releases). Versions before 2.6.1 are deprecated on npm: upgrade to the latest 2.x.

## Roadmap

Next, in this order:

| Value object     | Group     | Why                                                                                  |
| ---------------- | --------- | ------------------------------------------------------------------------------------ |
| `Cep` (ZIP code) | `/br`     | Postal code of the Correios, with or without hyphen                                  |
| `ChavePix`       | `/br`     | A discriminated union over the objects above: CPF, CNPJ, phone, e-mail or random key |
| Money            | universal | Amount and ISO 4217 currency together, no float, no currency conversion              |

Later candidates: e-mail, a validity period (start and end, "as of an instant"), geographic coordinates, GTIN/EAN barcodes, VIN, IBAN, country, language and currency codes; and, in `/br`, the bank slip (boleto), the NF-e access key, the state tax registration (Inscrição Estadual), RENAVAM, CNH, PIS/PASEP/NIT, voter ID and the national health card (CNS).

Ideas and help are welcome in the [issues](https://github.com/devix-tecnologia/value-objects/issues): choose the value object in the form.

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md): fork, create a branch, add
tests and open a pull request. When a rule changes, cite the official document in the test.

The README images are generated from HTML: `pnpm banner` (`docs/banner.html`) and
`pnpm timeline` (`docs/timeline.html`).

## License

MIT. See [LICENSE](LICENSE).
