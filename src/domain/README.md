# Domain

A domain name (`jardim.example`, `agencia.bancodobrasil.com.br`), in ASCII form and lowercase.

```typescript
import { Domain } from '@devix-tecnologia/value-objects'
```

`Dominio` is the Portuguese alias: the same class (`Dominio === Domain`).

## Usage

```typescript
const banco = new Domain(' BancoDoBrasil.com.br. ')
banco.value // 'bancodobrasil.com.br'
banco.labels // ['bancodobrasil', 'com', 'br']

new Domain('agencia.bancodobrasil.com.br').isSameOrSubdomainOf(banco) // true
new Domain('bancodobrasil.com.br.golpe.com').isSameOrSubdomainOf(banco) // false
new Domain('falsobancodobrasil.com.br').isSameOrSubdomainOf(banco) // false

// Invalid input does not throw: isValid() returns false
new Domain('localhost').isValid() // false
```

## How it validates

- Labels follow RFC 1035 and RFC 1123: letters, digits and hyphen, 1 to 63 characters, no hyphen at the ends.
- At least two labels, up to 253 characters. The last label is letters only, or an internationalized label in
  punycode (`xn--…`). IP addresses and `localhost` are not domains here.
- Internationalized names go to punycode through the WHATWG URL parser (IDNA), available in Node and browsers:
  `açaí.com.br` becomes `xn--aa-4iaz.com.br`.
- `isSameOrSubdomainOf` compares by exact label suffix, so a lookalike domain never passes.
