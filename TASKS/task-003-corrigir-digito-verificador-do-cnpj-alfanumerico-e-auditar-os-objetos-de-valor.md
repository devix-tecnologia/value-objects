# Task 003 — Corrigir dígito verificador do CNPJ alfanumérico e auditar os objetos de valor

Status: pending
Type: fix
Assignee: sidartaveloso
Data: 2026-12-02

## Description

O DV do CNPJ alfanumérico usa A=10 (`charCodeAt(0) - 55`); a Receita Federal e o Serpro
definem o valor de cada caractere como o código ASCII menos 48 (A=17), o que mantém os
algarismos com o próprio valor. O exemplo oficial `12.ABC.345/01DE-35` é recusado pela 2.6.0,
e o teste do pacote confirma um valor errado (`12.ABC.345/6780-41`; o certo é `-52`).

Antes de publicar a correção, auditar as regras dos demais objetos de valor contra a fonte
oficial ou a especificação reconhecida.

Fontes:
- Receita Federal, Perguntas e respostas — CNPJ alfanumérico (pergunta 14):
  https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf
- Serpro, Cálculo dos dígitos verificadores de CNPJ alfanumérico:
  https://serpro.gov.br/menu/noticias/videos/calculodvcnpjalfanaumerico.pdf

## Tasks

- [ ] Teste vermelho com o exemplo oficial da Receita (`12.ABC.345/01DE-35`)
- [ ] Corrigir o valor dos caracteres no cálculo do DV (ASCII − 48)
- [ ] Auditar CPF e CNPJ numéricos
- [ ] Auditar telefone (plano de numeração da Anatel)
- [ ] Auditar placa de veículo (padrão antigo e Mercosul, conversão)
- [ ] Auditar imagem base64 (formatos e assinaturas)
- [ ] Publicar sem commit de volta na main (tirar `@semantic-release/git`), porque a regra da
      main recusa o push do GitHub Actions

## Notes

Defeito real vira teste vermelho e correção, num commit `fix:` por objeto. Dúvida que não é
defeito fica listada aqui, sem mudança de código.
