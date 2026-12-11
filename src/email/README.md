# Email

An e-mail address, trimmed and lowercased, with the domain in ASCII form.

```typescript
import { Email } from '@devix-tecnologia/value-objects'
```

`EnderecoDeEmail` is the Portuguese alias: the same class (`EnderecoDeEmail === Email`).

## Usage

```typescript
const email = new Email('  Metrodoro@Atenas.Jardim.Example ')
email.value // 'metrodoro@atenas.jardim.example'
email.local // 'metrodoro'
email.domain.value // 'atenas.jardim.example'

email.isFrom('jardim.example') // true
new Email('a@jardim.example.golpe.example').isFrom('jardim.example') // false

new Email('ana..maria@exemplo.com').isValid() // false
```

## How it validates

- The local part uses the RFC 5322 "dot-atom" form, up to 64 characters. The quoted form (`"ana maria"@x.com`)
  is valid by the RFC but almost no service accepts it, so it is rejected here.
- The domain is a `Domain`. The whole address has up to 254 characters.
- The address is lowercased. RFC 5321 lets the local part be case-sensitive, but providers do not use that in
  practice, and treating `Ana@X.com` and `ana@x.com` as different addresses leads to duplicate accounts.
