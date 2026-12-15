// Brocolator — arena de sobrevivência por ondas.
// Um brócolis enfrenta pragas da horta; as armas atiram sozinhas,
// as pragas largam sementes (XP + dinheiro) e entre as ondas há a loja.
'use strict';

const MUNDO = { w: 1600, h: 1100 };
// ---------- roteiro das ondas ----------
// dur: segundos · ritmo: segundos entre grupos (no começo da onda é 30% mais lento, no fim 25% mais rápido)
// grupo: quantas pragas nascem juntas · mix: chance de cada praga · vida/dano: multiplicadores
// max: limite de pragas vivas · novo: praga que estreia · especial: 'horda' | 'elite:<praga>' | 'rainha'
const ONDAS = [
  { dur: 20, ritmo: 1.6,  grupo: [1, 2], mix: { pulgao: 1 },                                         vida: 1.0,  max: 25 },
  { dur: 25, ritmo: 1.7,  grupo: [1, 2], mix: { pulgao: 3, lagarta: 1 },                             vida: 1.0,  max: 30, novo: 'lagarta' },
  { dur: 30, ritmo: 1.6,  grupo: [1, 2], mix: { pulgao: 3, lagarta: 2 },                             vida: 1.1,  max: 35 },
  { dur: 35, ritmo: 1.5, grupo: [1, 3], mix: { pulgao: 3, lagarta: 2, lesma: 1 },                   vida: 1.25,  max: 40, novo: 'lesma' },
  { dur: 40, ritmo: 1.3,  grupo: [2, 3], mix: { pulgao: 3, lagarta: 2, lesma: 1 },                   vida: 1.4,  max: 45, especial: 'horda' },
  { dur: 45, ritmo: 1.3,  grupo: [2, 3], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1 },       vida: 1.6, max: 50, novo: 'besouro' },
  { dur: 50, ritmo: 1.25, grupo: [2, 4], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1 },       vida: 1.85,  max: 55 },
  { dur: 50, ritmo: 1.25, grupo: [2, 4], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1, vespa: 1 }, vida: 2.1, max: 60, novo: 'vespa', especial: 'elite:lesmona' },
  { dur: 55, ritmo: 1.1,  grupo: [2, 4], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1, vespa: 1 }, vida: 2.8, max: 65 },
  { dur: 55, ritmo: 1.05,  grupo: [3, 4], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1, vespa: 1 }, vida: 3.3, max: 70, especial: 'horda' },
  { dur: 60, ritmo: 1.0, grupo: [3, 5], mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 1, vespa: 2 }, vida: 3.9,  max: 75 },
  { dur: 60, ritmo: 1.0, grupo: [3, 5], mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 1, vespa: 2 }, vida: 4.5, max: 80, especial: 'elite:besourao' },
  { dur: 60, ritmo: 0.95,  grupo: [3, 6], mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 2, vespa: 2 }, vida: 5.2,  max: 85 },
  { dur: 60, ritmo: 0.9,  grupo: [3, 6], mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 2, vespa: 2 }, vida: 6.0,  max: 90, especial: 'horda' },
  { dur: 90, ritmo: 1.4,  grupo: [2, 4], mix: { pulgao: 3, lagarta: 2, lesma: 1, besouro: 1, vespa: 1 }, vida: 5.0,  max: 70, especial: 'rainha' },
];
const ONDA_FINAL = ONDAS.length;
const MAX_ARMAS = 6;

const $ = (id) => document.getElementById(id);
const canvas = $('jogo');
const ctx = canvas.getContext('2d');

// ---------- utilidades ----------
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const escolher = (lista) => lista[Math.floor(Math.random() * lista.length)];
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- atributos ----------
const NOMES_ATRIB = {
  vidaMax: 'Vida máx.', regen: 'Regeneração', dano: 'Dano %', velAtaque: 'Vel. ataque %',
  velocidade: 'Velocidade %', alcance: 'Alcance', armadura: 'Armadura', critico: 'Crítico %',
  coleta: 'Coleta', sorte: 'Sorte', rouboVida: 'Roubo de vida %',
};

function atributosIniciais() {
  return { vidaMax: 12, regen: 0, dano: 0, velAtaque: 0, velocidade: 0, alcance: 0,
    armadura: 0, critico: 5, coleta: 0, sorte: 0, rouboVida: 0 };
}

// ---------- armas ----------
// tipo: 'tiro' (projétil), 'leque' (vários projéteis), 'aura' (dano em volta), 'bomba' (explode)
const ARMAS = {
  ervilha:  { nome: 'Atirador de Ervilha', icone: '🫛', tipo: 'tiro',  dano: 5,  cd: 0.75, alcance: 330, vel: 620, cor: '#8fd14f', raio: 5, preco: 15,
    classes: ['grao'], desc: 'Dispara ervilhas no inimigo mais próximo.' },
  cenoura:  { nome: 'Lança de Cenoura',    icone: '🥕', tipo: 'tiro',  dano: 9,  cd: 0.95, alcance: 160, vel: 900, cor: '#ff8c2a', raio: 6, preco: 18, perfura: 1,
    classes: ['raiz', 'perfurante'], desc: 'Estocada curta e forte. Perfura 1 inimigo.' },
  pimenta:  { nome: 'Pimenta Ardida',      icone: '🌶️', tipo: 'tiro',  dano: 6,  cd: 1.15, alcance: 300, vel: 520, cor: '#e8322a', raio: 7, preco: 22, perfura: 3,
    classes: ['tempero', 'perfurante'], desc: 'Atravessa até 3 inimigos.' },
  milho:    { nome: 'Pipoqueira',          icone: '🌽', tipo: 'leque', dano: 3,  cd: 1.2,  alcance: 260, vel: 560, cor: '#ffe066', raio: 4, preco: 20, qtd: 4, abertura: 0.6,
    classes: ['grao', 'estouro'], desc: 'Leque de 4 pipocas. Ótima de perto.' },
  alho:     { nome: 'Bafo de Alho',        icone: '🧄', tipo: 'aura',  dano: 3,  cd: 0.5,  alcance: 85,  cor: 'rgba(240,240,210,.18)', preco: 20,
    classes: ['raiz', 'tempero'], desc: 'Fere tudo que chegar perto.' },
  abobora:  { nome: 'Abóbora Explosiva',   icone: '🎃', tipo: 'bomba', dano: 12, cd: 1.9,  alcance: 340, vel: 380, cor: '#ff9d1c', raio: 9, preco: 28, explosao: 70,
    classes: ['estouro'], desc: 'Explode e fere em área.' },
};

// ---------- classes das armas (conjuntos) ----------
// Uma arma pode ter mais de uma classe e conta para todas. Com 2 ou mais armas da mesma classe
// o conjunto dá um bônus; `bonus` tem o valor para 2, 3, 4, 5 e 6 armas.
const CLASSES_ARMA = {
  grao:       { nome: 'Grão',       cor: '#a7f070', atrib: 'velAtaque', bonus: [6, 12, 18, 24, 30] },
  raiz:       { nome: 'Raiz',       cor: '#ef7d57', atrib: 'armadura',  bonus: [1, 2, 3, 4, 5] },
  tempero:    { nome: 'Tempero',    cor: '#e43b44', atrib: 'dano',      bonus: [5, 10, 15, 20, 25] },
  perfurante: { nome: 'Perfurante', cor: '#73eff7', atrib: 'alcance',   bonus: [20, 40, 60, 80, 100] },
  estouro:    { nome: 'Estouro',    cor: '#ffcd75', atrib: 'critico',   bonus: [4, 8, 12, 16, 20] },
};
const MIN_CONJUNTO = 2;

function contarClassesArma(armas = jogo.armas) {
  const cont = {};
  for (const a of armas) for (const c of ARMAS[a.id].classes) cont[c] = (cont[c] || 0) + 1;
  return cont;
}
function bonusConjunto(classe, qtd) {
  if (qtd < MIN_CONJUNTO) return 0;
  const b = CLASSES_ARMA[classe].bonus;
  return b[Math.min(qtd - MIN_CONJUNTO, b.length - 1)];
}
// tira o bônus antigo dos atributos e põe o novo; chame sempre que as armas mudarem
function recalcularConjuntos() {
  for (const [k, v] of Object.entries(jogo.conjuntos)) jogo.atrib[k] -= v;
  jogo.conjuntos = {};
  for (const [classe, qtd] of Object.entries(contarClassesArma())) {
    const b = bonusConjunto(classe, qtd);
    if (b) jogo.conjuntos[CLASSES_ARMA[classe].atrib] = (jogo.conjuntos[CLASSES_ARMA[classe].atrib] || 0) + b;
  }
  for (const [k, v] of Object.entries(jogo.conjuntos)) jogo.atrib[k] += v;
}

// ---------- classes do Brocolator ----------
// O jogador combina quantas quiser na tela inicial: os efeitos somam, a arma inicial é a da
// primeira classe escolhida e cada classe além da primeira encarece a feira.
const CLASSES = {
  jardineiro: { nome: 'Jardineiro', icone: '🌱', arma: 'ervilha', efeito: { vidaMax: 4, regen: 2, dano: -10 } },
  ceifador:   { nome: 'Ceifador',   icone: '🌾', arma: 'cenoura', efeito: { dano: 20, critico: 5, vidaMax: -4 } },
  semeador:   { nome: 'Semeador',   icone: '🌻', arma: 'milho',   efeito: { velAtaque: 20, alcance: -40 } },
  guardiao:   { nome: 'Guardião',   icone: '🛡️', arma: 'alho',    efeito: { armadura: 3, vidaMax: 3, velocidade: -10 } },
  catador:    { nome: 'Catador',    icone: '🧺', arma: 'ervilha', efeito: { coleta: 60, sorte: 15, velAtaque: -10 } },
  pimenteiro: { nome: 'Pimenteiro', icone: '🔥', arma: 'pimenta', efeito: { rouboVida: 4, dano: 10, vidaMax: -3 } },
  artilheiro: { nome: 'Artilheiro', icone: '💣', arma: 'abobora', efeito: { alcance: 60, critico: 8, velAtaque: -12 } },
};
const ARMA_PADRAO = 'ervilha';
const PRECO_POR_CLASSE_EXTRA = 0.10;
let classesEscolhidas = []; // ids na ordem em que foram escolhidas; vale para a próxima partida

function fmtEfeito(k, v) {
  const nome = NOMES_ATRIB[k], pct = nome.endsWith(' %');
  return `${v > 0 ? '+' : '−'}${Math.abs(v)}${pct ? '%' : ''} ${pct ? nome.slice(0, -2) : nome}`;
}
function somarEfeitos(efeitos) {
  const total = {};
  for (const ef of efeitos) for (const [k, v] of Object.entries(ef)) total[k] = (total[k] || 0) + v;
  return total;
}
function armaInicial(classes = classesEscolhidas) { return classes.length ? CLASSES[classes[0]].arma : ARMA_PADRAO; }
function acrescimoPreco(classes) { return PRECO_POR_CLASSE_EXTRA * Math.max(0, classes.length - 1); }

function novaArma(id) {
  return { id, nivel: 1, recarga: rand(0, 0.4), angulo: 0 };
}
function danoArma(arma) {
  const base = ARMAS[arma.id].dano * (1 + 0.6 * (arma.nivel - 1));
  return base * (1 + jogo.atrib.dano / 100);
}

// ---------- itens passivos ----------
const ITENS = [
  { id: 'adubo',     nome: 'Adubo Orgânico',   icone: '💩', preco: 14, efeito: { vidaMax: 4 },                   desc: '+4 Vida máx.' },
  { id: 'regador',   nome: 'Regador',          icone: '🚿', preco: 16, efeito: { regen: 2 },                     desc: '+2 Regeneração' },
  { id: 'sol',       nome: 'Raio de Sol',      icone: '☀️', preco: 18, efeito: { dano: 12 },                     desc: '+12% Dano' },
  { id: 'chuva',     nome: 'Chuva de Verão',   icone: '🌧️', preco: 18, efeito: { velAtaque: 12 },                desc: '+12% Vel. ataque' },
  { id: 'botas',     nome: 'Botas de Lama',    icone: '🥾', preco: 15, efeito: { velocidade: 8 },                desc: '+8% Velocidade' },
  { id: 'luneta',    nome: 'Luneta do Caseiro',icone: '🔭', preco: 15, efeito: { alcance: 45 },                  desc: '+45 Alcance' },
  { id: 'espantalho',nome: 'Espantalho',       icone: '🧑‍🌾', preco: 17, efeito: { armadura: 2 },                 desc: '+2 Armadura' },
  { id: 'joaninha',  nome: 'Joaninha da Sorte',icone: '🐞', preco: 14, efeito: { sorte: 10, critico: 3 },        desc: '+10 Sorte, +3% Crítico' },
  { id: 'ima',       nome: 'Ímã de Sementes',  icone: '🧲', preco: 12, efeito: { coleta: 50 },                   desc: '+50 Coleta' },
  { id: 'faca',      nome: 'Faca de Poda',     icone: '🔪', preco: 20, efeito: { critico: 8, dano: 5 },          desc: '+8% Crítico, +5% Dano' },
  { id: 'cogumelo',  nome: 'Cogumelo Suspeito',icone: '🍄', preco: 22, efeito: { dano: 25, vidaMax: -3 },        desc: '+25% Dano, −3 Vida máx.' },
  { id: 'minhoca',   nome: 'Minhoca Vampira',  icone: '🪱', preco: 24, efeito: { rouboVida: 4 },                 desc: '+4% Roubo de vida' },
];

const MELHORIAS_NIVEL = [
  { icone: '❤️', efeito: { vidaMax: 3 },      desc: '+3 Vida máx.' },
  { icone: '💧', efeito: { regen: 2 },        desc: '+2 Regeneração' },
  { icone: '💪', efeito: { dano: 8 },         desc: '+8% Dano' },
  { icone: '⚡', efeito: { velAtaque: 8 },    desc: '+8% Vel. ataque' },
  { icone: '👟', efeito: { velocidade: 5 },   desc: '+5% Velocidade' },
  { icone: '🎯', efeito: { alcance: 30 },     desc: '+30 Alcance' },
  { icone: '🛡️', efeito: { armadura: 1 },     desc: '+1 Armadura' },
  { icone: '💥', efeito: { critico: 5 },      desc: '+5% Crítico' },
  { icone: '🍀', efeito: { sorte: 8 },        desc: '+8 Sorte' },
  { icone: '🩸', efeito: { rouboVida: 2 },    desc: '+2% Roubo de vida' },
];

// ---------- inimigos (pragas) ----------
const PRAGAS = {
  pulgao:  { nome: 'Pulgão',   vida: 4,  vel: 110, dano: 1, raio: 11, cor: '#b6e05a', sementes: 1 },
  lagarta: { nome: 'Lagarta',  vida: 10, vel: 70,  dano: 2, raio: 17, cor: '#e6c13a', sementes: 2 },
  lesma:   { nome: 'Lesma',    vida: 26, vel: 42,  dano: 3, raio: 22, cor: '#a58bd6', sementes: 3 },
  besouro: { nome: 'Besouro',  vida: 12, vel: 62,  dano: 2, raio: 16, cor: '#4c3b8f', sementes: 3, atirador: true },
  vespa:   { nome: 'Vespa',    vida: 9,  vel: 85,  dano: 2, raio: 13, cor: '#f2b705', sementes: 2, investida: true },
  // elites: aparecem uma vez em ondas marcadas, têm barra no topo e largam um monte de sementes
  lesmona: { nome: 'Lesma Gigante',   vida: 260, vel: 38, dano: 4, raio: 40, cor: '#b13e53', sementes: 25, elite: true, invoca: true, escala: 2 },
  besourao:{ nome: 'Besouro Blindado', vida: 340, vel: 55, dano: 4, raio: 34, cor: '#b13e53', sementes: 30, elite: true, atirador: true, leque: 5, escala: 2.5 },
  rainha:  { nome: 'Lagarta-Rainha', vida: 2600, vel: 55, dano: 5, raio: 48, cor: '#d9a520', sementes: 40, chefe: true },
};

// ---------- estado ----------
let jogo;
const teclas = new Set();

function novoJogo() {
  jogo = {
    estado: 'jogando',
    onda: 1,
    tempoOnda: 0,
    duracaoOnda: duracaoDaOnda(1),
    sementes: 0,
    xp: 0,
    nivel: 1,
    niveisPendentes: 0,
    atrib: atributosIniciais(),
    jogador: { x: MUNDO.w / 2, y: MUNDO.h / 2, vida: 10, invuln: 0, olhar: 1, passo: 0 },
    classes: [...classesEscolhidas],
    armas: [novaArma(armaInicial())],
    conjuntos: {},  // bônus dos conjuntos de armas já somados em atrib
    itens: [],
    inimigos: [],
    avisos: [],     // marcas de onde uma praga vai nascer
    tiros: [],      // projéteis do jogador
    tirosInimigos: [],
    gotas: [],      // sementes no chão
    numeros: [],    // números de dano flutuantes
    particulas: [],
    timerSpawn: 1.2,
    hordas: 0,
    eliteNasceu: false,
    anuncio: null,
    timerRegen: 0,
    chefeNasceu: false,
    loja: [],
    custoRerolar: 2,
    tremor: 0,
  };
  for (const id of jogo.classes) aplicarEfeito(CLASSES[id].efeito);
  recalcularConjuntos();
  jogo.jogador.vida = jogo.atrib.vidaMax;
}

function duracaoDaOnda(n) { return ondaInfo(n).dur; }
function ondaInfo(n) { return ONDAS[Math.min(n, ONDAS.length) - 1]; }
function xpParaNivel(n) { return (n + 3) ** 2; }

// ---------- entrada ----------
addEventListener('keydown', (e) => {
  teclas.add(e.key.toLowerCase());
  if (e.key.toLowerCase() === 'm') alternarSom();
  if (e.key === 'Escape' && jogo) {
    if (jogo.estado === 'jogando') { pausar(); }
    else if (jogo.estado === 'pausa') { continuar(); }
  }
});
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => {
  teclas.clear();
  soltarManche();
  if (jogo && jogo.estado === 'jogando') pausar();
});
// no celular, trocar de aba ou de app nem sempre dispara o blur
document.addEventListener('visibilitychange', () => {
  if (document.hidden && jogo && jogo.estado === 'jogando') pausar();
});
function pausar() { jogo.estado = 'pausa'; mostrar('tela-pausa'); Som.musica(false); }

// ---------- toque: botões de som e pausa ----------
// Só aparecem em aparelho de toque (classe `toque` no body) e durante a onda (`na-onda`).
let toque = matchMedia('(any-pointer: coarse)').matches;
function marcarToque() { toque = true; document.body.classList.add('toque'); }
if (toque) marcarToque();
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') marcarToque(); }, true);
function alternarSom() { Som.alternarMudo(); $('btn-som').classList.toggle('mudo', Som.mudo); }
$('btn-som').onclick = alternarSom;
$('btn-pausa').onclick = () => { if (jogo && jogo.estado === 'jogando') pausar(); };

// ---------- toque: manche virtual ----------
// O dedo que encosta na arena vira o centro do manche; arrastar move o Brocolator, e quanto
// mais longe do centro, mais rápido (até RAIO_MANCHE). Medidas em px de CSS.
const RAIO_MANCHE = 56, FOLGA_MANCHE = 8;
const manche = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
function soltarManche(e) { if (!e || e.pointerId === manche.id) manche.id = null; }
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' || manche.id !== null || !jogo || jogo.estado !== 'jogando') return;
  manche.id = e.pointerId;
  manche.x0 = manche.x = e.clientX; manche.y0 = manche.y = e.clientY;
  canvas.setPointerCapture(e.pointerId);
  e.preventDefault();
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== manche.id) return;
  manche.x = e.clientX; manche.y = e.clientY;
  // se o dedo passa da borda, o centro vai atrás: dá para inverter a direção sem voltar o caminho todo
  const dx = manche.x - manche.x0, dy = manche.y - manche.y0, d = Math.hypot(dx, dy);
  if (d > RAIO_MANCHE) { manche.x0 += dx * (1 - RAIO_MANCHE / d); manche.y0 += dy * (1 - RAIO_MANCHE / d); }
});
canvas.addEventListener('pointerup', soltarManche);
canvas.addEventListener('pointercancel', soltarManche);
canvas.addEventListener('contextmenu', (e) => e.preventDefault()); // dedo parado não abre menu

function direcaoManche() {
  const dx = manche.x - manche.x0, dy = manche.y - manche.y0, d = Math.hypot(dx, dy);
  if (d < FOLGA_MANCHE) return { dx: 0, dy: 0 };
  const f = Math.min(1, d / (RAIO_MANCHE * 0.75)); // velocidade cheia antes de chegar à borda
  return { dx: dx / d * f, dy: dy / d * f };
}

function direcaoEntrada() {
  if (window.__piloto) return window.__piloto(); // gancho para o robô dos testes de balanceamento
  if (manche.id !== null) return direcaoManche();
  let dx = 0, dy = 0;
  if (teclas.has('a') || teclas.has('arrowleft')) dx -= 1;
  if (teclas.has('d') || teclas.has('arrowright')) dx += 1;
  if (teclas.has('w') || teclas.has('arrowup')) dy -= 1;
  if (teclas.has('s') || teclas.has('arrowdown')) dy += 1;
  const m = Math.hypot(dx, dy) || 1;
  return { dx: dx / m, dy: dy / m };
}

// ---------- telas (HTML) ----------
const TELAS = ['tela-inicio', 'tela-nivel', 'tela-loja', 'tela-pausa', 'tela-fim'];
function mostrar(id) {
  soltarManche();
  document.body.classList.remove('na-onda');
  TELAS.forEach((t) => $(t).classList.toggle('oculta', t !== id));
}
function esconderTelas() {
  TELAS.forEach((t) => $(t).classList.add('oculta'));
  document.body.classList.add('na-onda');
  $('btn-som').classList.toggle('mudo', Som.mudo);
}
function continuar() { jogo.estado = 'jogando'; esconderTelas(); Som.iniciar(); Som.musica(true, { intensa: jogo.onda === ONDA_FINAL }); }
function comecar() { Som.iniciar(); novoJogo(); anunciarOnda(); esconderTelas(); Som.musica(false); Som.musica(true); Som.tocar('inicioOnda'); }

$('btn-jogar').onclick = comecar;
$('btn-reiniciar').onclick = comecar;
$('btn-classes').onclick = () => { jogo = null; desenharClasses(); mostrar('tela-inicio'); };
$('btn-continuar').onclick = continuar;
$('btn-proxima').onclick = proximaOnda;
$('btn-rerolar').onclick = () => {
  if (jogo.sementes < jogo.custoRerolar) return Som.tocar('negado');
  Som.tocar('trocar');
  jogo.sementes -= jogo.custoRerolar;
  jogo.custoRerolar += 1 + Math.floor(jogo.onda / 3);
  gerarLoja();
  desenharLoja();
};

function aplicarEfeito(efeito) {
  for (const [k, v] of Object.entries(efeito)) jogo.atrib[k] += v;
  if (efeito.vidaMax) {
    jogo.atrib.vidaMax = Math.max(1, jogo.atrib.vidaMax);
    if (efeito.vidaMax > 0) jogo.jogador.vida += efeito.vidaMax;
    jogo.jogador.vida = Math.min(jogo.jogador.vida, jogo.atrib.vidaMax);
  }
}

// ---------- fim de onda: níveis e loja ----------
function fimDaOnda() {
  // garantia: se algo não chegou a voar até o Brocolator, conta do mesmo jeito
  for (const g of jogo.gotas) { if (g.cura) curar(g.cura); else ganharSementes(g.valor); }
  jogo.gotas = [];
  jogo.inimigos = [];
  jogo.avisos = [];
  jogo.tiros = [];
  jogo.tirosInimigos = [];

  if (jogo.onda >= ONDA_FINAL) return fim(true);

  jogo.jogador.vida = jogo.atrib.vidaMax;
  if (jogo.niveisPendentes > 0) abrirNivel(); else abrirLoja();
}

function abrirNivel() {
  jogo.estado = 'nivel';
  $('niveis-pendentes').textContent = jogo.niveisPendentes > 1 ? `(×${jogo.niveisPendentes})` : '';
  const opcoes = [...MELHORIAS_NIVEL].sort(() => Math.random() - 0.5).slice(0, 4);
  const box = $('opcoes-nivel');
  box.innerHTML = '';
  for (const op of opcoes) {
    const c = carta(op.icone, op.desc, '', 'Melhoria');
    c.classList.add('clicavel');
    c.onclick = () => {
      Som.tocar('clique');
      aplicarEfeito(op.efeito);
      jogo.niveisPendentes--;
      if (jogo.niveisPendentes > 0) abrirNivel(); else abrirLoja();
    };
    box.appendChild(c);
  }
  mostrar('tela-nivel');
}

function precoNaOnda(base) { return Math.round(base * (1 + 0.12 * (jogo.onda - 1)) * (1 + acrescimoPreco(jogo.classes))); }

function gerarLoja() {
  jogo.loja = [];
  const jaNaLoja = (id) => jogo.loja.some((o) => o.id === id);
  while (jogo.loja.length < 4) {
    const ehArma = Math.random() < 0.45;
    if (ehArma) {
      const id = escolher(Object.keys(ARMAS));
      if (jaNaLoja(id)) continue;
      // armas melhores aparecem com mais sorte / ondas avançadas
      const nivel = Math.random() < (jogo.onda * 0.03 + jogo.atrib.sorte / 300) ? 2 : 1;
      jogo.loja.push({ tipo: 'arma', id, nivel, preco: precoNaOnda(ARMAS[id].preco * nivel), comprado: false });
    } else {
      const item = escolher(ITENS);
      if (jaNaLoja(item.id)) continue;
      jogo.loja.push({ tipo: 'item', id: item.id, preco: precoNaOnda(item.preco), comprado: false });
    }
  }
}

function abrirLoja() {
  jogo.estado = 'loja';
  jogo.custoRerolar = 1 + Math.ceil(jogo.onda / 2);
  gerarLoja();
  desenharLoja();
  mostrar('tela-loja');
}

function podeComprarArma(id) {
  return jogo.armas.length < MAX_ARMAS || jogo.armas.some((a) => a.id === id && a.nivel < 4);
}

function comprar(oferta) {
  if (oferta.comprado || jogo.sementes < oferta.preco) return Som.tocar('negado');
  if (oferta.tipo === 'arma') {
    if (!podeComprarArma(oferta.id)) return;
    // se já tem a mesma arma, ela sobe de nível em vez de ocupar outro espaço quando estiver cheio
    const igual = jogo.armas.find((a) => a.id === oferta.id && a.nivel < 4);
    if (igual && jogo.armas.length >= MAX_ARMAS) igual.nivel = Math.min(4, igual.nivel + oferta.nivel);
    else { const a = novaArma(oferta.id); a.nivel = oferta.nivel; jogo.armas.push(a); }
    recalcularConjuntos();
  } else {
    const item = ITENS.find((i) => i.id === oferta.id);
    aplicarEfeito(item.efeito);
    jogo.itens.push(item.id);
  }
  jogo.sementes -= oferta.preco;
  oferta.comprado = true;
  Som.tocar('comprar');
  desenharLoja();
}

function carta(icone, nome, desc, tipo, sprite) {
  const c = document.createElement('div');
  c.className = 'carta';
  c.innerHTML = `<div class="tipo"></div><div class="icone"></div><div class="nome"></div><div class="desc"></div>`;
  c.querySelector('.tipo').textContent = tipo;
  const url = sprite && Arte.url(sprite);
  if (url) {
    const img = document.createElement('img');
    img.src = url; img.alt = '';
    c.querySelector('.icone').appendChild(img);
  } else c.querySelector('.icone').textContent = icone;
  c.querySelector('.nome').textContent = nome;
  c.querySelector('.desc').textContent = desc;
  return c;
}

// etiqueta colorida de uma classe de arma; com `qtd`, mostra quantas armas dela o jogador tem
function etiquetaClasse(id, qtd) {
  const s = document.createElement('span');
  s.className = 'etiqueta';
  s.style.setProperty('--cor', CLASSES_ARMA[id].cor);
  s.textContent = CLASSES_ARMA[id].nome + (qtd ? ` ×${qtd}` : '');
  return s;
}

// linhas de efeito (bônus em verde, penalidade em vermelho)
function linhasEfeito(efeito) {
  const box = document.createElement('div');
  for (const [k, v] of Object.entries(efeito)) {
    if (!v) continue;
    const l = document.createElement('div');
    l.className = v > 0 ? 'bom' : 'ruim';
    l.textContent = fmtEfeito(k, v);
    box.appendChild(l);
  }
  return box;
}

// tela inicial: escolha das classes do Brocolator
function desenharClasses() {
  const box = $('opcoes-classe');
  box.innerHTML = '';
  for (const [id, cl] of Object.entries(CLASSES)) {
    const ordem = classesEscolhidas.indexOf(id);
    const c = carta(cl.icone, cl.nome, '', ordem >= 0 ? `Classe · ${ordem + 1}ª` : 'Classe');
    c.classList.add('clicavel', 'classe');
    // a arte da classe: o Brocolator com a peça dela
    const img = document.createElement('img');
    img.src = Arte.urlHeroi([id]); img.alt = '';
    c.querySelector('.icone').replaceChildren(img);
    c.classList.toggle('escolhida', ordem >= 0);
    c.setAttribute('role', 'button');
    c.setAttribute('aria-pressed', ordem >= 0);
    c.tabIndex = 0;
    const desc = c.querySelector('.desc');
    desc.appendChild(linhasEfeito(cl.efeito));
    const arma = document.createElement('div');
    arma.className = 'arma-inicial';
    arma.textContent = 'Arma: ' + ARMAS[cl.arma].nome;
    desc.appendChild(arma);
    const alternar = () => {
      Som.tocar('clique');
      if (ordem >= 0) classesEscolhidas.splice(ordem, 1); else classesEscolhidas.push(id);
      desenharClasses();
    };
    c.onclick = alternar;
    c.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternar(); } };
    box.appendChild(c);
  }

  // o Brocolator do topo veste tudo o que está marcado
  const logo = $('logo-heroi').getContext('2d');
  logo.clearRect(0, 0, 32, 28);
  logo.drawImage(Arte.heroi(classesEscolhidas, 0), 0, 0);

  const r = $('resumo-classes');
  r.innerHTML = '';
  const titulo = document.createElement('div');
  titulo.className = 'resumo-titulo';
  titulo.textContent = classesEscolhidas.length
    ? classesEscolhidas.map((id) => CLASSES[id].nome).join(' + ')
    : 'Sem classe: Brocolator comum';
  r.appendChild(titulo);
  const total = somarEfeitos(classesEscolhidas.map((id) => CLASSES[id].efeito));
  const efeitos = linhasEfeito(total);
  efeitos.className = 'resumo-efeitos';
  r.appendChild(efeitos);
  const extra = document.createElement('div');
  const acresc = Math.round(acrescimoPreco(classesEscolhidas) * 100);
  extra.textContent = `Arma inicial: ${ARMAS[armaInicial()].nome}` + (acresc ? ` · Preços da feira +${acresc}%` : '');
  r.appendChild(extra);
}

const ROMANOS = ['', 'I', 'II', 'III', 'IV'];
function desenharLoja() {
  $('loja-onda').textContent = jogo.onda + 1;
  $('loja-previa').textContent = previaOnda(jogo.onda + 1);
  $('loja-sementes').textContent = jogo.sementes;
  $('custo-rerolar').textContent = jogo.custoRerolar;
  $('btn-rerolar').disabled = jogo.sementes < jogo.custoRerolar;

  const contagem = contarClassesArma();
  const box = $('itens-loja');
  box.innerHTML = '';
  for (const of of jogo.loja) {
    let c;
    if (of.tipo === 'arma') {
      const a = ARMAS[of.id];
      c = carta(a.icone, `${a.nome} ${ROMANOS[of.nivel]}`, a.desc, 'Arma', 'arma_' + of.id);
      const tags = document.createElement('div');
      tags.className = 'etiquetas';
      for (const cl of a.classes) tags.appendChild(etiquetaClasse(cl, contagem[cl]));
      c.appendChild(tags);
    } else {
      const it = ITENS.find((i) => i.id === of.id);
      c = carta(it.icone, it.nome, it.desc, 'Item', 'item_' + it.id);
    }
    const b = document.createElement('button');
    if (of.comprado) b.textContent = 'Comprado';
    else { const ic = document.createElement('img'); ic.src = Arte.url('semente'); ic.className = 'ic-botao'; b.append(ic, ` ${of.preco}`); }
    b.disabled = of.comprado || jogo.sementes < of.preco || (of.tipo === 'arma' && !podeComprarArma(of.id));
    if (of.tipo === 'arma' && !of.comprado && !podeComprarArma(of.id)) b.textContent = 'Sem espaço';
    b.onclick = () => comprar(of);
    c.appendChild(b);
    if (of.comprado) c.classList.add('comprado');
    box.appendChild(c);
  }

  $('qtd-armas').textContent = jogo.armas.length;
  $('lista-armas').innerHTML = '';
  for (const a of jogo.armas) {
    const s = document.createElement('span');
    const img = document.createElement('img');
    img.src = Arte.url('arma_' + a.id); img.alt = '';
    s.append(img, ` ${ARMAS[a.id].nome} ${ROMANOS[a.nivel]}`);
    for (const cl of ARMAS[a.id].classes) s.appendChild(etiquetaClasse(cl));
    $('lista-armas').appendChild(s);
  }

  // conjuntos: quantas armas de cada classe, o bônus ativo e o próximo degrau
  $('lista-conjuntos').innerHTML = '';
  for (const [id, cl] of Object.entries(CLASSES_ARMA)) {
    const qtd = contagem[id] || 0;
    const atual = bonusConjunto(id, qtd);
    const s = document.createElement('span');
    s.className = 'conjunto' + (atual ? ' ativo' : '');
    s.appendChild(etiquetaClasse(id));
    const prox = Math.max(MIN_CONJUNTO, qtd + 1);
    const proxBonus = bonusConjunto(id, prox);
    let txt = ` ${qtd} · ${atual ? fmtEfeito(cl.atrib, atual) : 'sem bônus'}`;
    if (proxBonus > atual) txt += ` · com ${prox}: ${fmtEfeito(cl.atrib, proxBonus)}`;
    s.append(txt);
    $('lista-conjuntos').appendChild(s);
  }

  $('lista-classes').innerHTML = '';
  if (!jogo.classes.length) {
    const s = document.createElement('span');
    s.textContent = 'Sem classe';
    $('lista-classes').appendChild(s);
  }
  for (const id of jogo.classes) {
    const s = document.createElement('span');
    const img = document.createElement('img');
    img.src = Arte.urlHeroi([id]); img.alt = ''; img.className = 'retrato';
    s.append(img, ` ${CLASSES[id].nome}`);
    $('lista-classes').appendChild(s);
  }
  $('lista-atributos').innerHTML = '';
  for (const [k, nome] of Object.entries(NOMES_ATRIB)) {
    const s = document.createElement('span');
    s.textContent = `${nome}: ${Math.round(jogo.atrib[k])}`;
    $('lista-atributos').appendChild(s);
  }
}

function previaOnda(n) {
  const info = ondaInfo(n);
  const partes = [`${info.dur}s`];
  if (n === ONDA_FINAL) partes.push('a Lagarta-Rainha chega!');
  if (info.novo) partes.push(`nova praga: ${PRAGAS[info.novo].nome}`);
  if (info.especial === 'horda') partes.push('horda de pulgões');
  if (info.especial && info.especial.startsWith('elite:')) partes.push(`elite: ${PRAGAS[info.especial.slice(6)].nome}`);
  return partes.join(' · ');
}

function proximaOnda() {
  jogo.onda++;
  jogo.tempoOnda = 0;
  jogo.duracaoOnda = duracaoDaOnda(jogo.onda);
  jogo.timerSpawn = 1.2;
  jogo.hordas = 0;
  jogo.eliteNasceu = false;
  anunciarOnda();
  jogo.jogador.x = MUNDO.w / 2;
  jogo.jogador.y = MUNDO.h / 2;
  continuar();
  Som.tocar(jogo.onda === ONDA_FINAL ? 'chefe' : 'inicioOnda');
}

function anunciarOnda() {
  const info = ondaInfo(jogo.onda);
  const final = jogo.onda === ONDA_FINAL;
  let sub = '';
  if (final) sub = 'A RAINHA CHEGOU';
  else if (info.especial === 'horda') sub = 'CUIDADO: HORDA';
  else if (info.especial && info.especial.startsWith('elite:')) sub = 'CUIDADO: ELITE';
  else if (info.novo) sub = 'NOVA PRAGA: ' + semAcento(PRAGAS[info.novo].nome).toUpperCase();
  anunciar(final ? 'ONDA FINAL' : `ONDA ${jogo.onda}`, final ? '#ef7d57' : '#ffcd75', sub);
}
// a fonte pixelada não tem maiúsculas acentuadas
function semAcento(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

function fim(vitoria) {
  jogo.estado = 'fim';
  Som.musica(false);
  Som.tocar(vitoria ? 'vitoria' : 'derrota');
  $('fim-titulo').textContent = vitoria ? 'A horta está salva!' : 'O brócolis murchou...';
  $('fim-texto').textContent = vitoria
    ? `Você derrotou a Lagarta-Rainha! Nível ${jogo.nivel}, ${jogo.armas.length} armas.`
    : `Você chegou à onda ${jogo.onda} no nível ${jogo.nivel}.`;
  if (jogo.classes.length) $('fim-texto').textContent += ' Classes: ' + jogo.classes.map((id) => CLASSES[id].nome).join(' + ') + '.';
  mostrar('tela-fim');
}

// ---------- jogabilidade ----------
function ganharSementes(n) {
  jogo.sementes += n;
  jogo.xp += n;
  while (jogo.xp >= xpParaNivel(jogo.nivel)) {
    jogo.xp -= xpParaNivel(jogo.nivel);
    jogo.nivel++;
    jogo.niveisPendentes++;
    jogo.atrib.vidaMax += 1;
    jogo.jogador.vida += 1;
    texto(jogo.jogador.x, jogo.jogador.y - 40, 'NIVEL!', '#b6e67d', 18);
    Som.tocar('nivel');
  }
}

function texto(x, y, t, cor, tam = 14) {
  jogo.numeros.push({ x, y, t, cor, tam, vida: 0.8 });
}

function particulas(x, y, cor, qtd = 8) {
  for (let i = 0; i < qtd; i++) {
    const a = rand(0, Math.PI * 2), v = rand(40, 180);
    jogo.particulas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: rand(0.3, 0.6), cor });
  }
}

function escalaVida() { return ondaInfo(jogo.onda).vida; }
function escalaDano() { return 1 + 0.1 * (jogo.onda - 1); }

function sortearPraga(mix) {
  const total = Object.values(mix).reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (const [id, peso] of Object.entries(mix)) { r -= peso; if (r <= 0) return id; }
  return Object.keys(mix)[0];
}

// um ponto longe do jogador, para um grupo nascer junto
function pontoLonge(distMin = 300) {
  let x, y;
  for (let t = 0; t < 12; t++) {
    x = rand(60, MUNDO.w - 60); y = rand(60, MUNDO.h - 60);
    if (dist2({ x, y }, jogo.jogador) > distMin ** 2) break;
  }
  return { x, y };
}

function anunciar(texto, cor = '#ffcd75', sub = '') { jogo.anuncio = { texto, sub, cor, t: 2.6 }; }

const MAX_PRAGAS = 160; // limite de pragas vivas, para o jogo não pesar

function agendarPraga(id, x, y) {
  const forte = PRAGAS[id].chefe || PRAGAS[id].elite;
  const limite = Math.min(MAX_PRAGAS, ondaInfo(jogo.onda).max);
  if (!forte && jogo.inimigos.length + jogo.avisos.length >= limite) return;
  if (x === undefined) ({ x, y } = pontoLonge());
  x = clamp(x, 30, MUNDO.w - 30); y = clamp(y, 30, MUNDO.h - 30);
  jogo.avisos.push({ id, x, y, t: 0.9 });
}

function criarPraga(id, x, y) {
  const p = PRAGAS[id];
  const vida = p.vida * (p.chefe ? 1 : p.elite ? Math.sqrt(escalaVida()) : escalaVida());
  jogo.inimigos.push({
    id, x, y, vida, vidaMax: vida, raio: p.raio, vel: p.vel * rand(0.9, 1.1),
    dano: p.dano * escalaDano(), flash: 0, t: rand(0, 10), timerTiro: rand(1, 2.5),
    investindo: 0, vx: 0, vy: 0, empurrao: { x: 0, y: 0 },
  });
}

function atualizarSpawn(dt) {
  const info = ondaInfo(jogo.onda);
  const prog = jogo.tempoOnda / info.dur;

  // eventos especiais da onda
  const esp = info.especial || '';
  if (esp === 'rainha' && !jogo.chefeNasceu && jogo.tempoOnda > 2) {
    jogo.chefeNasceu = true;
    const y = jogo.jogador.y > MUNDO.h / 2 ? 260 : MUNDO.h - 260;
    agendarPraga('rainha', MUNDO.w / 2, y);
  }
  if (esp.startsWith('elite:') && !jogo.eliteNasceu && prog > 0.2) {
    jogo.eliteNasceu = true;
    const id = esp.slice(6), pt = pontoLonge(380);
    agendarPraga(id, pt.x, pt.y);
    anunciar('ELITE!', '#ef7d57', semAcento(PRAGAS[id].nome).toUpperCase());
    Som.tocar('chefe');
  }
  if (esp === 'horda') {
    // três ondas de pulgões que cercam o Brocolator
    const marcos = [0.3, 0.6, 0.85];
    const proximo = marcos[jogo.hordas || 0];
    if (proximo !== undefined && prog > proximo) {
      jogo.hordas = (jogo.hordas || 0) + 1;
      const qtd = 8 + jogo.onda;
      const j = jogo.jogador;
      // o cerco deixa uma brecha (um quarto do círculo) para dar rota de fuga
      const brecha = rand(0, Math.PI * 2);
      for (let k = 0; k < qtd; k++) {
        const a = brecha + Math.PI / 4 + (k / (qtd - 1)) * Math.PI * 1.5;
        agendarPraga('pulgao', j.x + Math.cos(a) * 360, j.y + Math.sin(a) * 300);
      }
      anunciar('HORDA!', '#e43b44');
      Som.tocar('investida');
    }
  }

  // grupos normais, cada vez mais frequentes ao longo da onda
  jogo.timerSpawn -= dt;
  if (jogo.timerSpawn > 0) return;
  jogo.timerSpawn = info.ritmo * (1.3 - 0.55 * Math.min(1, prog));
  const qtd = randInt(info.grupo[0], info.grupo[1]);
  const centro = pontoLonge();
  const tipo = sortearPraga(info.mix);
  for (let i = 0; i < qtd; i++) {
    // metade das vezes o grupo é todo da mesma praga, como um bando
    const id = Math.random() < 0.5 ? tipo : sortearPraga(info.mix);
    agendarPraga(id, centro.x + rand(-55, 55), centro.y + rand(-55, 55));
  }
}

function velocidadeJogador() { return 230 * (1 + jogo.atrib.velocidade / 100); }

function machucarJogador(dano) {
  const j = jogo.jogador;
  if (j.invuln > 0) return;
  // armadura reduz o dano de forma decrescente
  const real = dano * (12 / (12 + Math.max(0, jogo.atrib.armadura)));
  j.vida -= real;
  j.invuln = 0.6;
  jogo.tremor = 0.2;
  texto(j.x, j.y - 30, `-${real.toFixed(1)}`, '#ff6b6b', 16);
  Som.tocar('dano');
  if (j.vida <= 0) fim(false);
}

function curar(v) {
  const j = jogo.jogador;
  j.vida = Math.min(jogo.atrib.vidaMax, j.vida + v);
}

function ferirPraga(e, dano, fonte) {
  const crit = Math.random() * 100 < jogo.atrib.critico;
  const d = crit ? dano * 2 : dano;
  e.vida -= d;
  e.flash = 0.1;
  if (fonte) {
    const a = Math.atan2(e.y - fonte.y, e.x - fonte.x);
    const forca = PRAGAS[e.id].chefe || PRAGAS[e.id].elite ? 0 : 140;
    e.empurrao.x += Math.cos(a) * forca; e.empurrao.y += Math.sin(a) * forca;
  }
  texto(e.x + rand(-8, 8), e.y - e.raio, Math.round(d).toString(), crit ? '#ffd23f' : '#fff', crit ? 17 : 13);
  Som.tocar(crit ? 'critico' : 'acerto');
  if (jogo.atrib.rouboVida > 0 && Math.random() * 100 < jogo.atrib.rouboVida) curar(1);
}

function praganMorre(e) {
  const p = PRAGAS[e.id];
  particulas(e.x, e.y, p.cor, p.chefe ? 60 : p.elite ? 35 : 10);
  Som.tocar(p.chefe || p.elite ? 'explosao' : 'morte');
  if (p.elite) jogo.gotas.push({ x: e.x, y: e.y, cura: 5, puxando: false }); // elite sempre larga um tomate
  let qtd = p.sementes;
  if (Math.random() * 100 < jogo.atrib.sorte) qtd++;
  for (let i = 0; i < qtd; i++) {
    jogo.gotas.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), valor: 1, puxando: false });
  }
  // de vez em quando cai um tomatinho que cura
  if (Math.random() < 0.02 + jogo.atrib.sorte / 2000) jogo.gotas.push({ x: e.x, y: e.y, cura: 3, puxando: false });
  if (p.chefe) { jogo.tempoOnda = jogo.duracaoOnda; } // matar a rainha encerra o jogo
}

function maisProximo(x, y, alcance) {
  let melhor = null, md = alcance * alcance;
  for (const e of jogo.inimigos) {
    const d = (e.x - x) ** 2 + (e.y - y) ** 2;
    if (d < md) { md = d; melhor = e; }
  }
  return melhor;
}

function posicaoArma(i) {
  // as armas ficam orbitando em volta do brócolis
  const n = jogo.armas.length;
  const a = (i / n) * Math.PI * 2 + performance.now() / 2500;
  return { x: jogo.jogador.x + Math.cos(a) * 34, y: jogo.jogador.y + Math.sin(a) * 30 };
}

function atualizarArmas(dt) {
  const fatorVel = 1 + jogo.atrib.velAtaque / 100;
  jogo.armas.forEach((arma, i) => {
    const def = ARMAS[arma.id];
    const pos = posicaoArma(i);
    arma.recarga -= dt * fatorVel;
    if (def.tipo === 'aura') {
      if (arma.recarga <= 0) {
        arma.recarga = def.cd;
        const r = def.alcance + jogo.atrib.alcance * 0.3 + 10 * (arma.nivel - 1);
        let acertou = false;
        for (const e of jogo.inimigos) {
          if (dist2(e, jogo.jogador) < (r + e.raio) ** 2) { ferirPraga(e, danoArma(arma), null); acertou = true; }
        }
        if (acertou) Som.tocar('alho');
      }
      return;
    }
    const alcance = def.alcance + jogo.atrib.alcance;
    const alvo = maisProximo(pos.x, pos.y, alcance);
    if (!alvo) return;
    arma.angulo = Math.atan2(alvo.y - pos.y, alvo.x - pos.x);
    if (arma.recarga > 0) return;
    arma.recarga = def.cd;
    Som.tocar(arma.id);
    const qtd = def.tipo === 'leque' ? def.qtd + (arma.nivel - 1) : 1;
    for (let k = 0; k < qtd; k++) {
      const desvio = qtd > 1 ? (k / (qtd - 1) - 0.5) * def.abertura : 0;
      const ang = arma.angulo + desvio;
      jogo.tiros.push({
        x: pos.x, y: pos.y, vx: Math.cos(ang) * def.vel, vy: Math.sin(ang) * def.vel,
        arma: arma.id, dano: danoArma(arma), raio: def.raio, cor: def.cor, percorrido: 0, alcance: alcance + 30,
        perfura: (def.perfura || 0) + (def.tipo === 'tiro' && def.perfura ? arma.nivel - 1 : 0),
        explosao: def.explosao ? def.explosao + 10 * (arma.nivel - 1) : 0, atingidos: new Set(),
      });
    }
  });
}

function explodir(x, y, raio, dano) {
  Som.tocar('explosao');
  particulas(x, y, '#ff9d1c', 18);
  jogo.particulas.push({ x, y, vx: 0, vy: 0, vida: 0.25, cor: 'rgba(255,170,40,.35)', anel: raio });
  for (const e of jogo.inimigos) if ((e.x - x) ** 2 + (e.y - y) ** 2 < (raio + e.raio) ** 2) ferirPraga(e, dano, { x, y });
}

function atualizar(dt) {
  const j = jogo.jogador;
  jogo.tempoOnda += dt;

  // movimento do jogador
  const { dx, dy } = direcaoEntrada();
  j.x = clamp(j.x + dx * velocidadeJogador() * dt, 20, MUNDO.w - 20);
  j.y = clamp(j.y + dy * velocidadeJogador() * dt, 20, MUNDO.h - 20);
  if (dx) j.olhar = Math.sign(dx);
  j.passo += (dx || dy) ? dt * 12 : 0;
  j.invuln = Math.max(0, j.invuln - dt);
  jogo.tremor = Math.max(0, jogo.tremor - dt);

  // regeneração: cada ponto = 1 de vida a cada ~(5 / ponto) segundos
  if (jogo.atrib.regen > 0) {
    jogo.timerRegen += dt * jogo.atrib.regen / 5;
    while (jogo.timerRegen >= 1) { jogo.timerRegen--; curar(1); }
  }

  atualizarSpawn(dt);
  if (jogo.anuncio && (jogo.anuncio.t -= dt) <= 0) jogo.anuncio = null;

  // avisos viram pragas
  for (const a of jogo.avisos) a.t -= dt;
  for (const a of jogo.avisos.filter((a) => a.t <= 0)) criarPraga(a.id, a.x, a.y);
  jogo.avisos = jogo.avisos.filter((a) => a.t > 0);

  // pragas
  for (const e of jogo.inimigos) {
    const p = PRAGAS[e.id];
    e.t += dt;
    e.flash = Math.max(0, e.flash - dt);
    const ang = Math.atan2(j.y - e.y, j.x - e.x);
    const d = Math.sqrt(dist2(e, j));
    let vx = Math.cos(ang) * e.vel, vy = Math.sin(ang) * e.vel;

    if (p.atirador) {
      if (d < 230) { vx = -vx * 0.6; vy = -vy * 0.6; }
      else if (d < 300) { vx = 0; vy = 0; }
      e.timerTiro -= dt;
      if (e.timerTiro <= 0 && d < 520) {
        e.timerTiro = p.leque ? 2.0 : rand(1.8, 2.6);
        Som.tocar('tiroInimigo');
        const n = p.leque || 1;
        for (let k = 0; k < n; k++) {
          const a = ang + (n > 1 ? (k / (n - 1) - 0.5) * 0.9 : 0);
          jogo.tirosInimigos.push({ x: e.x, y: e.y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, raio: 6, dano: e.dano * (n > 1 ? 0.6 : 1), vida: 3 });
        }
      }
    }
    if (p.investida) {
      if (e.investindo > 0) { e.investindo -= dt; vx = e.vx; vy = e.vy; }
      else if (e.t % 3 < dt && d < 380) { e.investindo = 0.45; Som.tocar('investida'); e.vx = Math.cos(ang) * 420; e.vy = Math.sin(ang) * 420; }
    }
    if (p.invoca) {
      e.timerTiro -= dt;
      if (e.timerTiro <= 0) {
        e.timerTiro = 4;
        for (let k = 0; k < 3; k++) agendarPraga('pulgao', e.x + rand(-70, 70), e.y + rand(-70, 70));
      }
    }
    if (p.chefe) {
      // se o tempo acabar com ela viva, a rainha fica furiosa
      const furiosa = jogo.tempoOnda >= jogo.duracaoOnda;
      if (furiosa) { vx *= 2; vy *= 2; }
      e.timerTiro -= dt * (furiosa ? 2 : 1);
      if (e.timerTiro <= 0) {
        e.timerTiro = 2.2;
        for (let k = 0; k < 3; k++) agendarPraga('pulgao', e.x + rand(-60, 60), e.y + rand(-60, 60));
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 + e.t;
          jogo.tirosInimigos.push({ x: e.x, y: e.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, raio: 7, dano: e.dano * 0.6, vida: 4 });
        }
      }
    }

    e.x += (vx + e.empurrao.x) * dt;
    e.y += (vy + e.empurrao.y) * dt;
    e.empurrao.x *= 0.85; e.empurrao.y *= 0.85;
    e.x = clamp(e.x, e.raio, MUNDO.w - e.raio);
    e.y = clamp(e.y, e.raio, MUNDO.h - e.raio);

    if (d < e.raio + 18) machucarJogador(e.dano);
  }

  // separa pragas que se sobrepõem (simples, O(n²) mas n é pequeno)
  const lista = jogo.inimigos;
  for (let a = 0; a < lista.length; a++) {
    for (let b = a + 1; b < lista.length; b++) {
      const A = lista[a], B = lista[b];
      const ddx = B.x - A.x, ddy = B.y - A.y;
      const min = A.raio + B.raio;
      const dd = ddx * ddx + ddy * ddy;
      if (dd > 0 && dd < min * min) {
        const dist = Math.sqrt(dd), em = (min - dist) / 2;
        const nx = ddx / dist, ny = ddy / dist;
        A.x -= nx * em; A.y -= ny * em; B.x += nx * em; B.y += ny * em;
      }
    }
  }

  atualizarArmas(dt);

  // projéteis do jogador
  for (const t of jogo.tiros) {
    t.x += t.vx * dt; t.y += t.vy * dt;
    t.percorrido += Math.hypot(t.vx, t.vy) * dt;
    for (const e of jogo.inimigos) {
      if (e.vida <= 0 || t.atingidos.has(e)) continue;
      if ((e.x - t.x) ** 2 + (e.y - t.y) ** 2 < (e.raio + t.raio) ** 2) {
        if (t.explosao) { explodir(t.x, t.y, t.explosao, t.dano); t.perfura = -1; break; }
        ferirPraga(e, t.dano, t);
        t.atingidos.add(e);
        t.perfura--;
        if (t.perfura < 0) break;
      }
    }
    if (t.explosao && t.percorrido >= t.alcance && t.perfura >= 0) { explodir(t.x, t.y, t.explosao, t.dano); t.perfura = -1; }
  }
  jogo.tiros = jogo.tiros.filter((t) => t.perfura >= 0 && t.percorrido < t.alcance);

  // pragas mortas
  for (const e of jogo.inimigos) if (e.vida <= 0) praganMorre(e);
  jogo.inimigos = jogo.inimigos.filter((e) => e.vida > 0);

  // projéteis inimigos
  for (const t of jogo.tirosInimigos) {
    t.x += t.vx * dt; t.y += t.vy * dt; t.vida -= dt;
    if ((t.x - j.x) ** 2 + (t.y - j.y) ** 2 < (t.raio + 16) ** 2) { machucarJogador(t.dano); t.vida = 0; }
  }
  jogo.tirosInimigos = jogo.tirosInimigos.filter((t) => t.vida > 0);

  // sementes no chão
  const raioColeta = 70 + jogo.atrib.coleta;
  for (const g of jogo.gotas) {
    const d2 = dist2(g, j);
    if (d2 < raioColeta ** 2) g.puxando = true;
    if (g.puxando) {
      const a = Math.atan2(j.y - g.y, j.x - g.x);
      g.x += Math.cos(a) * 520 * dt; g.y += Math.sin(a) * 520 * dt;
    }
    if (d2 < 22 ** 2) {
      g.pego = true;
      if (g.cura) { curar(g.cura); texto(j.x, j.y - 30, `+${g.cura}`, '#6bff8a'); Som.tocar('cura'); }
      else { ganharSementes(g.valor); jogo.combo = Math.min((jogo.combo || 0) + 1, 24); jogo.tempoCombo = 0.6; Som.tocar('coleta', jogo.combo); }
    }
  }
  jogo.gotas = jogo.gotas.filter((g) => !g.pego);
  jogo.tempoCombo = (jogo.tempoCombo || 0) - dt;
  if (jogo.tempoCombo <= 0) jogo.combo = 0;

  // efeitos
  for (const n of jogo.numeros) { n.vida -= dt; n.y -= 40 * dt; }
  jogo.numeros = jogo.numeros.filter((n) => n.vida > 0);
  for (const p of jogo.particulas) { p.vida -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9; }
  jogo.particulas = jogo.particulas.filter((p) => p.vida > 0);

  if (jogo.estado === 'jogando' && jogo.tempoOnda >= jogo.duracaoOnda) {
    // na última onda só termina quando a rainha morrer
    const rainhaViva = jogo.inimigos.some((e) => PRAGAS[e.id].chefe);
    if (!rainhaViva || jogo.onda !== ONDA_FINAL) iniciarColeta();
  }
}

// ---------- fim da onda: tudo o que ficou no chão voa até o Brocolator ----------
function iniciarColeta() {
  jogo.estado = 'coletando';
  jogo.tempoColeta = 0;
  // as pragas que sobraram somem (sem largar nada)
  for (const e of jogo.inimigos) particulas(e.x, e.y, PRAGAS[e.id].cor, 6);
  if (jogo.inimigos.length) Som.tocar('morte');
  jogo.inimigos = [];
  jogo.avisos = [];
  jogo.tiros = [];
  jogo.tirosInimigos = [];
  for (const g of jogo.gotas) { g.puxando = true; g.atraso = Math.random() * 0.35; }
  Som.tocar('fimOnda');
}

function atualizarColeta(dt) {
  const j = jogo.jogador;
  jogo.tempoColeta += dt;
  // acelera com o tempo, para não demorar mesmo com muita coisa no chão
  const vel = 250 + jogo.tempoColeta * 1400;
  for (const g of jogo.gotas) {
    if (g.atraso > 0) { g.atraso -= dt; continue; }
    const a = Math.atan2(j.y - g.y, j.x - g.x);
    g.x += Math.cos(a) * vel * dt; g.y += Math.sin(a) * vel * dt;
    if (dist2(g, j) < 20 ** 2) {
      g.pego = true;
      if (g.cura) { curar(g.cura); texto(j.x, j.y - 30, `+${g.cura}`, '#6bff8a'); Som.tocar('cura'); }
      else { ganharSementes(g.valor); jogo.combo = Math.min((jogo.combo || 0) + 1, 24); Som.tocar('coleta', jogo.combo); }
    }
  }
  jogo.gotas = jogo.gotas.filter((g) => !g.pego);
  for (const n of jogo.numeros) { n.vida -= dt; n.y -= 40 * dt; }
  jogo.numeros = jogo.numeros.filter((n) => n.vida > 0);
  for (const p of jogo.particulas) { p.vida -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9; }
  jogo.particulas = jogo.particulas.filter((p) => p.vida > 0);
  // termina quando o chão estiver limpo (com uma pausa curta para ver o placar)
  if ((jogo.gotas.length === 0 && jogo.tempoColeta > 1.0) || jogo.tempoColeta > 4) { jogo.combo = 0; fimDaOnda(); }
}

// ---------- desenho (pixel art) ----------
// O mundo é desenhado numa tela pequena (1 pixel = 1 pixel do sprite) e ampliado por um fator
// inteiro K, sem suavização, para os pixels ficarem quadrados e nítidos.
const ART = 3;              // unidades do mundo por pixel de arte
const FONTE = '"Press Start 2P", monospace';
const baixa = document.createElement('canvas');
const bctx = baixa.getContext('2d');
let K = 3, camX = 0, camY = 0, chaoImg = null, tremX = 0, tremY = 0;

function redimensionar() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  // mostra ~1000 x 680 do mundo (680 x 1000 com a tela em pé); o fator é inteiro para os pixels ficarem iguais
  const [vw, vh] = canvas.height > canvas.width ? [680, 1000] : [1000, 680];
  K = Math.max(1, Math.round(Math.min(canvas.width / (vw / ART), canvas.height / (vh / ART))));
  baixa.width = Math.ceil(canvas.width / K);
  baixa.height = Math.ceil(canvas.height / K);
}
addEventListener('resize', redimensionar);
redimensionar();
document.querySelectorAll('.ic-semente').forEach((i) => { i.src = Arte.url('semente'); });
desenharClasses();

// mundo -> tela baixa
const bx = (x) => Math.round((x - camX) / ART) + tremX;
const by = (y) => Math.round((y - camY) / ART) + tremY;

function desenharPraga(e, t) {
  const p = PRAGAS[e.id];
  const quadro = Math.floor(e.t * 6) % 2;
  const espelhar = jogo.jogador.x > e.x; // os sprites olham para a esquerda
  const x = bx(e.x), y = by(e.y);
  if (p.chefe) {
    const esc = 3;
    const img = Arte.feito('rainha_0');
    Arte.sombra(bctx, x, y + img.height * esc / 2, img.width * esc * 0.8);
    Arte.sprite(bctx, 'rainha_' + quadro, x, y, { espelhar, branco: e.flash > 0, escala: esc });
    const cabeca = (-img.width / 2 + 3) * esc * (espelhar ? -1 : 1);
    Arte.sprite(bctx, 'coroa', x + cabeca, y - img.height * esc / 2 - 4, { escala: 2 });
  } else if (p.elite) {
    const esc = p.escala;
    const img = Arte.feito(e.id + '_0');
    Arte.sombra(bctx, x, y + Math.round(img.height * esc / 2), img.width * esc * 0.8);
    Arte.sprite(bctx, e.id + '_' + quadro, x, y, { espelhar, branco: e.flash > 0, escala: esc });
  } else {
    const img = Arte.feito(e.id + '_0');
    const voo = e.id === 'vespa' ? Math.round(Math.sin(e.t * 4) * 2) : 0;
    Arte.sombra(bctx, x, y + Math.ceil(img.height / 2) + (e.id === 'vespa' ? 4 : 0), img.width * 0.8);
    Arte.sprite(bctx, e.id + '_' + quadro, x, y + voo, { espelhar, branco: e.flash > 0 });
    if (e.investindo > 0) Arte.anel(bctx, x, y, Math.ceil(img.width / 2) + 2, '#e43b44');
  }
  if (e.vida < e.vidaMax && !p.chefe && !p.elite) { // rainha e elites usam a barra grande do topo
    const w = Math.max(10, Math.round(e.raio / ART * 2));
    const topo = y - Math.round(e.raio / ART) - (p.chefe ? 16 : 6);
    bctx.fillStyle = '#1a1c2c'; bctx.fillRect(x - w / 2 - 1, topo - 1, w + 2, 3);
    bctx.fillStyle = '#e43b44'; bctx.fillRect(x - w / 2, topo, Math.max(0, Math.round(w * e.vida / e.vidaMax)), 1);
  }
}

function desenharBrocolis(j, t) {
  if (j.invuln > 0 && Math.floor(j.invuln * 20) % 2 === 0) return; // pisca ao levar dano
  const andando = direcaoEntrada().dx || direcaoEntrada().dy;
  const quadro = andando ? Math.floor(j.passo / 2) % 2 : Math.floor(t * 2) % 2;
  const x = bx(j.x), y = by(j.y);
  Arte.sombra(bctx, x, y + 8, 14);
  Arte.desenharHeroi(bctx, jogo.classes, quadro, x, y, j.olhar < 0);
}

function desenhar() {
  const t = performance.now() / 1000;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  bctx.imageSmoothingEnabled = false;
  if (!chaoImg) chaoImg = Arte.chao(Math.ceil(MUNDO.w / ART), Math.ceil(MUNDO.h / ART));

  // câmera
  const centro = jogo ? jogo.jogador : { x: MUNDO.w / 2 + Math.sin(t / 4) * 200, y: MUNDO.h / 2 };
  const vw = baixa.width * ART, vh = baixa.height * ART;
  camX = MUNDO.w <= vw ? (MUNDO.w - vw) / 2 : clamp(centro.x - vw / 2, 0, MUNDO.w - vw);
  camY = MUNDO.h <= vh ? (MUNDO.h - vh) / 2 : clamp(centro.y - vh / 2, 0, MUNDO.h - vh);
  tremX = tremY = 0;
  if (jogo && jogo.tremor > 0) { tremX = randInt(-2, 2); tremY = randInt(-2, 2); }

  bctx.fillStyle = '#1a1c2c';
  bctx.fillRect(0, 0, baixa.width, baixa.height);
  bctx.drawImage(chaoImg, bx(0), by(0));

  if (jogo) {
    const j = jogo.jogador;

    // avisos de nascimento (X piscando)
    for (const a of jogo.avisos) {
      if (Math.floor(a.t * 10) % 2) Arte.sprite(bctx, 'aviso', bx(a.x), by(a.y), { escala: PRAGAS[a.id].chefe ? 3 : PRAGAS[a.id].elite ? 2 : 1 });
    }

    // aura do alho
    jogo.armas.forEach((a) => {
      if (ARMAS[a.id].tipo !== 'aura') return;
      const r = Math.round((ARMAS[a.id].alcance + jogo.atrib.alcance * 0.3 + 10 * (a.nivel - 1)) / ART);
      Arte.circuloCheio(bctx, bx(j.x), by(j.y), r, 'rgba(244,244,244,.10)');
      Arte.anel(bctx, bx(j.x), by(j.y), r, Math.floor(t * 4) % 2 ? 'rgba(244,244,244,.45)' : 'rgba(244,244,244,.25)');
    });

    // sementes e tomatinhos
    for (const g of jogo.gotas) {
      const pulo = Math.floor(t * 3 + g.x) % 2;
      Arte.sprite(bctx, g.cura ? 'tomate' : 'semente', bx(g.x), by(g.y) - pulo);
    }

    // pragas e o brócolis, de cima para baixo
    const ordem = jogo.inimigos.map((e) => ({ y: e.y, f: () => desenharPraga(e, t) }));
    ordem.push({ y: j.y, f: () => desenharBrocolis(j, t) });
    ordem.sort((a, b) => a.y - b.y).forEach((o) => o.f());

    // armas orbitando
    jogo.armas.forEach((a, i) => {
      const p = posicaoArma(i);
      Arte.sprite(bctx, 'arma_' + a.id, bx(p.x), by(p.y), { espelhar: Math.cos(a.angulo) < 0 });
    });

    // projéteis
    for (const tr of jogo.tiros) Arte.sprite(bctx, 'tiro_' + tr.arma, bx(tr.x), by(tr.y));
    for (const tr of jogo.tirosInimigos) Arte.sprite(bctx, 'tiro_inimigo', bx(tr.x), by(tr.y));

    // partículas (pixels soltos) e explosões (anéis)
    for (const p of jogo.particulas) {
      if (p.anel) {
        const r = Math.round(p.anel / ART * (1.1 - p.vida / 0.25 * 0.6));
        Arte.anel(bctx, bx(p.x), by(p.y), r, '#ffcd75');
        Arte.anel(bctx, bx(p.x), by(p.y), Math.max(1, r - 2), '#ef7d57');
      } else {
        bctx.fillStyle = p.cor;
        bctx.fillRect(bx(p.x), by(p.y), p.vida > 0.3 ? 2 : 1, p.vida > 0.3 ? 2 : 1);
      }
    }

    // manche do toque: base onde o dedo encostou e o pino onde ele está
    if (manche.id !== null && jogo.estado === 'jogando') {
      const e = (window.devicePixelRatio || 1) / K, d = direcaoManche();
      const x0 = Math.round(manche.x0 * e), y0 = Math.round(manche.y0 * e), r = Math.round(RAIO_MANCHE * e);
      Arte.circuloCheio(bctx, x0, y0, r, 'rgba(26,28,44,.25)');
      Arte.anel(bctx, x0, y0, r, 'rgba(244,244,244,.55)');
      Arte.circuloCheio(bctx, Math.round(x0 + d.dx * r * 0.75), Math.round(y0 + d.dy * r * 0.75), Math.round(r * 0.4), 'rgba(244,244,244,.6)');
    }
  }

  // amplia a tela baixa
  ctx.drawImage(baixa, 0, 0, baixa.width * K, baixa.height * K);
  if (!jogo) return;

  // números de dano na resolução cheia, com fonte pixelada
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const n of jogo.numeros) {
    if (n.vida < 0.25 && Math.floor(n.vida * 30) % 2) continue; // some piscando
    const tam = Math.round(K * (n.tam >= 16 ? 4.5 : 3.5));
    ctx.font = `${tam}px ${FONTE}`;
    const sx = bx(n.x) * K, sy = by(n.y) * K;
    ctx.fillStyle = '#1a1c2c';
    ctx.fillText(n.t, sx + K, sy + K);
    ctx.fillStyle = n.cor; ctx.fillText(n.t, sx, sy);
  }

  desenharHUD();
}

function barraPixel(x, y, w, h, frac, cor, clara, rotulo) {
  const u = K;
  ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x - u, y - u, w + 2 * u, h + 2 * u);
  ctx.fillStyle = '#333c57'; ctx.fillRect(x, y, w, h);
  const fw = Math.round(w * clamp(frac, 0, 1) / u) * u;
  ctx.fillStyle = cor; ctx.fillRect(x, y, fw, h);
  ctx.fillStyle = clara; ctx.fillRect(x, y, fw, u);
  if (rotulo) {
    const tam = Math.max(8, Math.round(h * 0.55));
    ctx.font = `${tam}px ${FONTE}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1a1c2c'; ctx.fillText(rotulo, x + w / 2 + u / 2, y + h / 2 + u);
    ctx.fillStyle = '#f4f4f4'; ctx.fillText(rotulo, x + w / 2, y + h / 2 + u / 2);
  }
}

function textoPixel(t, x, y, tam, cor, alinhar = 'left') {
  ctx.font = `${tam}px ${FONTE}`;
  ctx.textAlign = alinhar; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1a1c2c'; ctx.fillText(t, x + K, y + K);
  ctx.fillStyle = cor; ctx.fillText(t, x, y);
}

function desenharHUD() {
  const j = jogo.jogador, u = K, W = canvas.width;
  const m = 5 * u;
  // em tela estreita as barras encolhem para não encostar no cronômetro do meio
  const lb = Math.min(80, Math.round(W * 0.28 / u)) * u;
  barraPixel(m, m, lb, 9 * u, j.vida / jogo.atrib.vidaMax, '#b13e53', '#e43b44',
    `${Math.ceil(Math.max(0, j.vida))}/${Math.round(jogo.atrib.vidaMax)}`);
  barraPixel(m, m + 13 * u, lb, 5 * u, jogo.xp / xpParaNivel(jogo.nivel), '#257179', '#38b764');
  textoPixel(`NV ${jogo.nivel}`, m + lb + 4 * u, m + 15 * u, 3 * u, '#a7f070');

  // sementes
  const sem = Arte.feito('semente');
  ctx.drawImage(sem, m, m + 22 * u, sem.width * u * 2, sem.height * u * 2);
  textoPixel(String(jogo.sementes), m + 11 * u, m + 27 * u, 4 * u, '#ffcd75');
  if (!toque) textoPixel(Som.mudo ? 'M: SOM OFF' : 'M: SOM ON', m, m + 38 * u, 2 * u, '#94b0c2'); // no toque há o botão

  // onda e cronômetro
  const final = jogo.onda === ONDA_FINAL;
  textoPixel(final ? 'ONDA FINAL' : `ONDA ${jogo.onda}`, W / 2, m + 4 * u, 4 * u, final ? '#ef7d57' : '#ffcd75', 'center');
  const resto = Math.max(0, Math.ceil(jogo.duracaoOnda - jogo.tempoOnda));
  const rainha = jogo.inimigos.find((e) => PRAGAS[e.id].chefe);
  const grandao = rainha || jogo.inimigos.find((e) => PRAGAS[e.id].elite);
  textoPixel(rainha && resto === 0 ? 'FURIOSA!' : String(resto), W / 2, m + 14 * u, 6 * u, resto <= 5 ? '#e43b44' : '#f4f4f4', 'center');
  if (jogo.estado === 'coletando') {
    const final2 = jogo.onda === ONDA_FINAL;
    textoPixel(final2 ? 'RAINHA DERROTADA!' : 'ONDA COMPLETA!', W / 2, canvas.height * 0.3, 7 * u, '#a7f070', 'center');
  }
  const lg = Math.min(180 * u, W - 90 * u); // em tela estreita não cobre o contador de sementes
  if (grandao) barraPixel(W / 2 - lg / 2, m + 22 * u, lg, 6 * u, grandao.vida / grandao.vidaMax, '#ef7d57', '#ffcd75', semAcento(PRAGAS[grandao.id].nome).toUpperCase());

  // aviso grande no meio da tela (início de onda, horda, elite)
  const an = jogo.anuncio;
  if (an && jogo.estado === 'jogando' && (an.t > 0.4 || Math.floor(an.t * 12) % 2)) {
    const H = canvas.height;
    textoPixel(an.texto, W / 2, H * 0.28, 8 * u, an.cor, 'center');
    if (an.sub) textoPixel(an.sub, W / 2, H * 0.28 + 11 * u, 3.5 * u, '#f4f4f4', 'center');
  }
}

// ---------- laço principal ----------
let ultimo = performance.now();
function quadro(agora) {
  const dt = Math.min(0.05, (agora - ultimo) / 1000);
  ultimo = agora;
  if (jogo && jogo.estado === 'jogando') atualizar(dt);
  else if (jogo && jogo.estado === 'coletando') atualizarColeta(dt);
  desenhar();
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);

// para testes automatizados
window.__brocolis = { get jogo() { return jogo; }, novoJogo, atualizar, atualizarColeta, ARMAS, ITENS, PRAGAS,
  CLASSES, CLASSES_ARMA, comprar, recalcularConjuntos, contarClassesArma, bonusConjunto,
  get classes() { return classesEscolhidas; }, set classes(v) { classesEscolhidas = [...v]; desenharClasses(); } };
