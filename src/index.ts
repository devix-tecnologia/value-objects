// Raiz: o que não depende de país, com os nomes em inglês. `Phone` é
// internacional, com as regras brasileiras quando o código do país é 55.
// `Telefone` e `ImagemBase64` continuam como aliases (o mesmo construtor).
export { Phone, Telefone, type PhoneInput } from './telefone/index.js'
export { Base64Image, ImagemBase64 } from './imagem_base64/index.js'
export * from './measure/index.js'
export { Domain, Dominio } from './domain/index.js'
export { Email, EnderecoDeEmail } from './email/index.js'
export { Url, type UrlOptions } from './url/index.js'

// Regras brasileiras, também em `@devix-tecnologia/value-objects/br`.
// Reexportadas aqui para não quebrar quem importa da raiz.
export * from './br/index.js'
