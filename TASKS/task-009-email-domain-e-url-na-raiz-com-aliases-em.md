# 🧩 Task 009 — Email, Domain e Url na raiz, com aliases em português

- Status: in-progress
- Type: feat
- Assignee: sidartaveloso

## Description
Objetos de valor universais para endereço de e-mail (RFC 5321/5322 na forma usada na prática, domínio em minúsculas, IDN pelo punycode), nome de domínio (rótulos da RFC 1035/1123, com a conferência por sufixo de rótulo: isSameOrSubdomainOf) e URL (WHATWG URL, só http e https por padrão, com host, caminho e a pertinência a um domínio). Aliases EnderecoDeEmail, Dominio e Url. Pedido pelo imprensa-leiloes (contratos sem primitivo solto) e necessário à chave Pix da task-006.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] `Domain` (alias `Dominio`) em `src/domain/`: rótulos da RFC 1035/1123, forma ASCII (IDNA pelo parser de URL do WHATWG), `labels` e `isSameOrSubdomainOf` por sufixo de rótulo exato
- [x] `Email` (alias `EnderecoDeEmail`) em `src/email/`: parte local "dot-atom", domínio pelo `Domain`, em minúsculas, `local`, `domain` e `isFrom`
- [x] `Url` em `src/url/`: WHATWG, `https` e `http` por padrão, host que é domínio, sem usuário e senha, `protocol`, `domain`, `path` e `isWithin(base, path?)` por segmento
- [x] Testes (vitest), o teste do pacote instalado com os nomes novos, README da raiz e um README por objeto

## Notes
- Os casos de golpe entram nos testes: `bancodobrasil.com.br.golpe.com`, `falsobancodobrasil.com.br`, `https://banco.example@golpe.example`, `/leiloes-falsos`.
- O e-mail fica todo em minúsculas: a RFC 5321 permite distinguir a caixa da parte local, mas os provedores não usam isso, e distinguir abre a porta para contas duplicadas.
- A forma da parte local entre aspas é recusada: válida pela RFC, quase nenhum serviço a aceita.
- O aviso do Prettier em `src/measure/measure.test-d.ts` já existia e ficou fora desta task.
