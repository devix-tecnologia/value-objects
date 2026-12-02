# 🧩 Task 005 — CEP (código de endereçamento postal) no grupo /br

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
O CEP (Código de Endereçamento Postal) dos Correios como objeto de valor do grupo `/br`: aceitar com ou sem hífen e pontos, guardar os 8 dígitos e formatar `00000-000`.

## Scope
- `Cep` em `src/br/cep/`, exportado em `/br` e na raiz.
- Validação de formato (8 dígitos). Faixas por UF e CEPs especiais (Caixa Postal, grandes usuários, promocionais) só com a fonte oficial dos Correios; sem fonte, não validar a faixa e registrar.
- A UF derivada da faixa, como atributo tipado (`'SP' | 'RJ' | ...`), só se a tabela de faixas for confirmada na fonte.
- Não consulta endereço (sem rede): é objeto de valor, não serviço.

## Tasks
- [ ] Levantar a fonte oficial (Correios) do formato e das faixas por UF
- [ ] `Cep` com formato e testes
- [ ] UF pela faixa, se houver fonte
- [ ] README em inglês e marco na linha do tempo (CEP de 5 para 8 dígitos) se a fonte primária for achada

## Notes

- Criada em 02/12/2026, a pedido de Sidarta Veloso, como parte do roadmap ("CEP, chave Pix, dinheiro").
- Seguir o padrão do pacote: união discriminada e o máximo de tipagem, `isValid()`, `formatted`, `toJSON()`, `toString()`, `equals()`, testes de tipo (`expectTypeOf`), a fonte oficial de cada regra citada no código e nos testes, README em inglês.
- Bug primeiro: teste vermelho (`it.fails`) antes da correção. Commits `feat:`/`test:`.
