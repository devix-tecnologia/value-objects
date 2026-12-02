# CpfCnpj

Valida e formata CPF e CNPJ, incluindo CNPJ alfanumérico (novo padrão Receita Federal 2026).

## Exemplos uso:

```ts
documento = new CpfCnpj(<number>ou<string>)

documento.isValid() // boolean

documento.value // 63172446263 ou 12ABC34501DE35

documento.formatted // 631.724.462-63 ou 12.ABC.345/01DE-35

documento.docType //'CPF' ou 'CNPJ' ou 'INVALID'

// Comparando objetos - independente de pontuação.
// Parametro pode ser objeto do tipo CpfCnpjHelper ou string.
documento.equals('631.724.462-63') // boolean
```

## Funções estáticas:

Retornam instancia do tipo `CpfCnpj`

- Gera CPF válido: `CpfCnpjHelper.newCpf()`

- Gera CNPJ válido: `CpfCnpjHelper.newCnpj()`
