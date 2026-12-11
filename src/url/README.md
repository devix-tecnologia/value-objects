# Url

A URL parsed by the WHATWG URL parser (the one browsers use), whose host is a domain.

```typescript
import { Url } from '@devix-tecnologia/value-objects'
```

## Usage

```typescript
const site = new Url('https://mileto.example/leiloes')

new Url('https://lotes.mileto.example/leiloes/123').isWithin(site) // true
new Url('https://mileto.example/leiloes-falsos/1').isWithin(site) // false: the path is compared by segment
new Url('https://mileto.example.golpe.example/leiloes').isWithin(site) // false
new Url('https://mileto.example/qualquer').isWithin('mileto.example') // true: domain only

new Url('ftp://mileto.example', { protocols: ['ftp'] }).isValid() // true
```

## How it validates

- Only `https` and `http` by default; pass `protocols` to accept others.
- The host must be a `Domain`: IP addresses and `localhost` are rejected.
- A user or password in the URL is rejected (`https://banco.example@golpe.example` misleads whoever reads it).
- `isWithin(base, path?)` checks the domain (or a subdomain) and, when a path is given or the base is a `Url`, that
  the path is the same or inside it, segment by segment.
