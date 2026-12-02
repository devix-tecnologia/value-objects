# CpfCnpj

Validates and formats a CPF or a CNPJ, including the alphanumeric CNPJ that the Receita
Federal started issuing on 2026-07-31 (IN RFB 2,229/2024).

```typescript
import { CpfCnpj } from '@devix-tecnologia/value-objects/br'
// or, as before: from '@devix-tecnologia/value-objects'
```

## Usage

```typescript
const doc = new CpfCnpj('529.982.247-25') // string or number; punctuation is ignored

doc.isValid() // true
doc.type // 'CPF' ('CNPJ' or 'INVALID')
doc.value // '52998224725'
doc.formatted // '529.982.247-25'

const cnpj = new CpfCnpj('12.abc.345/01de-35') // letters are upper-cased
cnpj.type // 'CNPJ'
cnpj.value // '12ABC34501DE35'
cnpj.formatted // '12.ABC.345/01DE-35'

// Comparison, regardless of punctuation: another CpfCnpj or a string
doc.equals('52998224725') // true
```

## Static helpers

They return a `CpfCnpj` with valid check digits (random, numeric):

- `CpfCnpj.newCpf()`
- `CpfCnpj.newCnpj()`

## Rules

- **CPF**: 11 digits; check digits by modulo 11. Sequences of a single repeated digit
  (`111.111.111-11`) are refused.
- **CNPJ**: 14 positions. The first 12 may be letters or digits; the last two (check digits)
  are always digits. Each character is worth its ASCII code minus 48 (`0` = 0, `9` = 9,
  `A` = 17, `Z` = 42), then modulo 11 with weights 2 to 9 — as in the Receita Federal
  [Q&A](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf)
  and the [Serpro](https://serpro.gov.br/menu/noticias/videos/calculodvcnpjalfanaumerico.pdf)
  example. Numeric CNPJs stay valid.

## Invalid values

The constructor accepts any input; `isValid()` tells whether it is valid. `value`,
`formatted`, `toString()`, `toJSON()` and `isValid({ raiseException: true })` throw an
`Error` when it is not.

`onlyNumbers` is deprecated: use `value`, since an alphanumeric CNPJ has letters.
