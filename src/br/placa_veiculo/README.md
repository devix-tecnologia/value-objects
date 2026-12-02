# PlacaVeiculo

Validates and formats Brazilian vehicle plates, old (`ABC-1234`) and Mercosul (`ABC1D23`),
and gives the plate category and colors from the vehicle's use or the color of the characters.

```typescript
import { PlacaVeiculo } from '@devix-tecnologia/value-objects/br'
// or, as before: from '@devix-tecnologia/value-objects'
```

## Usage

```typescript
// Old format
const old = new PlacaVeiculo('ABC-1234')
old.isValid() // true
old.format // 'ANTIGA'
old.formatted // 'ABC-1234'
old.isOldFormat() // true

// Mercosul format
const mercosul = new PlacaVeiculo('ABC1D23')
mercosul.isValid() // true
mercosul.format // 'MERCOSUL'
mercosul.formatted // 'ABC1D23' (the Mercosul plate has no hyphen)
mercosul.isMercosul() // true

// Input is normalized: spaces and hyphens removed, upper case
new PlacaVeiculo('abc 1234').equals(new PlacaVeiculo('ABC-1234')) // true
```

## Accepted formats

| Format   | `format`   | Pattern                                   | Examples                        |
| -------- | ---------- | ----------------------------------------- | ------------------------------- |
| Old      | `ANTIGA`   | 3 letters + 4 digits                      | `ABC-1234`, `XYZ9876`           |
| Mercosul | `MERCOSUL` | 3 letters + 1 digit + 1 letter + 2 digits | `ABC1D23`, `XYZ9A87`, `ODC8I63` |

Anything else is `INVALID`. Both formats accept hyphens or spaces in the input; `formatted`
gives `ABC-1234` for the old plate and `ABC1D23`, without hyphen, for the Mercosul plate.

## Category and colors (Contran Resolution 969/2022)

The constructor optionally takes the vehicle's use **or** the color of the characters (never
both: it does not compile) and gives the plate category, following Contran Resolution
969/2022, Annex I, item 1.1/1.1.1 and Table III (DOU of 2022-06-24, Edition 118, Section 1,
p. 57), which revoked Resolution 780/2019 from 2022-07-01. The top band is blue in all of them.

The values are in Portuguese, as in the resolution: they are part of the API.

| Group (`grupo`) | Use (`uso`)                                                                                                                              | Characters | Background |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| `particular`    | `particular` (private)                                                                                                                   | `preta`    | `branca`   |
| `comercial`     | `aluguel` (for hire), `aprendizagem` (driving school)                                                                                    | `vermelha` | `branca`   |
| `oficial`       | `oficial` (government), `representacao` (representation)                                                                                 | `azul`     | `branca`   |
| `diplomatico`   | `missao-diplomatica`, `corpo-consular`, `corpo-diplomatico`, `organismo-consular-ou-internacional`, `acordo-de-cooperacao-internacional` | `dourada`  | `branca`   |
| `especial`      | `experiencia` (testing), `fabricante` (manufacturers of vehicles, parts and implements)                                                  | `verde`    | `branca`   |
| `colecao`       | `colecao-mercosul` (collector vehicle, used across Mercosul)                                                                             | `cinza`    | `branca`   |
| `colecao`       | `colecao-nacional` (collector vehicle, used only in Brazil)                                                                              | `prata`    | `preta`    |

Colors: `preta` black, `vermelha` red, `azul` blue, `dourada` gold, `verde` green, `cinza`
gray, `prata` silver, `branca` white.

```typescript
import {
  PlacaVeiculo,
  type CategoriaDaPlaca,
} from '@devix-tecnologia/value-objects/br'

const forHire = new PlacaVeiculo('ABC1D23', { uso: 'aluguel' })
forHire.categoria
// type and value: { grupo: 'comercial'; uso: 'aluguel'; caracteres: 'vermelha'; fundo: 'branca' }

const blue = new PlacaVeiculo('ABC1D23', { cor: 'azul' })
blue.grupo // 'oficial'
blue.uso // undefined: blue is government or representation, and the color does not say which

new PlacaVeiculo('ABC1D23', { uso: 'aluguel', cor: 'vermelha' }) // does not compile

function describe(categoria: CategoriaDaPlaca) {
  if (categoria.grupo === 'colecao') {
    categoria.fundo // 'branca' | 'preta'
  }
}
```

- The color gives the group. When a color serves more than one use (red, blue, gold, green),
  `uso` is `undefined`: it is never guessed.
- The colors are those of the Mercosul plate (PIV). The old plate had another color table,
  from another resolution, which is not implemented: there the color gives no category
  (`categoria` is `undefined`), and only the use does (with the PIV colors).
- Without use or color, `categoria`, `grupo` and `uso` are `undefined`, and everything else
  works as before.
- `equals` compares only the plate characters; `toJSON` includes `categoria` when there is one.
- `USOS_DO_VEICULO` and `CORES_DOS_CARACTERES` list the accepted values.
- The constructor throws when the options bring both `uso` and `cor` (in JavaScript, where it
  compiles), or a use or color outside Table III.

## API

### Properties

- `formatted`: the formatted plate (`ABC-1234` for the old one; the Mercosul one has no hyphen)
- `unformatted`: the plate without formatting
- `format`: `'ANTIGA'`, `'MERCOSUL'` or `'INVALID'`
- `type`: `'VEHICLE_PLATE'`
- `version`: implementation version
- `validation`: description of the validation applied
- `categoria`: category by use or color (discriminated union on `grupo`), or `undefined`
- `grupo`: group of the category, or `undefined`
- `uso`: vehicle use, or `undefined`

### Methods

- `isValid(config?)`: whether the plate is valid; `{ raiseException: true }` throws when it is not
- `equals(other)`: compares with another plate (a `PlacaVeiculo` or a string)
- `isMercosul()`: whether it is in the Mercosul format
- `isOldFormat()`: whether it is in the old format
- `toJSON()`: JSON representation
- `toString()`: the formatted plate

`formatted`, `unformatted`, `toString()` and `toJSON()` throw an `Error` when the plate is
invalid.

```typescript
const plate = new PlacaVeiculo('ABC1234')
JSON.stringify(plate.toJSON())
// {"type":"VEHICLE_PLATE","value":"ABC1234","formatted":"ABC-1234","format":"ANTIGA","isValid":true,"version":"1.0.0"}

try {
  new PlacaVeiculo('INVALID').isValid({ raiseException: true })
} catch (error) {
  // Error: Invalid vehicle plate
}
```

The history of the plate rules is in [docs/TIMELINE.md](../../../docs/TIMELINE.md).
