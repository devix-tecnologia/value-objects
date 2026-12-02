![value-objects](docs/banner.png)

[![npm](https://img.shields.io/npm/v/@devix-tecnologia/value-objects)](https://www.npmjs.com/package/@devix-tecnologia/value-objects)
[![downloads](https://img.shields.io/npm/dm/@devix-tecnologia/value-objects)](https://www.npmjs.com/package/@devix-tecnologia/value-objects)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
[![CI](https://github.com/devix-tecnologia/value-objects/actions/workflows/package_deploy.yml/badge.svg)](https://github.com/devix-tecnologia/value-objects/actions/workflows/package_deploy.yml)

# @devix-tecnologia/value-objects

Brazilian value objects, validated and formatted: CPF and CNPJ (including the alphanumeric CNPJ that the Receita Federal adopts in 2026), phone numbers, vehicle plates (old and Mercosul) and base64 images. No runtime dependencies; ESM and CommonJS, with types.

## Quick start

```bash
pnpm add @devix-tecnologia/value-objects   # or: npm i @devix-tecnologia/value-objects
```

```typescript
import {
  CpfCnpj,
  Telefone,
  PlacaVeiculo,
  ImagemBase64,
} from '@devix-tecnologia/value-objects'

new CpfCnpj('52998224725').formatted // '529.982.247-25'
new CpfCnpj('12ABC34501DE35').isValid() // true (alphanumeric CNPJ)
new Telefone('27 97645-5555').formatted // '+55 27 97645-5555'
new PlacaVeiculo('abc1d23').formatted // 'ABC1D23' (format: 'MERCOSUL')
new ImagemBase64(dataUri).format // 'PNG', 'JPEG', 'WEBP'…
```

Requires Node.js 22 or later. The types work with TypeScript 4.7 or later.

### Import paths

| Path                                 | Exports                                                                           |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| `@devix-tecnologia/value-objects`    | Everything: `Telefone`, `ImagemBase64` and, for compatibility, the Brazilian ones |
| `@devix-tecnologia/value-objects/br` | Brazilian rules: `CpfCnpj`, `PlacaVeiculo` and their types                        |

`Telefone` stays in the root: it is international, with the Brazilian rules when the country code is 55.

```typescript
import { CpfCnpj, PlacaVeiculo } from '@devix-tecnologia/value-objects/br'
```

## Value objects

Every value object has `isValid()`, `formatted`, `toJSON()`, `toString()` and `equals()`. The class names are in Portuguese, as the domain is Brazilian.

| Class          | What it holds                                                      | Details                                                  |
| -------------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| `CpfCnpj`      | CPF or CNPJ, numeric or alphanumeric                               | [src/br/cpf_cnpj](./src/br/cpf_cnpj/README.md)           |
| `Telefone`     | Phone number, with country code and Brazilian area code (DDD)      | [src/telefone](./src/telefone/README.md)                 |
| `PlacaVeiculo` | Vehicle plate, old (`ABC-1234`) or Mercosul (`ABC1D23`)            | [src/br/placa_veiculo](./src/br/placa_veiculo/README.md) |
| `ImagemBase64` | Base64 image or data URI, with the format read from the file bytes | [src/imagem_base64](./src/imagem_base64/README.md)       |

### CpfCnpj

```typescript
const cpf = new CpfCnpj('529.982.247-25')
cpf.isValid() // true
cpf.formatted // '529.982.247-25'

const cnpj = new CpfCnpj('12ABC34501DE35')
cnpj.isValid() // true
cnpj.formatted // '12.ABC.345/01DE-35'
```

### Telefone

```typescript
const tel = new Telefone('+55 11 91234-5678')
tel.isValid() // true
tel.formatted // '+55 11 91234-5678'

new Telefone({ countryCode: '55', areaCode: '27', phoneNum: '97643-0476' })
  .formatted // '+55 27 97643-0476'
```

### PlacaVeiculo

```typescript
const placa = new PlacaVeiculo('ABC1234')
placa.isValid() // true
placa.formatted // 'ABC-1234'
placa.format // 'ANTIGA' ('MERCOSUL' for ABC1D23)

```

### ImagemBase64

```typescript
const img = new ImagemBase64(base64String)
img.isValid() // true
img.format // 'PNG', 'JPEG', 'WEBP'…
```

## Invalid values

- `CpfCnpj`, `PlacaVeiculo` and `ImagemBase64` accept any input in the constructor; `isValid()` tells whether it is valid.
- `Telefone` throws in the constructor when it cannot read a phone number from the string; pass an object (`{ countryCode, areaCode, phoneNum }`) to build one field by field.
- `formatted`, `unformatted` and `isValid({ raiseException: true })` throw an `Error` when the value is invalid. Check `isValid()` first when the input comes from a user.

```typescript
const doc = new CpfCnpj(input)
if (doc.isValid()) save(doc.formatted)
```

## Rules and sources

Each rule follows the official source, cited in the tests:

| Value object  | Rule                                                                              | Source                                                                                                                                                                                                                                   |
| ------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CPF           | Check digits by modulo 11; sequences of a repeated digit are refused              | Receita Federal                                                                                                                                                                                                                          |
| CNPJ          | Alphanumeric: each character is worth its ASCII code minus 48, then modulo 11     | [Receita Federal FAQ](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) and [Serpro](https://serpro.gov.br/menu/noticias/videos/calculodvcnpjalfanaumerico.pdf) |
| Phone         | Brazilian area codes (DDD); subscriber number with 8 digits, or 9 starting with 9 | Anatel, Resolutions 553/2010 and 749/2022                                                                                                                                                                                                |
| Vehicle plate | Mercosul plate without hyphen (`ABC1D23`); old plate `ABC-1234`                   | Contran, Resolution 780/2019                                                                                                                                                                                                             |
| Base64 image  | Format by the file signature (magic bytes); data URI as in RFC 2397               | WHATWG MIME Sniffing and each format's specification                                                                                                                                                                                     |

## Changelog

The changes of each version are in the [GitHub releases](https://github.com/devix-tecnologia/value-objects/releases). Versions before 2.6.1 are deprecated on npm: upgrade to the latest 2.x.

## Roadmap

Planned value objects: address, email, person name, money and ZIP code (CEP). Ideas and help are welcome in the [issues](https://github.com/devix-tecnologia/value-objects/issues).

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md): fork, create a branch, add tests and open a pull request.

## License

MIT. See [LICENSE](LICENSE).
