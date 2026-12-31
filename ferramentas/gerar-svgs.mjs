// Gera os SVGs do README (banner claro, escuro, adaptável e a onda divisória).
// Rodar: node ferramentas/gerar-svgs.mjs   (não precisa instalar nada)
// Para mudar cores ou texto, mexe aqui e roda de novo.

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const pasta = join(raiz, 'assets');
mkdirSync(pasta, { recursive: true });

const NOME = 'João Fernando';
const LINHA = 'desenvolvedor web · Barueri, SP';

const L = 1200; // largura
const A = 360;  // altura
const HORIZONTE = 214;

// paletas
const claro = {
  ceuTopo: '#d9eef2', ceuMeio: '#eef6f1', ceuBaixo: '#fbe3c4',
  astro: '#f0a24f', astroBrilho: '#f7c27e', reflexo: '#fff1d6',
  mar1: '#3a9fae', mar2: '#1f7f93', mar3: '#0f5a73', mar4: '#0b3d5c',
  espuma: '#ffffff', areia: '#ead3a4', areiaSombra: '#d9bd86',
  nome: '#072538', linha: '#0b4a5e',
};
const escuro = {
  ceuTopo: '#04121d', ceuMeio: '#082338', ceuBaixo: '#12405a',
  astro: '#f2ead6', astroBrilho: '#8fb8c4', reflexo: '#e7efe9',
  mar1: '#145a72', mar2: '#0e4760', mar3: '#0a364c', mar4: '#072538',
  espuma: '#9fe3dc', areia: '#a08f6d', areiaSombra: '#7f7056',
  nome: '#eef8f6', linha: '#9fd8d3',
};

// onda periódica com Q/T; período p, amplitude a, base y, cobrindo de 0 até "ate"
function onda(p, a, y, ate, fundo) {
  let d = `M0 ${y} Q${p / 4} ${y - a} ${p / 2} ${y}`;
  for (let x = p; x <= ate; x += p / 2) d += ` T${x} ${y}`;
  d += ` V${fundo} H0Z`;
  return d;
}
// só a linha da crista (para a espuma)
function crista(p, a, y, ate) {
  let d = `M0 ${y} Q${p / 4} ${y - a} ${p / 2} ${y}`;
  for (let x = p; x <= ate; x += p / 2) d += ` T${x} ${y}`;
  return d;
}

function cssCores(c) {
  return `
.ct{stop-color:${c.ceuTopo}}.cm{stop-color:${c.ceuMeio}}.cb{stop-color:${c.ceuBaixo}}
.ab{stop-color:${c.astroBrilho}}.ab0{stop-color:${c.astroBrilho};stop-opacity:0}
.astro{fill:${c.astro}}.ref{fill:${c.reflexo}}
.m1{fill:${c.mar1}}.m2{fill:${c.mar2}}.m3{fill:${c.mar3}}.m4{fill:${c.mar4}}
.esp{stroke:${c.espuma}}.areia{fill:${c.areia}}.areia2{fill:${c.areiaSombra}}
.nome{fill:${c.nome}}.linha{fill:${c.linha}}`;
}

function banner(estilo) {
  // estilo: 'claro' | 'escuro' | 'auto'
  const cores =
    estilo === 'escuro'
      ? cssCores(escuro)
      : estilo === 'claro'
        ? cssCores(claro)
        : cssCores(claro) + `\n@media (prefers-color-scheme: dark){${cssCores(escuro)}}`;

  const noite = estilo === 'escuro';
  const ax = 930; // posição do sol/lua
  const ay = noite ? 120 : HORIZONTE - 18;
  const ar = noite ? 26 : 46;

  // faixas de reflexo do astro na água
  const faixas = [
    [0, 4, 120], [1, 4, 92], [2, 3, 70], [3, 3, 54], [4, 3, 38], [5, 2, 26],
  ]
    .map(([i, h, w]) => {
      const y = HORIZONTE + 8 + i * 9;
      return `<rect class="ref f${i % 3}" x="${ax - w / 2}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/>`;
    })
    .join('');

  const estrelas = noite
    ? [[120, 40], [260, 78], [410, 30], [560, 64], [700, 26], [820, 70], [1060, 44], [1140, 92], [990, 30], [640, 104], [340, 118]]
        .map(([x, y], i) => `<circle class="ref est" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.6 : 1.1}"/>`)
        .join('')
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${A}" width="${L}" height="${A}" role="img" aria-labelledby="t d">
<title id="t">${NOME}</title>
<desc id="d">${LINHA}. Ilustração de mar com ondas, ${noite ? 'lua' : 'sol baixo'} no horizonte e faixa de areia.</desc>
<style>${cores}
.esp{fill:none;stroke-linecap:round}
.txt{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Ubuntu,"Helvetica Neue",Arial,sans-serif}
.w1{animation:vai 26s linear infinite}
.w2{animation:vai 19s linear infinite reverse}
.w4{animation:vai 30s linear infinite reverse}
.f0{animation:brilho 4s ease-in-out infinite}
.f1{animation:brilho 5s ease-in-out infinite 1s}
.f2{animation:brilho 6s ease-in-out infinite 2s}
.est{animation:brilho 7s ease-in-out infinite}
.beira{stroke-dasharray:60 90;animation:espuma 12s linear infinite}
@keyframes vai{to{transform:translateX(-600px)}}
@keyframes brilho{0%,100%{opacity:.85}50%{opacity:.35}}
@keyframes espuma{to{stroke-dashoffset:-300}}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
<defs>
<linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" class="ct"/><stop offset=".55" class="cm"/><stop offset="1" class="cb"/>
</linearGradient>
<radialGradient id="halo"><stop offset="0" class="ab"/><stop offset="1" class="ab0"/></radialGradient>
<clipPath id="ceuRecorte"><rect width="${L}" height="${HORIZONTE + 2}"/></clipPath>
</defs>
<rect width="${L}" height="${HORIZONTE + 2}" fill="url(#ceu)"/>
${estrelas}
<g clip-path="url(#ceuRecorte)">
<circle cx="${ax}" cy="${ay}" r="${+(ar * 2.6).toFixed(1)}" fill="url(#halo)" opacity=".55"/>
<circle class="astro" cx="${ax}" cy="${ay}" r="${ar}"/>
</g>
<rect class="m1" y="${HORIZONTE}" width="${L}" height="${A - HORIZONTE}"/>
${faixas}
<g class="w1"><path class="m2" d="${onda(600, 9, HORIZONTE + 44, 1800, A)}"/><path class="esp" stroke-width="1.5" opacity=".25" d="${crista(600, 9, HORIZONTE + 44, 1800)}"/></g>
<g class="w2"><path class="m3" d="${onda(400, 11, HORIZONTE + 72, 1800, A)}"/><path class="esp" stroke-width="2" opacity=".3" d="${crista(400, 11, HORIZONTE + 72, 1800)}"/></g>
<g class="w4"><path class="m4" d="${onda(300, 10, HORIZONTE + 100, 1800, A)}"/><path class="esp" stroke-width="2" opacity=".35" d="${crista(300, 10, HORIZONTE + 100, 1800)}"/></g>
<path class="areia2" d="M0 ${A - 26} C220 ${A - 44} 420 ${A - 30} 640 ${A - 38} S1040 ${A - 52} ${L} ${A - 36} V${A} H0Z"/>
<path class="areia" d="M0 ${A - 18} C240 ${A - 34} 460 ${A - 20} 680 ${A - 28} S1060 ${A - 42} ${L} ${A - 26} V${A} H0Z"/>
<path class="esp" stroke-width="4" opacity=".75" d="M0 ${A - 26} C220 ${A - 44} 420 ${A - 30} 640 ${A - 38} S1040 ${A - 52} ${L} ${A - 36}"/>
<path class="esp beira" stroke-width="2" opacity=".45" d="M0 ${A - 31} C220 ${A - 49} 420 ${A - 35} 640 ${A - 43} S1040 ${A - 57} ${L} ${A - 41}"/>
<text class="txt nome" x="64" y="124" font-size="72" font-weight="700" letter-spacing="-1">${NOME}</text>
<text class="txt linha" x="68" y="174" font-size="36" font-weight="500">${LINHA}</text>
</svg>
`;
}

// divisor entre seções: tons médios que aparecem no tema claro e no escuro
function divisor() {
  const y = 22;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 40" width="1200" height="40" role="img" aria-label="divisor em forma de onda">
<path d="${crista(240, 8, y, 1200)}" fill="none" stroke="#2a9fa6" stroke-width="3" stroke-linecap="round"/>
<path d="${crista(240, 6, y + 9, 1440)}" fill="none" stroke="#1d6f8c" stroke-width="2" stroke-linecap="round" opacity=".75" transform="translate(-60 0)"/>
<path d="${crista(240, 4, y - 10, 1440)}" fill="none" stroke="#d8b878" stroke-width="2" stroke-linecap="round" opacity=".85" transform="translate(-120 0)"/>
</svg>
`;
}

const saidas = {
  'banner-claro.svg': banner('claro'),
  'banner-escuro.svg': banner('escuro'),
  'banner.svg': banner('auto'),
  'onda.svg': divisor(),
};
for (const [nome, svg] of Object.entries(saidas)) {
  writeFileSync(join(pasta, nome), svg);
  console.log(nome, (Buffer.byteLength(svg) / 1024).toFixed(1) + ' KB');
}
