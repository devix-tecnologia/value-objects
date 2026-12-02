![value-objects](docs/banner.png)

[![npm](https://img.shields.io/npm/v/@devix-tecnologia/value-objects)](https://www.npmjs.com/package/@devix-tecnologia/value-objects)
[![downloads](https://img.shields.io/npm/dm/@devix-tecnologia/value-objects)](https://www.npmjs.com/package/@devix-tecnologia/value-objects)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
[![CI](https://github.com/devix-tecnologia/value-objects/actions/workflows/package_deploy.yml/badge.svg)](https://github.com/devix-tecnologia/value-objects/actions/workflows/package_deploy.yml)

# @devix-tecnologia/value-objects

Robust library for manipulation and validation of value objects in JavaScript/TypeScript. Provides utility classes for common data such as phone numbers, documents, and base64 images, ensuring consistent validation and formatting.

Brazilian value objects, validated and formatted: CPF and CNPJ (including the alphanumeric CNPJ that the Receita Federal adopts in 2026), phone numbers, vehicle plates (old and Mercosul) and base64 images. No runtime dependencies; ESM and CommonJS, with types.

## Quick start

```bash
pnpm add @devix-tecnologia/value-objects   # or: npm i @devix-tecnologia/value-objects
```

```typescript
import { CpfCnpj, Telefone, PlacaVeiculo, ImagemBase64 } from '@devix-tecnologia/value-objects'

new CpfCnpj('52998224725').formatted         // '529.982.247-25'
new CpfCnpj('12ABC34501DE35').isValid()      // true (alphanumeric CNPJ)
new Telefone('27 97645-5555').formatted      // '+55 27 97645-5555'
new PlacaVeiculo('abc1d23').formatted        // 'ABC-1D23' (format: 'MERCOSUL')
new ImagemBase64(dataUri).format             // 'PNG', 'JPEG', 'WEBP'…
```

## Table of Contents
- [Quick start](#quick-start)
- [Installation](#installation)
- [Requirements](#requirements)
- [Import](#import)
- [Available Value Objects](#available-value-objects)
- [Usage Examples](#usage-examples)
- [To Do](#to-do)
- [Contributing](#contributing)
- [License](#license)

## Installation

```bash
npm i @devix-tecnologia/value-objects
```

## Requirements
- Node.js >= 22 (Node.js 22 or higher recommended)
- TypeScript >= 4.5 (optional, for typing)

## Import

```typescript
import { ClassName } from '@devix-tecnologia/value-objects'
```

## Available Value Objects

- [Phone](./src/telefone/README.md): Manipulates and validates phone numbers, supporting Brazilian DDD and country codes.
- [CPF/CNPJ](./src/cpf_cnpj/README.md): Validates and formats CPF and CNPJ documents, including alphanumeric CNPJ (Receita Federal 2026).
- [Base64Image](./src/imagem_base64/README.md): Manages and validates base64-encoded images, with automatic format detection.
- [Vehicle Plate](./src/placa_veiculo/README.md): Validates and formats Brazilian vehicle plates, supporting both old (ABC1234) and Mercosul (ABC1D23) formats.

## Usage Examples

```typescript
import { Telefone, CpfCnpj, ImagemBase64, PlacaVeiculo } from '@devix-tecnologia/value-objects'

// Telefone
const tel = new Telefone('+55 11 91234-5678')
tel.isValid() // true
tel.formatted // '+55 11 91234-5678'

// CPF/CNPJ (inclusive o CNPJ alfanumérico da Receita Federal, 2026)
const cpf = new CpfCnpj('529.982.247-25')
cpf.isValid() // true
cpf.formatted // '529.982.247-25'

const cnpj = new CpfCnpj('12ABC34501DE35')
cnpj.isValid() // true
cnpj.formatted // '12.ABC.345/01DE-35'

// ImagemBase64 (detecta o formato pelos bytes do arquivo)
const img = new ImagemBase64(base64String)
img.isValid() // true
img.format // 'PNG', 'JPEG', 'WEBP'…

// PlacaVeiculo
const placa = new PlacaVeiculo('ABC1234')
placa.isValid() // true
placa.formatted // 'ABC-1234'
placa.format // 'ANTIGA' (ou 'MERCOSUL')
```

## To Do
- Address
- Email
- Name (Individual)
- Money
- ZIP Code

## Contributing
Contributions are welcome! To contribute:
1. Fork this repository
2. Create a branch with your feature/fix
3. Submit a Pull Request

See the CONTRIBUTING.md file for more details.

## License
This project is licensed under the MIT License. See the LICENSE file for more information.

---

> **Note:** The `Base64Image` component has been included in the list of value objects, with a link to specific documentation and a description aligned with the standard of the other components.