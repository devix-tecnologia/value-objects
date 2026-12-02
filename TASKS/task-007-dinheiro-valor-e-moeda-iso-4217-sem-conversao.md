# 🧩 Task 007 — Dinheiro: valor e moeda ISO 4217, sem conversão

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Dinheiro como objeto de valor universal: **valor e moeda juntos**, sem conversão entre moedas (decisão de Sidarta Veloso em 02/12/2026: "dinheiro como tendo a moeda e o valor dela [...] sem tentar fazer conversão").

## Scope
- `Dinheiro` (ou `Money`; decidir o nome no padrão do pacote) com `moeda` (código ISO 4217 tipado, por exemplo `'BRL' | 'USD' | 'EUR' | ...`) e o valor.
- Valor sem float: guardado em unidades menores inteiras (`bigint`) conforme as casas decimais de cada moeda na ISO 4217 (BRL 2, JPY 0, BHD 3...), com construção a partir de string decimal (`'1500.50'`) e de unidades menores.
- Fração de centavo, quando o caso pedir (por exemplo preço por unidade), como opção explícita de escala maior, nunca silenciosa.
- Operações só entre a mesma moeda (somar, subtrair, comparar, multiplicar por inteiro ou por razão com arredondamento explícito, dividir em partes sem perder centavo); moedas diferentes não compilam quando o tipo permitir, e lançam erro em execução.
- Formatação por `Intl.NumberFormat` com a localidade informada; sem conversão de câmbio.
- A lista de moedas e casas decimais pela ISO 4217 (a lista oficial mantida pela SIX), citada; e as moedas brasileiras históricas da linha do tempo como referência, sem entrar no tipo de moedas correntes.

## Tasks
- [ ] Tabela ISO 4217 (código, casas decimais) com a fonte
- [ ] `Dinheiro` com valor em unidades menores e moeda tipada
- [ ] Operações na mesma moeda, arredondamento explícito e divisão sem perda
- [ ] Testes, inclusive de tipo (moedas diferentes não somam)
- [ ] README em inglês

## Notes

- Criada em 02/12/2026, a pedido de Sidarta Veloso, como parte do roadmap ("CEP, chave Pix, dinheiro").
- Seguir o padrão do pacote: união discriminada e o máximo de tipagem, `isValid()`, `formatted`, `toJSON()`, `toString()`, `equals()`, testes de tipo (`expectTypeOf`), a fonte oficial de cada regra citada no código e nos testes, README em inglês.
- Bug primeiro: teste vermelho (`it.fails`) antes da correção. Commits `feat:`/`test:`.
