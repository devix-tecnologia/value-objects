// Raiz: o que não depende de país. `Telefone` é internacional, com as regras
// brasileiras quando o código do país é 55.
export { Telefone } from './telefone/index.js'
export { ImagemBase64 } from './imagem_base64/index.js'
export * from './measure/index.js'

// Regras brasileiras, também em `@devix-tecnologia/value-objects/br`.
// Reexportadas aqui para não quebrar quem importa da raiz.
export * from './br/index.js'
