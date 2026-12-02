# PlacaVeiculo

Value Object para validação e formatação de placas de veículos brasileiros.

## Características

- Valida placas no formato antigo (ABC1234) e Mercosul (ABC1D23)
- Normaliza automaticamente a entrada (remove espaços, hífens e converte para maiúsculas)
- Fornece métodos para identificar o formato da placa

## Uso

```typescript
import { PlacaVeiculo } from '@devix-tecnologia/value-objects/br'
// ou, como antes: from '@devix-tecnologia/value-objects'

// Formato Antigo
const placaAntiga = new PlacaVeiculo('ABC-1234')
console.log(placaAntiga.isValid()) // true
console.log(placaAntiga.format) // 'ANTIGA'
console.log(placaAntiga.formatted) // 'ABC-1234'
console.log(placaAntiga.isOldFormat()) // true

// Formato Mercosul
const placaMercosul = new PlacaVeiculo('ABC1D23')
console.log(placaMercosul.isValid()) // true
console.log(placaMercosul.format) // 'MERCOSUL'
console.log(placaMercosul.formatted) // 'ABC1D23' (a Mercosul não tem hífen)
console.log(placaMercosul.isMercosul()) // true

// Validação e comparação
const placa1 = new PlacaVeiculo('abc1234')
const placa2 = new PlacaVeiculo('ABC-1234')
console.log(placa1.equals(placa2)) // true
```

## Formatos Aceitos

### Formato Antigo (ABC1234)

- 3 letras seguidas de 4 números
- Exemplo: `ABC-1234`, `XYZ9876`

### Formato Mercosul (ABC1D23)

- 3 letras + 1 número + 1 letra + 2 números
- Exemplo: `ABC1D23`, `XYZ9A87`, `ODC8I63` (aceita também com hífen ou espaço na entrada; o `formatted` sai sem hífen)

## Categoria e cores (Resolução Contran nº 969/2022)

O construtor aceita, opcionalmente, o uso do veículo **ou** a cor dos caracteres
(nunca os dois: não compila) e dá a categoria da placa conforme a Resolução
Contran nº 969/2022, Anexo I, item 1.1/1.1.1 e Tabela III (DOU de 24/06/2022,
Edição 118, Seção 1, p. 57), que revogou a Resolução nº 780/2019 a partir de
01/07/2022. A faixa superior é azul em todas.

| Grupo (`grupo`) | Uso (`uso`)                                                                                                                              | Caracteres | Fundo    |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------- |
| `particular`    | `particular`                                                                                                                             | `preta`    | `branca` |
| `comercial`     | `aluguel`, `aprendizagem`                                                                                                                | `vermelha` | `branca` |
| `oficial`       | `oficial`, `representacao`                                                                                                               | `azul`     | `branca` |
| `diplomatico`   | `missao-diplomatica`, `corpo-consular`, `corpo-diplomatico`, `organismo-consular-ou-internacional`, `acordo-de-cooperacao-internacional` | `dourada`  | `branca` |
| `especial`      | `experiencia`, `fabricante` (de veículos, peças e implementos)                                                                           | `verde`    | `branca` |
| `colecao`       | `colecao-mercosul` (uso no âmbito do Mercosul)                                                                                           | `cinza`    | `branca` |
| `colecao`       | `colecao-nacional` (uso restrito ao território nacional)                                                                                 | `prata`    | `preta`  |

```typescript
import {
  PlacaVeiculo,
  type CategoriaDaPlaca,
} from '@devix-tecnologia/value-objects/br'

const aluguel = new PlacaVeiculo('ABC1D23', { uso: 'aluguel' })
aluguel.categoria
// tipo e valor: { grupo: 'comercial'; uso: 'aluguel'; caracteres: 'vermelha'; fundo: 'branca' }

const azul = new PlacaVeiculo('ABC1D23', { cor: 'azul' })
azul.grupo // 'oficial'
azul.uso // undefined: azul é oficial ou representação, e a cor não diz qual

new PlacaVeiculo('ABC1D23', { uso: 'aluguel', cor: 'vermelha' }) // não compila

function descreve(categoria: CategoriaDaPlaca) {
  if (categoria.grupo === 'colecao') {
    categoria.fundo // 'branca' | 'preta'
  }
}
```

- Da cor sai o grupo. Quando a cor serve a mais de um uso (vermelha, azul,
  dourada, verde), o uso fica `undefined`: nunca é inventado.
- As cores valem para a PIV (Mercosul). A placa no padrão antigo tinha outra
  tabela de cores, de outra resolução, que não está implementada: nela a cor
  não dá categoria (`categoria` fica `undefined`), e a categoria só existe para
  quem informa o uso (com as cores da PIV).
- Sem uso nem cor, `categoria`, `grupo` e `uso` são `undefined`, e o resto
  funciona como antes.
- `equals` compara só os caracteres da placa; `toJSON` inclui `categoria`
  quando há.
- `USOS_DO_VEICULO` e `CORES_DOS_CARACTERES` listam os valores aceitos.

## API

### Propriedades

- `formatted`: Retorna a placa formatada (`ABC-1234` na antiga; a Mercosul sai sem hífen)
- `unformatted`: Retorna a placa sem formatação
- `format`: Retorna o tipo de formato ('ANTIGA', 'MERCOSUL' ou 'INVALID')
- `type`: Retorna 'VEHICLE_PLATE'
- `version`: Retorna a versão da implementação
- `validation`: Retorna descrição da validação aplicada
- `categoria`: Categoria pelo uso ou pela cor (união discriminada por `grupo`), ou `undefined`
- `grupo`: Grupo da categoria, ou `undefined`
- `uso`: Uso do veículo, ou `undefined`

### Métodos

- `isValid(config?)`: Verifica se a placa é válida
- `equals(other)`: Compara com outra placa
- `isMercosul()`: Verifica se está no formato Mercosul
- `isOldFormat()`: Verifica se está no formato antigo
- `toJSON()`: Retorna representação JSON
- `toString()`: Retorna placa formatada

## Validações

- Remove espaços e hífens automaticamente
- Converte para maiúsculas
- Valida formato de acordo com padrão brasileiro
- Rejeita placas muito curtas, muito longas ou com caracteres especiais

## Exemplos de Uso

```typescript
// Entrada flexível
const placa1 = new PlacaVeiculo('abc 1234')
const placa2 = new PlacaVeiculo('ABC-1234')
const placa3 = new PlacaVeiculo('ABC1234')
// Todas são equivalentes

// Verificação de formato
const placa = new PlacaVeiculo('ABC1D23')
if (placa.isMercosul()) {
  console.log('Placa no padrão Mercosul')
}

// Tratamento de erros
try {
  const placaInvalida = new PlacaVeiculo('INVALID')
  placaInvalida.isValid({ raiseException: true })
} catch (error) {
  console.error('Placa inválida!')
}

// Serialização
const placa = new PlacaVeiculo('ABC1234')
console.log(JSON.stringify(placa.toJSON()))
// {"type":"VEHICLE_PLATE","value":"ABC1234","formatted":"ABC-1234","format":"ANTIGA","isValid":true,"version":"1.0.0"}
```
