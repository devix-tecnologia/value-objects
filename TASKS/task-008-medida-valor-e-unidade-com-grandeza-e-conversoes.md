# 🧩 Task 008 — Medida: valor e unidade, com grandeza e conversões tipadas

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Pedido de Sidarta Veloso em 02/12/2026: um objeto de valor para medidas, com a unidade e o valor ("10 litros", "10 metros"), a taxonomia certa e as conversões possíveis, no padrão typestate da devix-stack.

Taxonomia (pelo SI, adotado no Brasil pelo Quadro Geral de Unidades de Medida do Inmetro):
- **Grandeza:** o que se mede (comprimento, área, volume, massa, tempo).
- **Unidade:** a régua de uma grandeza (metro, quilômetro; litro, mililitro, metro cúbico).
- **Medida:** o objeto de valor, valor + unidade.

## Scope
- `Medida<G, U>` com a grandeza e a unidade no tipo; as unidades de cada grandeza como uniões de literais.
- `converter(medida, unidade)` aceita só unidades da mesma grandeza e devolve a unidade nova no tipo; `somar`, `subtrair` e `comparar` só na mesma grandeza (convertendo para a unidade da primeira).
- Fatores exatos, sem float (valor decimal e arredondamento explícito); a fonte de cada fator citada (Inmetro/SI/BIPM e, para unidades fora do SI, a definição exata, como a polegada = 0,0254 m).
- Primeira etapa: comprimento, área, volume, massa e tempo. Temperatura (escalas com deslocamento; temperatura vs diferença de temperatura) e grandezas derivadas (velocidade, área = comprimento × comprimento) ficam como etapa seguinte, registradas.
- O dinheiro não é medida: a conversão de unidades é por fator fixo, a de moedas depende de cotação externa (por isso o Dinheiro, task-007, não converte). Documentar a diferença.

## Tasks
- [x] Levantar as unidades e os fatores com a fonte (Inmetro/SI)
- [x] `Medida` com grandeza e unidade no tipo; testes de tipo (conversão entre grandezas não compila)
- [x] Conversão exata e operações na mesma grandeza
- [x] README em inglês com exemplos, no padrão dos outros objetos, e o README principal
- [x] Temperatura e grandezas derivadas registradas como etapa seguinte
- [x] `test:pacote` (require, import e tipos) e banner com a Measure

## Notes

- Criada em 02/12/2026, a pedido de Sidarta Veloso.
- Seguir o padrão do pacote: o máximo de tipagem, união discriminada onde couber, `isValid()`, `formatted`, `toJSON()`, `toString()`, `equals()`, testes de tipo, a fonte de cada regra no código e nos testes. Commits `feat:`/`test:`/`docs:`.

### Entrega (02/12/2026)

Por decisão de Sidarta (02/12/2026, nomes em inglês nas classes universais), a Medida saiu como
`Measure`, em `src/measure/`, na 2.7.0 (branch `feat/agrupamento-e-cores-da-placa`, worktree
`value-objects-2.7`):

- `Measure<D, U>`, com `dimension` (`'length' | 'area' | 'volume' | 'mass' | 'time'`) e `unit`
  no tipo; fábrica `measure(10, 'liter')` e `Measure.of`; `convert`, `add`, `subtract`,
  `compare`, `equals`, `round`, `format`, `toJSON`/`fromJSON`. Entre grandezas não compila
  (`measure.test-d.ts`) e lança `TypeError` em execução.
- Aritmética racional com `bigint`, sem float. Na dízima (1 m em polegadas) o valor fica como a
  fração exata (`'5000/127'`) até o `round(casas)`; os modos de arredondamento têm os nomes do
  `Intl.NumberFormat` (`halfExpand`, padrão; `halfEven`, ABNT NBR 5891; `trunc`; `expand`).
- Unidades e fontes: SI (BIPM, 9ª ed., Tabelas 7 e 8), QGUM (Portaria Inmetro nº 615/2023),
  NIST Handbook 44 (2026), Apêndice C (polegada, pé, milha, acre, galão americano = 231 in³,
  barril = 42 gal, libra, onça) e NIST SP 811, B.8 (jarda, pé quadrado, galão imperial).
- Etapa seguinte, no README da Measure e no roadmap: temperatura (escalas com deslocamento;
  temperatura vs. diferença de temperatura) e grandezas derivadas (velocidade; área = comprimento
  × comprimento). O dinheiro não é medida (conversão por cotação externa), explicado no README.
