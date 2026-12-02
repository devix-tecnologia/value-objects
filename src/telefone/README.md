# Phone

Phone number with country code and area code. International, with the Brazilian numbering
plan applied when the country code is 55.

```typescript
import { Phone } from '@devix-tecnologia/value-objects'
```

`Telefone` is the former name and stays as an alias: the same class (`Telefone === Phone`), so
`import { Telefone }` and `new Telefone(…)` keep working.

## Usage

```typescript
// From a string: every non-digit character is ignored
new Phone('27 97643-0476')
new Phone('(27) 97643-0476')
new Phone('5527 97643-0476')
new Phone('+55 27 97643-0476')
new Phone('5527976430476')

// From an object, field by field (any country)
new Phone({
  countryCode: '+1',
  areaCode: '415',
  phoneNum: '555-0123',
})
```

A string with 10 or 11 digits is read as a Brazilian number (country code 55); with 12 or 13
digits, the first two are the country code. A leading `0` (trunk prefix, as in `027`) is
dropped. Any other length throws in the constructor: build those from an object.

## Properties and methods

```typescript
const tel = new Phone('27 97643-0476')

tel.isValid() // true
tel.isValid({ raiseException: true }) // throws if invalid
tel.formatted // '+55 27 97643-0476'
tel.value // '5527976430476'
tel.country // 'BR'
tel.estate // 'ES' (Brazilian state of the area code; null outside Brazil)

tel.equals('5527976430476') // true
```

`onlyNumbers` is deprecated: use `value`.

## Validation rules

- Country code from the list of country calling codes.
- In Brazil (55):
  - area code (DDD) from Anatel's list;
  - subscriber number with 8 digits (landline) or 9 digits (mobile). A 9-digit mobile number
    always starts with 9 (Anatel Resolution 553/2010; numbering regulation, Resolution
    749/2022).
- Outside Brazil only the country code is checked.

The history of these rules is in [docs/TIMELINE.md](../../docs/TIMELINE.md).
