// Gera as imagens do README a partir do HTML em docs/:
//   node scripts/gerar-banner.ts            → docs/banner.png
//   node scripts/gerar-banner.ts timeline   → docs/timeline.png
// A página pode se desenhar por script: enquanto o <body> tiver o atributo
// data-pendente, a captura espera. A imagem é o primeiro elemento do <body>.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const imagens = {
  banner: { largura: 1280, altura: 420, escala: 1 },
  timeline: { largura: 1280, altura: 900, escala: 1.5 },
} as const;

type NomeDaImagem = keyof typeof imagens;

const nome = (process.argv[2] ?? 'banner') as NomeDaImagem;
const imagem = imagens[nome];
if (!imagem) {
  console.error(
    `imagem desconhecida: ${nome} (use ${Object.keys(imagens).join(' ou ')})`
  );
  process.exit(1);
}

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const origem = resolve(raiz, `docs/${nome}.html`);
const destino = resolve(raiz, `docs/${nome}.png`);

const navegador = await chromium.launch();
const pagina = await navegador.newPage({
  viewport: { width: imagem.largura, height: imagem.altura },
  deviceScaleFactor: imagem.escala,
});
await pagina.goto(`file://${origem}`, { waitUntil: 'networkidle' });
await pagina.evaluate(() => document.fonts.ready);
await pagina.waitForFunction(
  () => !document.body.hasAttribute('data-pendente')
);
await pagina
  .locator('body > :first-child')
  .screenshot({ path: destino, omitBackground: true });
await navegador.close();

console.log(`${nome}: ${destino}`);
