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

- [x] Teste vermelho com o exemplo oficial da Receita (`12.ABC.345/01DE-35`)
- [x] Corrigir o valor dos caracteres no cálculo do DV (ASCII − 48)
- [x] Auditar CPF e CNPJ numéricos
- [x] Auditar telefone (plano de numeração da Anatel)
- [x] Auditar placa de veículo (padrão antigo e Mercosul, conversão)
- [x] Auditar imagem base64 (formatos e assinaturas)
- [x] Publicar sem commit de volta na main (tirar `@semantic-release/git`), porque a regra da
      main recusa o push do GitHub Actions

## Notes

Defeito real vira teste vermelho e correção, num commit `fix:` por objeto. Dúvida que não é
defeito fica listada aqui, sem mudança de código.

### Defeitos corrigidos

- **CNPJ alfanumérico**: valor do caractere = ASCII − 48 (Receita, pergunta 14; Serpro).
- **Telefone**: número brasileiro de 9 dígitos que não começa por 9 era aceito; via objeto,
  qualquer tamanho de número passava (Resolução Anatel 553/2010; Resolução 749/2022).
- **Imagem base64**: prefixos base64 de WebP, TIFF, ICO, SVG, HEIC, AVIF e PSD nunca casavam
  com arquivos reais (prefixo com "=" ou marca errada); GIF87a não era reconhecido; data URI
  usava o subtipo como formato (SVG+XML, VND.MICROSOFT.ICON, qualquer um) e aceitava dados sem
  `;base64`; a data URI montada usava `image/svg`, `image/ico`, `image/psd`. Agora a detecção
  lê a assinatura em bytes (WHATWG MIME Sniffing e as especificações de cada formato).

### Dúvidas (sem mudança)

- CPF: `123.456.789-09` está na lista de bloqueio, mas tem DV válido pelo algoritmo da
  Receita; a lista da Receita só exclui os repetidos. É convenção comum, não regra oficial.
- CPF/CNPJ: `newCpf`/`newCnpj` sorteiam com `Math.random() * 9` (nunca o algarismo 9).
- CPF/CNPJ: desde o CNPJ alfanumérico, letras na entrada não são descartadas; `'CPF 295.379.955-93'`
  vira 14 caracteres e é recusado (na 2.5 era aceito).
- CNPJ: a Receita fala em letras maiúsculas; o objeto aceita minúsculas e converte.
- Telefone: fixo com o primeiro dígito fora de 2 a 5 (e celular antigo de 8 dígitos, de 6 a 9,
  extinto desde 2016) ainda é aceito; a fonte primária da faixa do fixo não foi confirmada.
- Telefone: discagem com código de operadora (0 + CSP + DDD) não é reconhecida.
- Placa: a placa Mercosul não tem hífen (Contran, Resolução 780/2019), mas `formatted` devolve
  `ABC-1D23`. Não há conversão entre antiga e Mercosul, e `equals('ABC1234', 'ABC1C34')` é falso.
- Imagem base64: a data URI não confere se o conteúdo tem a assinatura do tipo declarado
  (`data:image/png;base64,AAAA` é válida). BMP aceita só `BM` (WHATWG); variantes OS/2 não.
  SVG é reconhecido se o texto começa com `<` e tem `<svg` no primeiro 1 KB.
- Release: não há as tags `v2.5.1` e `v2.6.0` no GitHub (a última é `v2.5.0`), embora as duas
  versões estejam no npm. Sem elas, o semantic-release calcula 2.6.0 de novo e o publish falha.
