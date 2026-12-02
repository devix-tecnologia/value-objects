# 🧩 Task 004 — Agrupamento por país (/br) e cores da placa (Contran 969/2022)

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Subcaminho @devix-tecnologia/value-objects/br com CpfCnpj e PlacaVeiculo (raiz continua reexportando); categoria da placa PIV pelo uso ou pela cor dos caracteres, conforme a Resolução Contran nº 969/2022, Anexo I, Tabela III

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] Subcaminho `/br` (CpfCnpj, PlacaVeiculo e tipos), ESM e CJS com tipos; raiz reexporta tudo
- [x] `test:pacote` com `require` e `import` de `/br` e tipos de `/br` em TypeScript
- [x] `UsoDoVeiculo` (união de literais) derivado da Tabela III
- [x] Categoria da placa como união discriminada por `grupo`, com as cores fixas no tipo
- [x] Construtor com `{ uso }` ou `{ cor }` (nunca os dois); cor ambígua deixa o uso indefinido
- [x] `equals` só pelos caracteres; `toJSON` com a categoria quando houver
- [x] Testes de tipo (`expectTypeOf`, `@ts-expect-error`)

## Notes

Decisões de Sidarta (02/12/2026): agrupamento por caminho sem quebrar quem importa da raiz;
cores pela Resolução Contran nº 969/2022, Anexo I, item 1.1/1.1.1 e Tabela III (DOU
24/06/2022, Edição 118, Seção 1, p. 57), que revogou a 780/2019 a partir de 01/07/2022.

### Pendência

- Placa no padrão antigo (cinza, vermelha, branca, preta...): tinha outra tabela de cores,
  de outra resolução. Sem fonte confirmada, não implementar. A categoria vale para a PIV
  (Mercosul); na placa antiga só sai de quem informar o `uso` (com as cores da PIV).
  Sugestão do agente, a confirmar: com `{ cor }` na placa antiga (ou inválida), `categoria`
  fica `undefined`, sem erro.
- Padrões de cor dos caracteres (Pantone/sólido brilhante) da Tabela III: não entraram como
  dado, porque o texto do Anexo I não foi lido na fonte (o PDF do gov.br não abriu pela
  ferramenta). Acrescentar com a tabela à mão.

### Entrega

Branch `feat/agrupamento-e-cores-da-placa` (worktree `value-objects-2.7`): commits `feat:`
(/br; categoria) e `test:` (categoria com testes de tipo; pacote /br).
