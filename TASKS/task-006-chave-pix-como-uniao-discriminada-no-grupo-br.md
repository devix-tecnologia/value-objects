# 🧩 Task 006 — Chave Pix como união discriminada no grupo /br

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
A chave Pix como união discriminada no grupo `/br`, reaproveitando os objetos de valor que já existem: CPF ou CNPJ (`CpfCnpj`), telefone (`Telefone`, formato E.164 `+55...`), e-mail e a chave aleatória (EVP, UUID).

## Scope
- `ChavePix` em `src/br/chave_pix/`, com `tipo: 'cpf' | 'cnpj' | 'telefone' | 'email' | 'aleatoria'` como discriminante e o objeto de valor de cada tipo no payload (`{ tipo: 'cpf'; valor: CpfCnpj } | ...`).
- Construtor que detecta o tipo pela forma (com regra explícita para os casos ambíguos, como 11 dígitos: CPF ou telefone sem DDI) e um construtor com o tipo informado; o tipo informado prevalece.
- As regras e formatos pelo Regulamento do Pix do Banco Central (Resolução BCB nº 1/2020 e o manual do DICT), com a fonte citada.
- E-mail: até existir o objeto de valor de e-mail, validar só o necessário para a chave (tamanho máximo do DICT) e registrar a pendência.

## Tasks
- [ ] Levantar no Banco Central os formatos de cada tipo de chave (manual do DICT)
- [ ] União discriminada e detecção do tipo, com testes de tipo
- [ ] Casos ambíguos documentados
- [ ] README em inglês

## Notes

- Criada em 02/12/2026, a pedido de Sidarta Veloso, como parte do roadmap ("CEP, chave Pix, dinheiro").
- Seguir o padrão do pacote: união discriminada e o máximo de tipagem, `isValid()`, `formatted`, `toJSON()`, `toString()`, `equals()`, testes de tipo (`expectTypeOf`), a fonte oficial de cada regra citada no código e nos testes, README em inglês.
- Bug primeiro: teste vermelho (`it.fails`) antes da correção. Commits `feat:`/`test:`.
