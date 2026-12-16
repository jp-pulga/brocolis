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
const NIVEL_MAX = 4;   // nível máximo de uma arma
const MAX_PRAGAS = 160; // limite de pragas vivas, para o jogo não pesar

// ---------- modo infinito ----------
// Depois da Rainha dá para seguir: as ondas passam a ser geradas, cada vez mais duras.
// A cada 5 ondas a Rainha volta (mais forte); no meio do caminho há hordas e elites.
const ondasInfinitas = new Map();
function ondaInfinita(n) {
  if (ondasInfinitas.has(n)) return ondasInfinitas.get(n);
  const k = n - ONDA_FINAL; // 1, 2, 3...
  const ciclo = k % 5;
  const especial = ciclo === 0 ? 'rainha' : ciclo === 2 ? 'horda'
    : ciclo === 4 ? (k % 10 === 4 ? 'elite:lesmona' : 'elite:besourao') : undefined;
  const rainha = especial === 'rainha';
  const info = {
    dur: rainha ? 90 : 60, ritmo: Math.max(0.5, (rainha ? 1.2 : 0.9) - 0.02 * k), grupo: [3, 6],
    mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 2, vespa: 2 },
    vida: 6.0 * Math.pow(1.18, k), max: Math.min(MAX_PRAGAS, (rainha ? 70 : 90) + 4 * k), especial,
  };
  ondasInfinitas.set(n, info);
  return info;
}

// ---------- níveis de Perigo ----------
// Multiplicadores sobre as pragas. Cada nível é liberado ao vencer o anterior.
// ritmo < 1: os grupos nascem mais depressa · elite: vida extra das elites · rainhas: quantas vêm na onda final
const PERIGOS = [
  { vida: 1,    dano: 1,    vel: 1,    ritmo: 1 },
  { vida: 1.15, dano: 1.1,  vel: 1,    ritmo: 1 },
  { vida: 1.3,  dano: 1.2,  vel: 1,    ritmo: 0.92 },
  { vida: 1.45, dano: 1.3,  vel: 1.05, ritmo: 0.88, elite: 1.5 },
  { vida: 1.65, dano: 1.45, vel: 1.08, ritmo: 0.84, elite: 1.75 },
  { vida: 1.9,  dano: 1.6,  vel: 1.1,  ritmo: 0.8,  elite: 2, rainhas: 2 },
];
function descPerigo(n) {
  const p = PERIGOS[n];
  if (n === 0) return 'A horta como ela é.';
  const pct = (v) => `+${Math.round((v - 1) * 100)}%`;
  const partes = [`Pragas com ${pct(p.vida)} de vida e ${pct(p.dano)} de dano`];
  if (p.vel > 1) partes.push(`${pct(p.vel)} de velocidade`);
  if (p.ritmo < 1) partes.push(`nascem ${Math.round((1 / p.ritmo - 1) * 100)}% mais depressa`);
  if (p.elite) partes.push(`elites com ${pct(p.elite)} de vida`);
  if (p.rainhas > 1) partes.push(`${p.rainhas} Rainhas na onda final`);
  return partes.join(' · ') + '.';
}

const $ = (id) => document.getElementById(id);
const canvas = $('jogo');
const ctx = canvas.getContext('2d');

// ---------- utilidades ----------
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const escolher = (lista) => lista[Math.floor(Math.random() * lista.length)];
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- progresso salvo (localStorage) ----------
// perigoMax: maior Perigo liberado · perigo e classes: a última escolha da tela inicial
// conquistas: { id: true } · pragas: total eliminado em todas as partidas
// recordes: por classe (ou 'nenhuma'): { onda, vitorias, perigo (maior vencido, -1 = nenhum) }
const CHAVE_SAVE = 'brocolator-progresso';
function saveVazio() { return { v: 1, perigoMax: 0, perigo: 0, classes: [], conquistas: {}, pragas: 0, recordes: {} }; }
function carregarSave() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_SAVE));
    if (s && s.v === 1) {
      // só aproveita o campo que tem o tipo certo; o resto volta ao padrão
      const o = saveVazio();
      const objeto = (v) => v && typeof v === 'object' && !Array.isArray(v);
      const inteiro = (v) => Number.isFinite(v) && v >= 0;
      if (inteiro(s.perigoMax)) o.perigoMax = Math.min(PERIGOS.length - 1, Math.floor(s.perigoMax));
      if (inteiro(s.perigo)) o.perigo = Math.floor(s.perigo);
      if (Arte.cenarios.includes(s.ultimoCenario)) o.ultimoCenario = s.ultimoCenario;
      if (inteiro(s.pragas)) o.pragas = Math.floor(s.pragas);
      if (Array.isArray(s.classes)) o.classes = s.classes.filter((c) => typeof c === 'string');
      if (objeto(s.conquistas)) o.conquistas = s.conquistas;
      if (objeto(s.recordes)) {
        for (const [k, r] of Object.entries(s.recordes)) {
          if (objeto(r) && inteiro(r.onda)) o.recordes[k] = { onda: r.onda, vitorias: inteiro(r.vitorias) ? r.vitorias : 0, perigo: Number.isFinite(r.perigo) ? r.perigo : -1 };
        }
      }
      return o;
    }
  } catch { /* sem storage ou dado estragado: começa do zero */ }
  return saveVazio();
}
function gravarSave() {
  try { localStorage.setItem(CHAVE_SAVE, JSON.stringify(save)); } catch { /* sem storage */ }
}
let save = carregarSave();

// ---------- conquistas ----------
// Cada conquista libera uma classe, uma arma ou um item. O que não está aqui já começa liberado.
const CONQUISTAS = [
  { id: 'onda10',     nome: 'Calo na mão',        desc: 'Chegue à onda 10.',                               libera: { tipo: 'classe', id: 'capinador' } },
  { id: 'vitoria',    nome: 'Horta salva',        desc: 'Derrote a Lagarta-Rainha.',                       libera: { tipo: 'classe', id: 'feirante' } },
  { id: 'elite',      nome: 'Caça grande',        desc: 'Derrote uma elite.',                              libera: { tipo: 'arma', id: 'nabo' } },
  { id: 'pragas500',  nome: 'Dedetizador',        desc: 'Elimine 500 pragas, somando as partidas.',        libera: { tipo: 'arma', id: 'foice' } },
  { id: 'poupador',   nome: 'Pé-de-meia',         desc: 'Tenha 150 sementes guardadas.',                   libera: { tipo: 'item', id: 'composteira' } },
  { id: 'arsenal',    nome: 'Arsenal completo',   desc: 'Tenha 6 armas ao mesmo tempo.',                   libera: { tipo: 'item', id: 'agulha' } },
  { id: 'conjunto4',  nome: 'Tudo combinando',    desc: 'Tenha 4 armas da mesma classe.',                  libera: { tipo: 'item', id: 'fermento' } },
  { id: 'perigo1',    nome: 'Gosto pelo risco',   desc: 'Vença no Perigo 1 ou maior.',                     libera: { tipo: 'item', id: 'molho' } },
  { id: 'perigo3',    nome: 'Casca dura',         desc: 'Vença no Perigo 3 ou maior.',                     libera: { tipo: 'item', id: 'coroa' } },
  { id: 'infinito20', nome: 'Sem hora para parar', desc: 'Chegue à onda 20 no modo infinito.',             libera: { tipo: 'item', id: 'minhocario' } },
];
function liberado(tipo, id) {
  const c = CONQUISTAS.find((c) => c.libera.tipo === tipo && c.libera.id === id);
  return !c || !!save.conquistas[c.id];
}
function nomeLiberado({ tipo, id }) {
  if (tipo === 'classe') return 'Classe ' + CLASSES[id].nome;
  if (tipo === 'arma') return 'Arma ' + ARMAS[id].nome;
  return 'Item ' + ITENS.find((i) => i.id === id).nome;
}
function conquistar(id) {
  if (save.conquistas[id]) return;
  const c = CONQUISTAS.find((c) => c.id === id);
  save.conquistas[id] = true;
  gravarSave();
  Som.tocar('conquista');
  // aviso no canto da tela
  const el = document.createElement('div');
  el.className = 'aviso-conquista';
  const img = document.createElement('img');
  img.src = Arte.url('trofeu'); img.alt = '';
  const txt = document.createElement('div');
  const t = document.createElement('b'); t.textContent = c.nome;
  const d = document.createElement('span'); d.textContent = 'Liberou: ' + nomeLiberado(c.libera);
  txt.append(t, d);
  el.append(img, txt);
  $('avisos').appendChild(el);
  setTimeout(() => el.remove(), 5000);
}

// ---------- atributos ----------
const NOMES_ATRIB = {
  vidaMax: 'Vida máx.', regen: 'Regeneração', dano: 'Dano %', velAtaque: 'Vel. ataque %',
  velocidade: 'Velocidade %', alcance: 'Alcance', armadura: 'Armadura', critico: 'Crítico %',
  coleta: 'Coleta', sorte: 'Sorte', rouboVida: 'Roubo de vida %', engenho: 'Engenho %',
};

function atributosIniciais() {
  return { vidaMax: 12, regen: 0, dano: 0, velAtaque: 0, velocidade: 0, alcance: 0,
    armadura: 0, critico: 5, coleta: 0, sorte: 0, rouboVida: 0, engenho: 0 };
}

// ---------- armas ----------
// tipo: 'tiro' (projétil), 'leque' (vários projéteis), 'aura' (dano em volta), 'bomba' (explode),
// 'golpe' (corpo a corpo: acerta todas as pragas dentro de um arco na frente; `arco` em radianos,
// `empurrao` = força com que arremessa). O alcance do golpe cresce só com metade do atributo Alcance.
const ARMAS = {
  enxada:   { nome: 'Enxada',              tipo: 'golpe', dano: 9,  cd: 0.85, alcance: 115, arco: 1.5, preco: 16,
    classes: ['lamina', 'raiz'], desc: 'Corpo a corpo: golpe em arco que acerta tudo na frente.' },
  foice:    { nome: 'Foice de Colheita',   tipo: 'golpe', dano: 6,  cd: 1.0,  alcance: 120, arco: 2.8, preco: 22,
    classes: ['lamina', 'grao'], desc: 'Corpo a corpo: varre quase meia-volta em torno de você.' },
  nabo:     { nome: 'Porrete de Nabo',     tipo: 'golpe', dano: 17, cd: 1.5,  alcance: 95,  arco: 1.1, empurrao: 420, preco: 24,
    classes: ['lamina', 'estouro'], desc: 'Corpo a corpo: pancada forte que arremessa as pragas.' },
  ervilha:  { nome: 'Atirador de Ervilha', tipo: 'tiro',  dano: 5,  cd: 0.75, alcance: 330, vel: 620, cor: '#8fd14f', raio: 5, preco: 15,
    classes: ['grao'], desc: 'Dispara ervilhas no inimigo mais próximo.' },
  cenoura:  { nome: 'Lança de Cenoura',    tipo: 'tiro',  dano: 9,  cd: 0.95, alcance: 160, vel: 900, cor: '#ff8c2a', raio: 6, preco: 18, perfura: 1,
    classes: ['raiz', 'perfurante'], desc: 'Estocada curta e forte. Perfura 1 inimigo.' },
  pimenta:  { nome: 'Pimenta Ardida',      tipo: 'tiro',  dano: 6,  cd: 1.15, alcance: 300, vel: 520, cor: '#e8322a', raio: 7, preco: 22, perfura: 3,
    classes: ['tempero', 'perfurante'], desc: 'Atravessa até 3 inimigos.' },
  milho:    { nome: 'Pipoqueira',          tipo: 'leque', dano: 3,  cd: 1.2,  alcance: 260, vel: 560, cor: '#ffe066', raio: 4, preco: 20, qtd: 4, abertura: 0.6,
    classes: ['grao', 'estouro'], desc: 'Leque de 4 pipocas. Ótima de perto.' },
  alho:     { nome: 'Bafo de Alho',        tipo: 'aura',  dano: 3,  cd: 0.5,  alcance: 85,  cor: 'rgba(240,240,210,.18)', preco: 20,
    classes: ['raiz', 'tempero'], desc: 'Fere tudo que chegar perto.' },
  abobora:  { nome: 'Abóbora Explosiva',   tipo: 'bomba', dano: 12, cd: 1.9,  alcance: 340, vel: 380, cor: '#ff9d1c', raio: 9, preco: 28, explosao: 70,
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
  lamina:     { nome: 'Lâmina',     cor: '#f4f4f4', atrib: 'rouboVida', bonus: [1, 2, 3, 4, 5] },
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
    if (qtd >= 4) conquistar('conjunto4');
  }
  if (jogo.armas.length >= MAX_ARMAS) conquistar('arsenal');
  for (const [k, v] of Object.entries(jogo.conjuntos)) jogo.atrib[k] += v;
}

// ---------- classes do Brocolator ----------
// O jogador combina quantas quiser na tela inicial: os efeitos somam, a arma inicial é a da
// primeira classe escolhida e cada classe além da primeira encarece a feira.
const CLASSES = {
  jardineiro: { nome: 'Jardineiro', arma: 'ervilha', efeito: { vidaMax: 4, regen: 2, dano: -10 } },
  ceifador:   { nome: 'Ceifador',   arma: 'cenoura', efeito: { dano: 20, critico: 5, vidaMax: -4 } },
  semeador:   { nome: 'Semeador',   arma: 'milho',   efeito: { velAtaque: 20, alcance: -40 } },
  guardiao:   { nome: 'Guardião',   arma: 'alho',    efeito: { armadura: 3, vidaMax: 3, velocidade: -10 } },
  catador:    { nome: 'Catador',    arma: 'ervilha', efeito: { coleta: 60, sorte: 15, velAtaque: -10 } },
  pimenteiro: { nome: 'Pimenteiro', arma: 'pimenta', efeito: { rouboVida: 4, dano: 10, vidaMax: -3 } },
  artilheiro: { nome: 'Artilheiro', arma: 'abobora', efeito: { alcance: 60, critico: 8, velAtaque: -12 } },
  // `item`: estrutura com que a classe começa (veja ITENS)
  inventor:   { nome: 'Inventor',   arma: 'ervilha', efeito: { engenho: 30, dano: -15 }, item: 'girassol' },
  // liberadas por conquista (veja CONQUISTAS). `precos`: muda os preços da feira (−0.10 = 10% mais barata)
  capinador:  { nome: 'Capinador',  arma: 'enxada',  efeito: { rouboVida: 3, armadura: 1, alcance: -30 } },
  feirante:   { nome: 'Feirante',   arma: 'ervilha', efeito: { sorte: 20, vidaMax: 2, dano: -8 }, precos: -0.10 },
};
const ARMA_PADRAO = 'ervilha';
const PRECO_POR_CLASSE_EXTRA = 0.10;
// ids na ordem em que foram escolhidas; vale para a próxima partida e fica salvo
let classesEscolhidas = save.classes.filter((id) => CLASSES[id] && liberado('classe', id));
let perigoEscolhido = clamp(save.perigo | 0, 0, Math.min(save.perigoMax, PERIGOS.length - 1));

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
function acrescimoPreco(classes) {
  return PRECO_POR_CLASSE_EXTRA * Math.max(0, classes.length - 1)
    + classes.reduce((s, id) => s + (CLASSES[id].precos || 0), 0);
}

function novaArma(id, nivel = 1) {
  return { id, nivel, recarga: rand(0, 0.4), angulo: 0, golpe: 0 };
}

// ---------- raridade ----------
// Vale para os itens da feira, as melhorias de nível e o nível das armas oferecidas (I a IV).
// A chance de sair coisa melhor cresce com a onda e com a Sorte.
const RARIDADES = [null,
  { nome: 'Comum',    cor: '#94b0c2' },
  { nome: 'Incomum',  cor: '#41a6f6' },
  { nome: 'Raro',     cor: '#c9b0ff' },
  { nome: 'Lendário', cor: '#ef7d57' },
];
const MULT_EFEITO = [0, 1, 1.5, 2.25, 3.5];   // efeito de um item de atributo em cada raridade
const MULT_PRECO = [0, 1, 1.8, 3, 5];         // preço desse item
const MULT_NIVEL = [0, 1, 1.5, 2, 3];         // efeito de uma melhoria de nível
const MULT_PRECO_ARMA = [0, 1, 2, 3.5, 6];    // preço de uma arma de nível I a IV
function chancesRaridade(onda, sorte) {
  const f = Math.max(0.2, 1 + sorte / 100);
  const p4 = Math.min(0.08, Math.max(0, (onda - 8) * 0.008) * f);
  const p3 = Math.min(0.25, Math.max(0, (onda - 3) * 0.02) * f);
  const p2 = Math.min(0.6, (0.05 + onda * 0.04) * f);
  return [0, Math.max(0, 1 - p2 - p3 - p4), p2, p3, p4];
}
function sortearRaridade(onda = jogo.onda, sorte = jogo.atrib.sorte) {
  const p = chancesRaridade(onda, sorte);
  let r = Math.random();
  for (let i = 4; i > 1; i--) { if (r < p[i]) return i; r -= p[i]; }
  return 1;
}
// multiplica um efeito sem deixar nenhum valor virar zero
function escalarEfeito(efeito, mult) {
  const o = {};
  for (const [k, v] of Object.entries(efeito)) o[k] = Math.sign(v) * Math.max(1, Math.round(Math.abs(v) * mult));
  return o;
}
function descEfeito(efeito) { return Object.entries(efeito).map(([k, v]) => fmtEfeito(k, v)).join(', '); }
function danoArma(arma) {
  const base = ARMAS[arma.id].dano * (1 + 0.6 * (arma.nivel - 1));
  return base * (1 + jogo.atrib.dano / 100);
}

// ---------- itens passivos ----------
// Itens de atributo: saem em qualquer raridade, que multiplica o efeito (MULT_EFEITO) e o preço (MULT_PRECO).
// Itens únicos (`unico`): têm uma regra própria (campo `desc`, tratada no código por tem('id')),
// raridade fixa `r` e só dá para ter um de cada.
// Estruturas (`estrutura`): cada uma comprada é montada na arena no começo de cada onda e trabalha sozinha.
// tipo: 'torre' (sentinela que atira), 'mina' (enterra minas perto do Brocolator), 'voador' (persegue as pragas),
// 'cura' (cura quem fica por perto) e 'horta' (brota tomatinhos). A raridade multiplica o dano (ou a cura, ou o ritmo)
// e o atributo Engenho multiplica o dano. Estrutura não dá crítico nem rouba vida.
const ITENS = [
  { id: 'adubo',     nome: 'Adubo Orgânico',   preco: 14, efeito: { vidaMax: 4 } },
  { id: 'regador',   nome: 'Regador',          preco: 16, efeito: { regen: 2 } },
  { id: 'sol',       nome: 'Raio de Sol',      preco: 18, efeito: { dano: 12 } },
  { id: 'chuva',     nome: 'Chuva de Verão',   preco: 18, efeito: { velAtaque: 12 } },
  { id: 'botas',     nome: 'Botas de Lama',    preco: 15, efeito: { velocidade: 8 } },
  { id: 'luneta',    nome: 'Luneta do Caseiro',preco: 15, efeito: { alcance: 45 } },
  { id: 'espantalho',nome: 'Espantalho',       preco: 17, efeito: { armadura: 2 } },
  { id: 'joaninha',  nome: 'Joaninha da Sorte',preco: 14, efeito: { sorte: 10, critico: 3 } },
  { id: 'ima',       nome: 'Ímã de Sementes',  preco: 12, efeito: { coleta: 50 } },
  { id: 'faca',      nome: 'Faca de Poda',     preco: 20, efeito: { critico: 8, dano: 5 } },
  { id: 'cogumelo',  nome: 'Cogumelo Suspeito',preco: 22, efeito: { dano: 25, vidaMax: -3 } },
  { id: 'minhoca',   nome: 'Minhoca Vampira',  preco: 24, efeito: { rouboVida: 4 } },
  { id: 'ferramentas', nome: 'Caixa de Ferramentas', preco: 16, efeito: { engenho: 15 } },
  { id: 'almanaque', nome: 'Almanaque da Horta', preco: 20, efeito: { engenho: 25, dano: -8 } },
  // estruturas: veja a seção "estruturas" logo abaixo
  { id: 'girassol',  nome: 'Sentinela Girassol', preco: 20, desc: 'Sentinela que atira sementes na praga mais próxima: {v} de dano.',
    estrutura: { tipo: 'torre', dano: 4, cd: 0.9, alcance: 320, vel: 560, raio: 4, tiro: 'girassol' } },
  { id: 'ardida',    nome: 'Sentinela Ardida',   preco: 22, desc: 'Sentinela que cospe pimenta e atravessa 3 pragas: {v} de dano.',
    estrutura: { tipo: 'torre', dano: 5, cd: 1.5, alcance: 280, vel: 480, raio: 7, perfura: 3, tiro: 'pimenta' } },
  { id: 'morteiro',  nome: 'Morteiro de Abóbora', preco: 26, desc: 'Sentinela que lança abóboras que explodem: {v} de dano em área.',
    estrutura: { tipo: 'torre', dano: 10, cd: 2.6, alcance: 380, vel: 360, raio: 9, explosao: 65, tiro: 'abobora' } },
  { id: 'batata',    nome: 'Batata Enterrada',   preco: 18, desc: 'Enterra uma mina perto de você a cada 7 s (até 5): {v} de dano em área.',
    estrutura: { tipo: 'mina', dano: 14, cd: 7, explosao: 80, max: 5 } },
  { id: 'abelha',    nome: 'Abelha de Guarda',   preco: 24, desc: 'Voa atrás das pragas e ferroa: {v} de dano.',
    estrutura: { tipo: 'voador', dano: 4, cd: 0.5, vel: 300 } },
  { id: 'hortela',   nome: 'Pé de Hortelã',      preco: 22, desc: 'Cura {v} de vida a cada 3 s enquanto você estiver por perto.',
    estrutura: { tipo: 'cura', cura: 1, cd: 3, alcance: 140 } },
  { id: 'canteiro',  nome: 'Canteiro de Tomate', preco: 24, desc: 'Brota um tomatinho a cada {v} s.',
    estrutura: { tipo: 'horta', cd: 16 } },
  // únicos
  { id: 'tomateiro',   nome: 'Pé de Tomate',      preco: 20, r: 2, unico: true, desc: 'Tomatinhos caem 3× mais e curam o dobro.' },
  { id: 'trevo',       nome: 'Trevo de 4 Folhas', preco: 22, r: 2, unico: true, efeito: { sorte: 5 }, desc: 'A primeira troca de cada feira é grátis.' },
  { id: 'fermento',    nome: 'Fermento',          preco: 24, r: 2, unico: true, desc: 'Explosões 35% maiores.' },
  { id: 'composteira', nome: 'Composteira',       preco: 26, r: 2, unico: true, desc: 'No fim da onda, rende 10% das sementes guardadas (até 15).' },
  { id: 'casca',       nome: 'Casca Grossa',      preco: 28, r: 3, unico: true, desc: 'Ignora o primeiro golpe de cada onda.' },
  { id: 'cupom',       nome: 'Cupom da Feira',    preco: 30, r: 3, unico: true, desc: 'Tudo na feira custa 12% menos.' },
  { id: 'coroa',       nome: 'Coroa de Espinhos', preco: 30, r: 3, unico: true, desc: 'Praga que encostar em você leva 10 de dano (cresce com Dano %).' },
  { id: 'agulha',      nome: 'Agulha de Cacto',   preco: 34, r: 3, unico: true, desc: 'Todo projétil perfura +1 praga.' },
  { id: 'molho',       nome: 'Molho Ardido',      preco: 38, r: 4, unico: true, desc: 'Críticos causam ×3 em vez de ×2.' },
  { id: 'minhocario',  nome: 'Minhocário',        preco: 40, r: 4, unico: true, desc: '+3% Dano a cada onda vencida.' },
];
const itemPorId = (id) => ITENS.find((i) => i.id === id);
// o jogador tem o item único?
function tem(id) { return !!jogo.esp[id]; }
// efeito e descrição de um item na raridade r (os únicos ignoram r)
function efeitoItem(item, r) { return item.unico || !item.efeito ? (item.efeito || {}) : escalarEfeito(item.efeito, MULT_EFEITO[r]); }
function danoEstrutura(def, r) { return def.dano * MULT_EFEITO[r] * (1 + jogo.atrib.engenho / 100); }
function curaEstrutura(def, r) { return Math.max(1, Math.round(def.cura * MULT_EFEITO[r])); }
function ritmoHorta(def, r) { return def.cd / MULT_EFEITO[r]; }
function descItem(item, r) {
  if (item.estrutura) {
    const d = item.estrutura;
    const v = d.tipo === 'cura' ? curaEstrutura(d, r) : d.tipo === 'horta' ? Math.round(ritmoHorta(d, r)) : Math.max(1, Math.round(danoEstrutura(d, r)));
    return item.desc.replace('{v}', v) + (d.dano ? ' Cresce com Engenho.' : '');
  }
  const ef = descEfeito(efeitoItem(item, r));
  return item.unico ? (ef ? ef + '. ' : '') + item.desc : ef;
}

function tipoItem(item) { return item.unico ? 'Item único' : item.estrutura ? 'Estrutura' : 'Item'; }

const MELHORIAS_NIVEL = [
  { icone: 'vida', efeito: { vidaMax: 3 } },
  { icone: 'gota', efeito: { regen: 2 } },
  { icone: 'forca', efeito: { dano: 8 } },
  { icone: 'raio', efeito: { velAtaque: 8 } },
  { icone: 'tenis', efeito: { velocidade: 5 } },
  { icone: 'alvo', efeito: { alcance: 30 } },
  { icone: 'escudo', efeito: { armadura: 1 } },
  { icone: 'impacto', efeito: { critico: 5 } },
  { icone: 'item_trevo', efeito: { sorte: 8 } },
  { icone: 'sangue', efeito: { rouboVida: 2 } },
  { icone: 'item_ferramentas', efeito: { engenho: 8 } },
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
  const opcoes = Arte.cenarios.filter(id => id !== save.ultimoCenario);
  const cenario = opcoes[Math.floor(Math.random() * opcoes.length)];
  save.ultimoCenario = cenario;
  gravarSave();
  chaoImg = null;
  jogo = {
    cenario,
    sementeTerreno: 1 + Math.floor(Math.random() * 2147483646),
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
    perigo: perigoEscolhido,
    infinito: false, // passou da Rainha e seguiu jogando
    armas: [novaArma(armaInicial())],
    esp: {},        // itens únicos que o jogador tem: { id: true }
    cascaPronta: false,
    golpes: [],     // arcos dos golpes corpo a corpo (só desenho)
    abates: 0,
    conjuntos: {},  // bônus dos conjuntos de armas já somados em atrib
    itens: [],
    estruturas: [], // montadas a cada onda a partir dos itens (veja montarEstruturas)
    minas: [],
    inimigos: [],
    avisos: [],     // marcas de onde uma praga vai nascer
    tiros: [],      // projéteis do jogador
    tirosInimigos: [],
    gotas: [],      // sementes no chão
    numeros: [],    // números de dano flutuantes
    particulas: [],
    timerSpawn: 1.2,
    hordas: [],
    eliteNasceu: false,
    anuncio: null,
    timerRegen: 0,
    chefeNasceu: false,
    loja: [],
    notaLoja: '',
    custoRerolar: 2,
    trocaGratis: false,
    opcoesNivel: [],
    custoRerolarNivel: 1,
    tremor: 0,
  };
  for (const id of jogo.classes) {
    aplicarEfeito(CLASSES[id].efeito);
    if (CLASSES[id].item) jogo.itens.push({ id: CLASSES[id].item, r: 1 });
  }
  recalcularConjuntos();
  jogo.jogador.vida = jogo.atrib.vidaMax;
  montarEstruturas();
}

function duracaoDaOnda(n) { return ondaInfo(n).dur; }
function ondaInfo(n) { return n <= ONDAS.length ? ONDAS[n - 1] : ondaInfinita(n); }
function ondaDeRainha(n = jogo.onda) { return ondaInfo(n).especial === 'rainha'; }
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
const TELAS = ['tela-inicio', 'tela-conquistas', 'tela-nivel', 'tela-loja', 'tela-pausa', 'tela-fim', 'tela-som'];
function mostrar(id) {
  soltarManche();
  document.body.classList.remove('na-onda');
  TELAS.forEach((t) => $(t).classList.toggle('oculta', t !== id));
}
function esconderTelas() {
  TELAS.forEach((t) => $(t).classList.add('oculta'));
  document.activeElement?.blur?.(); // senão as setas seguem mexendo num controle de volume durante a onda
  document.body.classList.add('na-onda');
  $('btn-som').classList.toggle('mudo', Som.mudo);
}
function continuar() { jogo.estado = 'jogando'; esconderTelas(); Som.iniciar(); Som.abafar(false); Som.musica(true, { rainha: ondaDeRainha() }); }
function comecar() { Som.iniciar(); novoJogo(); anunciarOnda(); esconderTelas(); Som.musica(false); Som.proximaFaixa(); Som.abafar(false); Som.musica(true); Som.tocar('inicioOnda'); }

$('btn-jogar').onclick = comecar;
$('btn-reiniciar').onclick = comecar;
$('btn-classes').onclick = () => { jogo = null; desenharClasses(); mostrar('tela-inicio'); };
$('btn-continuar').onclick = continuar;
$('btn-proxima').onclick = proximaOnda;
$('btn-infinito').onclick = () => { jogo.infinito = true; entreOndas(); };
$('btn-conquistas').onclick = () => { desenharConquistas(); mostrar('tela-conquistas'); };
$('btn-voltar').onclick = () => { desenharClasses(); mostrar('tela-inicio'); };
$('btn-som-config').onclick = () => { Som.iniciar(); mostrar('tela-som'); };
$('btn-voltar-som').onclick = () => mostrar('tela-inicio');

// ---------- volume da música e dos efeitos ----------
// Os controles da pausa e da tela Som são cópias: mexer num atualiza o outro.
const controlesVolume = [...document.querySelectorAll('.volume input')];
function mostrarVolume(input) {
  const pct = Math.round(Som.volume(input.dataset.canal) * 100);
  input.value = pct;
  input.style.setProperty('--p', `${pct}%`);
  const linha = input.closest('.volume');
  linha.querySelector('.valor').textContent = pct ? `${pct}%` : 'OFF';
  linha.classList.toggle('zerado', !pct);
}
controlesVolume.forEach((input) => {
  mostrarVolume(input);
  input.addEventListener('input', () => {
    Som.iniciar();
    Som.volume(input.dataset.canal, input.value / 100);
    controlesVolume.filter((i) => i.dataset.canal === input.dataset.canal).forEach(mostrarVolume);
  });
  // ao soltar o de efeitos, um som de amostra para ouvir o novo volume
  input.addEventListener('change', () => { if (input.dataset.canal === 'efeitos') Som.tocar('coleta'); });
});
$('btn-apagar').onclick = () => {
  if (!confirm('Apagar conquistas, recordes e níveis de Perigo liberados?')) return;
  save = saveVazio();
  gravarSave();
  classesEscolhidas = [];
  perigoEscolhido = 0;
  desenharConquistas();
};
function custoTroca() { return jogo.trocaGratis ? 0 : jogo.custoRerolar; }
$('btn-rerolar').onclick = () => {
  const custo = custoTroca();
  if (jogo.sementes < custo) return Som.tocar('negado');
  Som.tocar('trocar');
  jogo.sementes -= custo;
  if (jogo.trocaGratis) jogo.trocaGratis = false;
  else jogo.custoRerolar += 1 + Math.floor(jogo.onda / 3);
  gerarLoja();
  desenharLoja();
};
$('btn-rerolar-nivel').onclick = () => {
  if (jogo.sementes < jogo.custoRerolarNivel) return Som.tocar('negado');
  Som.tocar('trocar');
  jogo.sementes -= jogo.custoRerolarNivel;
  jogo.custoRerolarNivel += 1 + Math.floor(jogo.onda / 3);
  gerarOpcoesNivel();
  desenharNivel();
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
  jogo.golpes = [];
  gravarSave(); // o total de pragas eliminadas

  if (jogo.onda === ONDA_FINAL && !jogo.infinito) return fim(true);
  entreOndas();
}

// o que acontece entre uma onda e a próxima: itens de fim de onda, melhorias de nível e a feira
function entreOndas() {
  jogo.notaLoja = '';
  if (tem('composteira')) {
    const juros = Math.min(15, Math.floor(jogo.sementes * 0.1));
    if (juros > 0) { somarSementes(juros); jogo.notaLoja = `Composteira: +${juros} sementes`; }
  }
  if (tem('minhocario')) aplicarEfeito({ dano: 3 });
  jogo.jogador.vida = jogo.atrib.vidaMax;
  jogo.custoRerolarNivel = 1 + Math.ceil(jogo.onda / 3);
  if (jogo.niveisPendentes > 0) abrirNivel(); else abrirLoja();
}

function gerarOpcoesNivel() {
  jogo.opcoesNivel = [...MELHORIAS_NIVEL].sort(() => Math.random() - 0.5).slice(0, 4).map((op) => {
    const r = sortearRaridade();
    return { icone: op.icone, r, efeito: escalarEfeito(op.efeito, MULT_NIVEL[r]) };
  });
}

function abrirNivel() {
  jogo.estado = 'nivel';
  Som.abafar(true);
  gerarOpcoesNivel();
  desenharNivel();
  mostrar('tela-nivel');
}

function desenharNivel() {
  $('niveis-pendentes').textContent = jogo.niveisPendentes > 1 ? `(×${jogo.niveisPendentes})` : '';
  $('nivel-sementes').textContent = jogo.sementes;
  $('custo-rerolar-nivel').textContent = jogo.custoRerolarNivel;
  $('btn-rerolar-nivel').disabled = jogo.sementes < jogo.custoRerolarNivel;
  const box = $('opcoes-nivel');
  box.innerHTML = '';
  for (const op of jogo.opcoesNivel) {
    const c = carta(Arte.url(op.icone), descEfeito(op.efeito), '', 'Melhoria');
    pintarRaridade(c, op.r);
    c.classList.add('clicavel');
    c.onclick = () => {
      Som.tocar('clique');
      aplicarEfeito(op.efeito);
      jogo.niveisPendentes--;
      if (jogo.niveisPendentes > 0) abrirNivel(); else abrirLoja();
    };
    box.appendChild(c);
  }
}

function precoNaOnda(base) {
  return Math.max(1, Math.round(base * (1 + 0.12 * (jogo.onda - 1)) * (1 + acrescimoPreco(jogo.classes)) * (tem('cupom') ? 0.88 : 1)));
}

// Completa a feira até 4 ofertas. As travadas (e ainda não compradas) ficam onde estão.
function precoOferta(o) {
  if (o.tipo === 'arma') return precoNaOnda(ARMAS[o.id].preco * MULT_PRECO_ARMA[o.nivel]);
  const item = itemPorId(o.id);
  return precoNaOnda(item.preco * (item.unico ? 1 : MULT_PRECO[o.r]));
}
// o preço acompanha a onda e os descontos, inclusive o das ofertas travadas em feiras anteriores
function reprecificarLoja() { for (const o of jogo.loja) if (!o.comprado) o.preco = precoOferta(o); }
function gerarLoja() {
  jogo.loja = jogo.loja.filter((o) => o.travado && !o.comprado);
  reprecificarLoja();
  const jaNaLoja = (tipo, id) => jogo.loja.some((o) => o.tipo === tipo && o.id === id);
  const armas = Object.keys(ARMAS).filter((id) => liberado('arma', id));
  for (let tentativas = 0; jogo.loja.length < 4 && tentativas < 200; tentativas++) {
    // nas primeiras ondas a feira sempre traz pelo menos uma arma
    const forcarArma = jogo.onda <= 3 && !jogo.loja.some((o) => o.tipo === 'arma');
    if (forcarArma || Math.random() < 0.45) {
      const id = escolher(armas);
      if (jaNaLoja('arma', id)) continue;
      const nivel = Math.min(NIVEL_MAX, sortearRaridade());
      const o = { tipo: 'arma', id, nivel, comprado: false, travado: false };
      o.preco = precoOferta(o);
      jogo.loja.push(o);
    } else {
      const r = sortearRaridade();
      // itens de atributo saem em qualquer raridade; os únicos, só na deles, e um de cada
      const opcoes = ITENS.filter((i) => liberado('item', i.id) && (i.unico ? i.r === r && !tem(i.id) : true));
      const item = escolher(opcoes);
      if (jaNaLoja('item', item.id)) continue;
      const o = { tipo: 'item', id: item.id, r, comprado: false, travado: false };
      o.preco = precoOferta(o);
      jogo.loja.push(o);
    }
  }
}

function abrirLoja() {
  jogo.estado = 'loja';
  Som.abafar(true);
  jogo.custoRerolar = 1 + Math.ceil(jogo.onda / 2);
  jogo.trocaGratis = tem('trevo');
  gerarLoja();
  desenharLoja();
  mostrar('tela-loja');
}

// Com espaço livre a arma entra; com os espaços cheios, só se puder juntar com uma igual do mesmo nível.
function armaParaJuntar(id, nivel, fora = null) {
  return nivel < NIVEL_MAX ? jogo.armas.find((a) => a !== fora && a.id === id && a.nivel === nivel) : undefined;
}
function podeComprarArma(of) {
  return jogo.armas.length < MAX_ARMAS || !!armaParaJuntar(of.id, of.nivel);
}

function comprar(oferta) {
  if (oferta.comprado || jogo.sementes < oferta.preco) return Som.tocar('negado');
  if (oferta.tipo === 'arma') {
    if (!podeComprarArma(oferta)) return Som.tocar('negado');
    if (jogo.armas.length < MAX_ARMAS) jogo.armas.push(novaArma(oferta.id, oferta.nivel));
    else armaParaJuntar(oferta.id, oferta.nivel).nivel++;
    recalcularConjuntos();
  } else {
    const item = itemPorId(oferta.id);
    if (item.unico && tem(item.id)) return Som.tocar('negado');
    aplicarEfeito(efeitoItem(item, oferta.r));
    jogo.itens.push({ id: item.id, r: oferta.r });
    if (item.unico) {
      jogo.esp[item.id] = true;
      if (item.id === 'casca') jogo.cascaPronta = true;
      if (item.id === 'trevo') jogo.trocaGratis = true;
    }
  }
  jogo.sementes -= oferta.preco;
  oferta.comprado = true;
  oferta.travado = false;
  if (oferta.id === 'cupom') reprecificarLoja(); // o desconto já vale para o que está na mesa
  Som.tocar('comprar');
  desenharLoja();
}

function travar(oferta) {
  if (oferta.comprado) return;
  oferta.travado = !oferta.travado;
  Som.tocar('travar');
  desenharLoja();
}

// junta duas armas iguais do mesmo nível numa só, um nível acima (libera um espaço)
function juntarArma(arma) {
  const outra = armaParaJuntar(arma.id, arma.nivel, arma);
  if (!outra) return Som.tocar('negado');
  jogo.armas.splice(jogo.armas.indexOf(outra), 1);
  arma.nivel++;
  recalcularConjuntos();
  Som.tocar('juntar');
  desenharLoja();
}

function valorVenda(arma) { return Math.max(1, Math.round(ARMAS[arma.id].preco * MULT_PRECO_ARMA[arma.nivel] * 0.35)); }
function venderArma(arma) {
  if (jogo.armas.length <= 1) return Som.tocar('negado'); // não dá para ficar desarmado
  somarSementes(valorVenda(arma));
  jogo.armas.splice(jogo.armas.indexOf(arma), 1);
  recalcularConjuntos();
  Som.tocar('vender');
  desenharLoja();
}

// borda e rótulo de uma carta na cor da raridade
function pintarRaridade(c, r) {
  c.style.borderColor = RARIDADES[r].cor;
  const t = c.querySelector('.tipo');
  t.textContent += ' · ' + RARIDADES[r].nome;
  t.style.color = RARIDADES[r].cor;
}

function carta(url, nome, desc, tipo) {
  const c = document.createElement('div');
  c.className = 'carta';
  c.innerHTML = `<div class="tipo"></div><div class="icone"></div><div class="nome"></div><div class="desc"></div>`;
  c.querySelector('.tipo').textContent = tipo;
  const img = document.createElement('img');
  img.src = url;
  img.alt = '';
  c.querySelector('.icone').appendChild(img);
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
    if (!liberado('classe', id)) { // ainda trancada: mostra o que falta fazer
      const cq = CONQUISTAS.find((q) => q.libera.tipo === 'classe' && q.libera.id === id);
      const c = carta(Arte.url('cadeado'), cl.nome, cq.desc, 'Trancada');
      c.classList.add('classe', 'trancada');
      box.appendChild(c);
      continue;
    }
    const ordem = classesEscolhidas.indexOf(id);
    const c = carta(Arte.urlHeroi([id]), cl.nome, '', ordem >= 0 ? `Classe · ${ordem + 1}ª` : 'Classe');
    c.classList.add('clicavel', 'classe');
    c.classList.toggle('escolhida', ordem >= 0);
    c.setAttribute('role', 'button');
    c.setAttribute('aria-pressed', ordem >= 0);
    c.tabIndex = 0;
    const desc = c.querySelector('.desc');
    desc.appendChild(linhasEfeito(cl.efeito));
    if (cl.precos) desc.appendChild(linhaPrecos(cl.precos));
    const arma = document.createElement('div');
    arma.className = 'arma-inicial';
    arma.textContent = 'Arma: ' + ARMAS[cl.arma].nome;
    desc.appendChild(arma);
    if (cl.item) {
      const it = document.createElement('div');
      it.className = 'arma-inicial';
      it.textContent = 'Começa com: ' + itemPorId(cl.item).nome;
      desc.appendChild(it);
    }
    const alternar = () => {
      Som.tocar('clique');
      if (ordem >= 0) classesEscolhidas.splice(ordem, 1); else classesEscolhidas.push(id);
      save.classes = [...classesEscolhidas];
      gravarSave();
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
  const itensIniciais = classesEscolhidas.filter((id) => CLASSES[id].item).map((id) => itemPorId(CLASSES[id].item).nome);
  extra.textContent = `Arma inicial: ${ARMAS[armaInicial()].nome}`
    + (itensIniciais.length ? ` · Começa com: ${itensIniciais.join(', ')}` : '')
    + (acresc ? ` · Preços da feira ${acresc > 0 ? '+' : '−'}${Math.abs(acresc)}%` : '');
  r.appendChild(extra);
  const rec = recordeDe(classesEscolhidas);
  if (rec) {
    const l = document.createElement('div');
    l.className = 'recorde';
    l.textContent = 'Recorde desta combinação de classes: ' + textoRecorde(rec);
    r.appendChild(l);
  }
  desenharPerigo();
}

// linha "Feira 10% mais barata" das classes que mexem nos preços
function linhaPrecos(precos) {
  const l = document.createElement('div');
  l.className = precos < 0 ? 'bom' : 'ruim';
  l.textContent = `Feira ${Math.abs(Math.round(precos * 100))}% mais ${precos < 0 ? 'barata' : 'cara'}`;
  return l;
}

// seletor de Perigo da tela inicial: cada nível abre ao vencer o anterior
function desenharPerigo() {
  const box = $('opcoes-perigo');
  box.innerHTML = '';
  PERIGOS.forEach((_, n) => {
    const b = document.createElement('button');
    b.className = 'mini' + (n === perigoEscolhido ? ' escolhido' : '');
    b.setAttribute('aria-pressed', n === perigoEscolhido);
    if (n > save.perigoMax) {
      b.disabled = true;
      b.title = `Vença no Perigo ${n - 1} para liberar`;
      const ic = document.createElement('img');
      ic.src = Arte.url('cadeado'); ic.className = 'ic-botao'; ic.alt = 'trancado';
      b.append(ic, ` ${n}`);
    } else b.textContent = n;
    b.onclick = () => {
      Som.tocar('clique');
      perigoEscolhido = n;
      save.perigo = n;
      gravarSave();
      desenharPerigo();
    };
    box.appendChild(b);
  });
  let txt = descPerigo(perigoEscolhido);
  if (save.perigoMax < PERIGOS.length - 1) txt += ` Vença no Perigo ${save.perigoMax} para liberar o ${save.perigoMax + 1}.`;
  $('desc-perigo').textContent = txt;
}

// ---------- recordes e tela de conquistas ----------
// O recorde fica por combinação de classes (as mesmas classes, em qualquer ordem).
function chaveClasses(classes) { return classes.length ? [...classes].sort().join('+') : 'nenhuma'; }
function recordeDe(classes) { return save.recordes[chaveClasses(classes)]; }
function textoRecorde(r) {
  return `onda ${r.onda}` + (r.vitorias ? ` · ${r.vitorias} vitória${r.vitorias > 1 ? 's' : ''} · até o Perigo ${r.perigo}` : '');
}
function registrarRecorde(vitoria) {
  const k = chaveClasses(jogo.classes);
  const r = save.recordes[k] || (save.recordes[k] = { onda: 0, vitorias: 0, perigo: -1 });
  r.onda = Math.max(r.onda, jogo.onda);
  if (vitoria) { r.vitorias++; r.perigo = Math.max(r.perigo, jogo.perigo); }
  gravarSave();
}

function desenharConquistas() {
  const feitas = CONQUISTAS.filter((c) => save.conquistas[c.id]).length;
  $('resumo-conquistas').textContent = `${feitas} de ${CONQUISTAS.length} conquistas · ${save.pragas} pragas eliminadas · Perigo liberado até ${save.perigoMax}`;
  const box = $('lista-conquistas');
  box.innerHTML = '';
  for (const c of CONQUISTAS) {
    const feita = !!save.conquistas[c.id];
    const l = document.createElement('div');
    l.className = 'conquista' + (feita ? ' feita' : '');
    const img = document.createElement('img');
    img.src = Arte.url(feita ? 'trofeu' : 'cadeado'); img.alt = feita ? 'feita' : 'trancada';
    const txt = document.createElement('div');
    const nome = document.createElement('b'); nome.textContent = c.nome;
    const desc = document.createElement('span'); desc.textContent = c.desc;
    const premio = document.createElement('span'); premio.className = 'premio';
    premio.textContent = (feita ? 'Liberou: ' : 'Libera: ') + nomeLiberado(c.libera);
    txt.append(nome, desc, premio);
    l.append(img, txt);
    box.appendChild(l);
  }
  const rec = $('lista-recordes');
  rec.innerHTML = '';
  const chaves = Object.keys(save.recordes).sort((a, b) => save.recordes[b].onda - save.recordes[a].onda);
  if (!chaves.length) { const s0 = document.createElement('span'); s0.textContent = 'Nenhuma partida ainda.'; rec.appendChild(s0); }
  for (const k of chaves) {
    const sp = document.createElement('span');
    const nomes = k === 'nenhuma' ? 'Sem classe' : k.split('+').map((id) => (CLASSES[id] ? CLASSES[id].nome : id)).join(' + ');
    sp.textContent = `${nomes}: ${textoRecorde(save.recordes[k])}`;
    rec.appendChild(sp);
  }
}

const ROMANOS = ['', 'I', 'II', 'III', 'IV'];
function botaoMini(texto, titulo, acao) {
  const b = document.createElement('button');
  b.className = 'mini';
  b.textContent = texto;
  b.title = titulo;
  b.onclick = acao;
  return b;
}
// balão de uma arma ou item que o jogador tem: o que faz e, nas armas, Juntar e Vender
function abrirBalao(alvo, { tipo, nome, desc, cor, classes = [], botoes = [] }) {
  fecharBalao();
  const b = $('balao');
  b.innerHTML = '<div class="tipo"></div><div class="nome"></div><div class="desc"></div>';
  b.querySelector('.tipo').textContent = tipo;
  b.querySelector('.tipo').style.color = cor;
  b.querySelector('.nome').textContent = nome;
  b.querySelector('.desc').textContent = desc;
  if (classes.length) {
    const tags = document.createElement('div');
    tags.className = 'etiquetas';
    for (const cl of classes) tags.appendChild(etiquetaClasse(cl));
    b.appendChild(tags);
  }
  if (botoes.length) {
    const ac = document.createElement('div');
    ac.className = 'acoes';
    ac.append(...botoes);
    b.appendChild(ac);
  }
  b.classList.remove('oculta');
  alvo.classList.add('aberto');
  // acima do quadradinho; se não couber, abaixo
  const r = alvo.getBoundingClientRect(), h = b.offsetHeight, w = b.offsetWidth;
  b.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
  b.style.top = Math.max(8, r.top - h - 8 >= 8 ? r.top - h - 8 : Math.min(innerHeight - h - 8, r.bottom + 8)) + 'px';
}
function fecharBalao() {
  $('balao').classList.add('oculta');
  document.querySelectorAll('.slot.aberto').forEach((s) => s.classList.remove('aberto'));
}
$('tela-loja').addEventListener('click', (e) => { if (!e.target.closest('.balao, .slot')) fecharBalao(); });
$('tela-loja').addEventListener('scroll', fecharBalao, true);
addEventListener('resize', fecharBalao);

function slot(sprite, r) {
  const s = document.createElement('button');
  s.className = 'slot';
  s.style.borderColor = RARIDADES[r].cor;
  const url = Arte.url(sprite);
  if (url) { const img = document.createElement('img'); img.src = url; img.alt = ''; s.appendChild(img); }
  return s;
}

let abaLoja = 'atributos';
function desenharAbaLoja() {
  for (const aba of ['atributos', 'conjuntos']) {
    $('aba-' + aba).classList.toggle('escolhido', aba === abaLoja);
    $('aba-' + aba).setAttribute('aria-pressed', aba === abaLoja);
    $('lista-' + aba).classList.toggle('oculta', aba !== abaLoja);
  }
}
$('aba-atributos').onclick = () => { abaLoja = 'atributos'; desenharAbaLoja(); };
$('aba-conjuntos').onclick = () => { abaLoja = 'conjuntos'; desenharAbaLoja(); };

function desenharLoja() {
  fecharBalao();
  $('loja-vencida').textContent = jogo.onda;
  document.querySelectorAll('.loja-onda').forEach((el) => { el.textContent = jogo.onda + 1; });
  $('loja-previa').textContent = previaOnda(jogo.onda + 1);
  $('loja-nota').textContent = jogo.notaLoja;
  $('loja-sementes').textContent = jogo.sementes;
  $('custo-rerolar').textContent = jogo.trocaGratis ? 'grátis' : jogo.custoRerolar;
  $('btn-rerolar').disabled = jogo.sementes < custoTroca() || jogo.loja.every((o) => o.travado);

  const contagem = contarClassesArma();
  const box = $('itens-loja');
  box.innerHTML = '';
  for (const of of jogo.loja) {
    let c;
    if (of.tipo === 'arma') {
      const a = ARMAS[of.id];
      c = carta(Arte.url('arma_' + of.id), `${a.nome} ${ROMANOS[of.nivel]}`, a.desc, 'Arma');
      pintarRaridade(c, of.nivel);
      const tags = document.createElement('div');
      tags.className = 'etiquetas';
      for (const cl of a.classes) tags.appendChild(etiquetaClasse(cl, contagem[cl]));
      c.appendChild(tags);
    } else {
      const it = itemPorId(of.id);
      c = carta(Arte.url('item_' + it.id), it.nome, descItem(it, of.r), tipoItem(it));
      pintarRaridade(c, of.r);
    }
    const semEspaco = of.tipo === 'arma' && !podeComprarArma(of);
    const vaiJuntar = of.tipo === 'arma' && jogo.armas.length >= MAX_ARMAS && !semEspaco;
    const b = document.createElement('button');
    if (of.comprado) b.textContent = 'Comprado';
    else if (semEspaco) b.textContent = 'Sem espaço';
    else {
      const ic = document.createElement('img'); ic.src = Arte.url('semente'); ic.className = 'ic-botao'; ic.alt = 'sementes';
      b.append(ic, ` ${of.preco}` + (vaiJuntar ? ' · junta' : ''));
    }
    b.disabled = of.comprado || jogo.sementes < of.preco || semEspaco;
    b.onclick = () => comprar(of);
    const linha = document.createElement('div');
    linha.className = 'acoes';
    linha.appendChild(b);
    if (!of.comprado) {
      const t = botaoMini(of.travado ? 'Travada' : 'Travar', 'Guarda esta oferta: ela não sai nas trocas e volta na próxima feira', () => travar(of));
      t.setAttribute('aria-pressed', of.travado);
      if (of.travado) t.classList.add('escolhido');
      linha.appendChild(t);
    }
    c.appendChild(linha);
    if (of.comprado) c.classList.add('comprado');
    if (of.travado) c.classList.add('travada');
    box.appendChild(c);
  }

  // armas do jogador: um quadradinho por espaço; tocar abre o balão com Juntar e Vender
  $('qtd-armas').textContent = jogo.armas.length;
  $('lista-armas').innerHTML = '';
  for (let i = 0; i < MAX_ARMAS; i++) {
    const a = jogo.armas[i];
    if (!a) {
      const v = document.createElement('button');
      v.className = 'slot vazio'; v.disabled = true;
      v.setAttribute('aria-label', 'Espaço vazio');
      $('lista-armas').appendChild(v);
      continue;
    }
    const def = ARMAS[a.id], nome = `${def.nome} ${ROMANOS[a.nivel]}`;
    const s = slot('arma_' + a.id, a.nivel);
    s.setAttribute('aria-label', nome);
    const nv = document.createElement('span');
    nv.className = 'nv'; nv.style.color = RARIDADES[a.nivel].cor; nv.textContent = ROMANOS[a.nivel];
    s.appendChild(nv);
    s.onclick = () => {
      if (s.classList.contains('aberto')) return fecharBalao();
      const botoes = [];
      if (armaParaJuntar(a.id, a.nivel, a)) {
        botoes.push(botaoMini('Juntar', `Junta com outra ${nome} e vira nível ${ROMANOS[a.nivel + 1]}`, () => juntarArma(a)));
      }
      const v = botaoMini(`Vender +${valorVenda(a)}`, 'Vende a arma e libera o espaço', () => venderArma(a));
      v.disabled = jogo.armas.length <= 1;
      botoes.push(v);
      abrirBalao(s, { tipo: 'Arma · ' + RARIDADES[a.nivel].nome, cor: RARIDADES[a.nivel].cor, nome, desc: def.desc, classes: def.classes, botoes });
    };
    $('lista-armas').appendChild(s);
  }

  // itens do jogador, agrupados; tocar mostra o que o item faz
  $('lista-itens').innerHTML = '';
  if (!jogo.itens.length) $('lista-itens').textContent = 'Nenhum item';
  const grupos = new Map();
  for (const it of jogo.itens) { const k = it.id + '|' + it.r; grupos.set(k, (grupos.get(k) || 0) + 1); }
  for (const [k, qtd] of grupos) {
    const [id, r] = k.split('|');
    const item = itemPorId(id);
    const nome = item.nome + (qtd > 1 ? ` ×${qtd}` : '');
    const s = slot('item_' + id, r);
    s.setAttribute('aria-label', nome);
    if (qtd > 1) { const q = document.createElement('span'); q.className = 'qtd'; q.textContent = '×' + qtd; s.appendChild(q); }
    s.onclick = () => {
      if (s.classList.contains('aberto')) return fecharBalao();
      abrirBalao(s, { tipo: tipoItem(item) + ' · ' + RARIDADES[r].nome, cor: RARIDADES[r].cor, nome, desc: descItem(item, +r) });
    };
    $('lista-itens').appendChild(s);
  }

  // conjuntos: quantas armas de cada classe, o bônus ativo e o próximo degrau
  $('lista-conjuntos').innerHTML = '';
  for (const [id, cl] of Object.entries(CLASSES_ARMA)) {
    const qtd = contagem[id] || 0;
    const atual = bonusConjunto(id, qtd);
    const s = document.createElement('div');
    s.className = 'conj' + (atual ? ' ativo' : '');
    s.appendChild(etiquetaClasse(id));
    const prox = Math.max(MIN_CONJUNTO, qtd + 1);
    const proxBonus = bonusConjunto(id, prox);
    let txt = `${qtd} · ${atual ? fmtEfeito(cl.atrib, atual) : 'sem bônus'}`;
    if (proxBonus > atual) txt += ` · com ${prox}: ${fmtEfeito(cl.atrib, proxBonus)}`;
    s.append(txt);
    $('lista-conjuntos').appendChild(s);
  }

  // quem você é: o retrato com os acessórios das classes e os nomes
  $('lista-classes').innerHTML = '';
  const retrato = document.createElement('img');
  retrato.src = Arte.urlHeroi(jogo.classes); retrato.alt = '';
  const nomes = document.createElement('span');
  nomes.textContent = jogo.classes.length ? jogo.classes.map((id) => CLASSES[id].nome).join(' + ') : 'Sem classe';
  $('lista-classes').append(retrato, nomes);

  $('lista-atributos').innerHTML = '';
  for (const [k, nome] of Object.entries(NOMES_ATRIB)) {
    const v = Math.round(jogo.atrib[k]);
    const l = document.createElement('div');
    l.className = 'atrib';
    const n = document.createElement('span'); n.textContent = nome;
    const val = document.createElement('span'); val.textContent = v;
    val.className = v > 0 ? 'bom' : v < 0 ? 'ruim' : 'zero';
    l.append(n, val);
    $('lista-atributos').appendChild(l);
  }
  desenharAbaLoja();
}

function previaOnda(n) {
  const info = ondaInfo(n);
  const partes = [`${info.dur}s`];
  if (info.especial === 'rainha') partes.push(n === ONDA_FINAL ? 'a Lagarta-Rainha chega!' : 'a Lagarta-Rainha voltou, mais forte!');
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
  jogo.hordas = [];
  jogo.eliteNasceu = false;
  jogo.chefeNasceu = false;
  jogo.cascaPronta = tem('casca');
  if (jogo.onda >= 10) conquistar('onda10');
  if (jogo.infinito && jogo.onda >= 20) conquistar('infinito20');
  anunciarOnda();
  jogo.jogador.x = MUNDO.w / 2;
  jogo.jogador.y = MUNDO.h / 2;
  montarEstruturas();
  Som.proximaFaixa(); // cada onda com uma música
  continuar();
  Som.tocar(ondaDeRainha() ? 'chefe' : 'inicioOnda');
}

function anunciarOnda() {
  const info = ondaInfo(jogo.onda);
  const final = jogo.onda === ONDA_FINAL;
  let sub = '';
  if (ondaDeRainha()) sub = final ? 'A RAINHA CHEGOU' : 'A RAINHA VOLTOU';
  else if (info.especial === 'horda') sub = 'CUIDADO: HORDA';
  else if (info.especial && info.especial.startsWith('elite:')) sub = 'CUIDADO: ELITE';
  else if (info.novo) sub = 'NOVA PRAGA: ' + semAcento(PRAGAS[info.novo].nome).toUpperCase();
  anunciar(final ? 'ONDA FINAL' : `ONDA ${jogo.onda}`, ondaDeRainha() ? '#ef7d57' : '#ffcd75', sub);
}
// a fonte pixelada não tem maiúsculas acentuadas
function semAcento(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

function fim(vitoria) {
  jogo.estado = 'fim';
  Som.musica(false);
  Som.tocar(vitoria ? 'vitoria' : 'derrota');
  registrarRecorde(vitoria);
  let novidade = '';
  if (vitoria) {
    conquistar('vitoria');
    if (jogo.perigo >= 1) conquistar('perigo1');
    if (jogo.perigo >= 3) conquistar('perigo3');
    const prox = Math.min(PERIGOS.length - 1, jogo.perigo + 1);
    if (prox > save.perigoMax) { save.perigoMax = prox; novidade = `Perigo ${prox} liberado!`; }
  }
  gravarSave();
  $('fim-titulo').textContent = vitoria ? 'A horta está salva!' : 'O brócolis murchou...';
  let txt = vitoria
    ? `Você derrotou a Lagarta-Rainha! Nível ${jogo.nivel}, ${jogo.armas.length} armas.`
    : `Você chegou à onda ${jogo.onda}${jogo.infinito ? ' do modo infinito' : ''} no nível ${jogo.nivel}.`;
  if (jogo.perigo) txt += ` Perigo ${jogo.perigo}.`;
  if (jogo.classes.length) txt += ' Classes: ' + jogo.classes.map((id) => CLASSES[id].nome).join(' + ') + '.';
  txt += ` ${jogo.abates} pragas eliminadas.`;
  $('fim-texto').textContent = txt;
  $('fim-novidade').textContent = novidade;
  $('btn-infinito').classList.toggle('oculta', !vitoria);
  mostrar('tela-fim');
}

// ---------- jogabilidade ----------
// sementes que entram sem dar XP (venda de arma, Composteira)
function somarSementes(n) {
  jogo.sementes += n;
  if (jogo.sementes >= 150) conquistar('poupador');
}
function ganharSementes(n) {
  somarSementes(n);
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

function perigo() { return PERIGOS[jogo.perigo]; }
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
  const pg = perigo();
  // a Rainha não cresce com a onda, a não ser no modo infinito (+60% a cada volta)
  const porOnda = p.chefe ? 1 + 0.6 * Math.max(0, (jogo.onda - ONDA_FINAL) / 5)
    : p.elite ? Math.sqrt(escalaVida()) * (pg.elite || 1) : escalaVida();
  const vida = p.vida * porOnda * pg.vida;
  jogo.inimigos.push({
    id, x, y, vida, vidaMax: vida, raio: p.raio, vel: p.vel * rand(0.9, 1.1) * pg.vel,
    dano: p.dano * escalaDano() * pg.dano, flash: 0, t: rand(0, 10), timerTiro: rand(1, 2.5),
    investindo: 0, vx: 0, vy: 0, empurrao: { x: 0, y: 0 }, espinho: 0,
  });
}

function agendarHorda(formacao) {
  const j = jogo.jogador;
  const frentes = { 'Cerco': 1, 'Pinça': 2, 'Três frentes': 3 }[formacao];
  const setor = 2 * Math.PI / frentes;
  // Uma saída de 90°, duas de 60° ou três de 45°.
  const abertura = Math.PI / (frentes + 1);
  const giro = rand(0, 2 * Math.PI);
  const vagas = Math.min(MAX_PRAGAS, ondaInfo(jogo.onda).max) - jogo.inimigos.length - jogo.avisos.length;
  const qtd = Math.min(8 + jogo.onda, vagas);
  for (let k = 0; k < qtd; k++) {
    // Intercalar as frentes distribui também os grupos de tamanho ímpar.
    const frente = k % frentes;
    const total = Math.ceil((qtd - frente) / frentes);
    const pos = total === 1 ? 0.5 : Math.floor(k / frentes) / (total - 1);
    const a = giro + frente * setor + abertura / 2 + pos * (setor - abertura);
    const x = clamp(j.x + Math.cos(a) * 360, 30, MUNDO.w - 30);
    const y = clamp(j.y + Math.sin(a) * 300, 30, MUNDO.h - 30);
    // Nas bordas, a projeção na parede pode cair em cima do jogador.
    if (dist2(j, { x, y }) >= 180 ** 2) agendarPraga('pulgao', x, y);
  }
}

function atualizarSpawn(dt) {
  const info = ondaInfo(jogo.onda);
  const prog = jogo.tempoOnda / info.dur;

  // eventos especiais da onda
  const esp = info.especial || '';
  if (esp === 'rainha' && !jogo.chefeNasceu && jogo.tempoOnda > 2) {
    jogo.chefeNasceu = true;
    const y = jogo.jogador.y > MUNDO.h / 2 ? 260 : MUNDO.h - 260;
    const qtd = jogo.onda === ONDA_FINAL ? (perigo().rainhas || 1) : 1; // no infinito volta uma só
    jogo.rainhasNaOnda = qtd;
    for (let k = 0; k < qtd; k++) agendarPraga('rainha', MUNDO.w / 2 + (k - (qtd - 1) / 2) * 420, y);
  }
  if (esp.startsWith('elite:') && !jogo.eliteNasceu && prog > 0.2) {
    jogo.eliteNasceu = true;
    const id = esp.slice(6), pt = pontoLonge(380);
    agendarPraga(id, pt.x, pt.y);
    anunciar('ELITE!', '#ef7d57', semAcento(PRAGAS[id].nome).toUpperCase());
    Som.tocar('chefe');
  }
  if (esp === 'horda') {
    const proximo = [0.3, 0.6, 0.85][jogo.hordas.length];
    if (proximo !== undefined && prog > proximo) {
      const formacao = escolher(['Cerco', 'Pinça', 'Três frentes'].filter(f => !jogo.hordas.includes(f)));
      jogo.hordas.push(formacao);
      agendarHorda(formacao);
      anunciar('HORDA!', '#e43b44', semAcento(formacao).toUpperCase());
      Som.tocar('investida');
    }
  }

  // grupos normais, cada vez mais frequentes ao longo da onda
  jogo.timerSpawn -= dt;
  if (jogo.timerSpawn > 0) return;
  jogo.timerSpawn = info.ritmo * perigo().ritmo * (1.3 - 0.55 * Math.min(1, prog));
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
  if (jogo.cascaPronta) { // Casca Grossa: o primeiro golpe da onda não conta
    jogo.cascaPronta = false;
    j.invuln = 0.6;
    texto(j.x, j.y - 30, 'CASCA!', '#ffcd75', 16);
    Som.tocar('acerto');
    return;
  }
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
  const maquina = !!(fonte && fonte.estrutura); // estrutura não dá crítico nem rouba vida
  const crit = !maquina && Math.random() * 100 < jogo.atrib.critico;
  const d = crit ? dano * (tem('molho') ? 3 : 2) : dano;
  e.vida -= d;
  e.flash = 0.1;
  if (fonte) {
    const a = Math.atan2(e.y - fonte.y, e.x - fonte.x);
    const forca = PRAGAS[e.id].chefe || PRAGAS[e.id].elite ? 0 : (fonte.empurrao || 140);
    e.empurrao.x += Math.cos(a) * forca; e.empurrao.y += Math.sin(a) * forca;
  }
  texto(e.x + rand(-8, 8), e.y - e.raio, Math.round(d).toString(), crit ? '#ffd23f' : '#fff', crit ? 17 : 13);
  Som.tocar(crit ? 'critico' : 'acerto');
  if (!maquina && jogo.atrib.rouboVida > 0 && Math.random() * 100 < jogo.atrib.rouboVida) curar(1);
}

function praganMorre(e) {
  const p = PRAGAS[e.id];
  particulas(e.x, e.y, p.cor, p.chefe ? 60 : p.elite ? 35 : 10);
  Som.tocar(p.chefe || p.elite ? 'explosao' : 'morte');
  jogo.abates++;
  save.pragas++; // gravado no fim da onda
  if (save.pragas >= 500) conquistar('pragas500');
  if (p.elite) conquistar('elite');
  const tomates = tem('tomateiro') ? 2 : 1; // Pé de Tomate: cura em dobro
  if (p.elite) jogo.gotas.push({ x: e.x, y: e.y, cura: 5 * tomates, puxando: false }); // elite sempre larga um tomate
  let qtd = p.sementes;
  if (Math.random() * 100 < jogo.atrib.sorte) qtd++;
  for (let i = 0; i < qtd; i++) {
    jogo.gotas.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), valor: 1, puxando: false });
  }
  // de vez em quando cai um tomatinho que cura
  const chanceTomate = (0.02 + jogo.atrib.sorte / 2000) * (tem('tomateiro') ? 3 : 1);
  if (Math.random() < chanceTomate) jogo.gotas.push({ x: e.x, y: e.y, cura: 3 * tomates, puxando: false });
  // matar a rainha (todas, se vier mais de uma) encerra a onda
  if (p.chefe && !jogo.inimigos.some((o) => o !== e && o.vida > 0 && PRAGAS[o.id].chefe)) jogo.tempoOnda = Math.max(jogo.tempoOnda, jogo.duracaoOnda);
}

function maisProximo(x, y, alcance) {
  let melhor = null, md = alcance * alcance;
  for (const e of jogo.inimigos) {
    if (e.vida <= 0) continue; // morreu neste quadro e ainda não saiu da lista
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

// alcance de um golpe corpo a corpo, medido do centro do Brocolator
function alcanceGolpe(arma) {
  return Math.max(50, ARMAS[arma.id].alcance + jogo.atrib.alcance * 0.5 + 8 * (arma.nivel - 1));
}

function atualizarArmas(dt) {
  const fatorVel = 1 + jogo.atrib.velAtaque / 100;
  jogo.armas.forEach((arma, i) => {
    const def = ARMAS[arma.id];
    const pos = posicaoArma(i);
    arma.recarga -= dt * fatorVel;
    arma.golpe = Math.max(0, (arma.golpe || 0) - dt);
    if (def.tipo === 'golpe') {
      const j = jogo.jogador;
      const r = alcanceGolpe(arma);
      const alvo = maisProximo(j.x, j.y, r + 25);
      if (!alvo) return;
      arma.angulo = Math.atan2(alvo.y - j.y, alvo.x - j.x);
      if (arma.recarga > 0) return;
      arma.recarga = def.cd;
      arma.golpe = 0.16;
      Som.tocar(arma.id);
      jogo.golpes.push({ x: j.x, y: j.y, ang: arma.angulo, arco: def.arco, r, vida: 0.16 });
      const fonte = { x: j.x, y: j.y, empurrao: def.empurrao };
      for (const e of jogo.inimigos) {
        if (e.vida <= 0 || dist2(e, j) > (r + e.raio) ** 2) continue;
        let dif = Math.atan2(e.y - j.y, e.x - j.x) - arma.angulo;
        dif = Math.atan2(Math.sin(dif), Math.cos(dif)); // traz para −π..π
        if (Math.abs(dif) <= def.arco / 2) ferirPraga(e, danoArma(arma), fonte);
      }
      return;
    }
    if (def.tipo === 'aura') {
      if (arma.recarga <= 0) {
        arma.recarga = def.cd;
        const r = def.alcance + jogo.atrib.alcance * 0.3 + 10 * (arma.nivel - 1);
        let acertou = false;
        for (const e of jogo.inimigos) {
          if (e.vida > 0 && dist2(e, jogo.jogador) < (r + e.raio) ** 2) { ferirPraga(e, danoArma(arma), null); acertou = true; }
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
        perfura: (def.perfura || 0) + (def.tipo === 'tiro' && def.perfura ? arma.nivel - 1 : 0)
          + (tem('agulha') && !def.explosao ? 1 : 0),
        explosao: def.explosao ? (def.explosao + 10 * (arma.nivel - 1)) * (tem('fermento') ? 1.35 : 1) : 0, atingidos: new Set(),
      });
    }
  });
}

// ---------- estruturas ----------
// Monta na arena uma estrutura para cada item de estrutura, espalhadas em volta do centro (onde o Brocolator começa).
function montarEstruturas() {
  jogo.estruturas = [];
  jogo.minas = [];
  const cx = MUNDO.w / 2, cy = MUNDO.h / 2;
  for (const it of jogo.itens) {
    const def = itemPorId(it.id).estrutura;
    if (!def) continue;
    let x = cx, y = cy;
    if (def.tipo !== 'mina') { // a Batata Enterrada não tem corpo: só as minas aparecem
      for (let t = 0; t < 30; t++) {
        const a = rand(0, Math.PI * 2), d = def.tipo === 'voador' ? 50 : rand(120, 380);
        x = cx + Math.cos(a) * d; y = cy + Math.sin(a) * d * 0.75;
        if (!jogo.estruturas.some((o) => dist2(o, { x, y }) < 85 ** 2)) break;
      }
    }
    // o canteiro começa a onda contando o tempo do primeiro tomatinho
    jogo.estruturas.push({ id: it.id, r: +it.r, def, x, y, t: def.tipo === 'horta' ? ritmoHorta(def, +it.r) : rand(0.3, 1), tiro: 0, olhar: 1, fase: rand(0, 6), estrutura: true });
  }
}

function atualizarEstruturas(dt) {
  const j = jogo.jogador;
  const fermento = tem('fermento') ? 1.35 : 1;
  for (const s of jogo.estruturas) {
    const d = s.def;
    s.t -= dt;
    s.tiro = Math.max(0, s.tiro - dt);
    if (d.tipo === 'torre') {
      if (s.t > 0) continue;
      const alvo = maisProximo(s.x, s.y, d.alcance);
      if (!alvo) continue;
      s.t = d.cd; s.tiro = 0.12;
      s.olhar = alvo.x < s.x ? -1 : 1;
      const ang = Math.atan2(alvo.y - s.y, alvo.x - s.x);
      Som.tocar('sentinela');
      jogo.tiros.push({
        x: s.x, y: s.y - 8, vx: Math.cos(ang) * d.vel, vy: Math.sin(ang) * d.vel,
        arma: d.tiro, dano: danoEstrutura(d, s.r), raio: d.raio, percorrido: 0, alcance: d.alcance + 30, estrutura: true,
        perfura: (d.perfura || 0) + (tem('agulha') && !d.explosao ? 1 : 0),
        explosao: d.explosao ? d.explosao * fermento : 0, atingidos: new Set(),
      });
    } else if (d.tipo === 'voador') {
      // persegue a praga mais próxima; sem praga por perto, volta a rondar o Brocolator
      const alvo = maisProximo(s.x, s.y, 650);
      const dest = alvo || { x: j.x + Math.cos(s.fase) * 46, y: j.y + Math.sin(s.fase) * 40 };
      s.fase += dt * 2;
      const dx = dest.x - s.x, dy = dest.y - s.y, dist = Math.hypot(dx, dy) || 1;
      const perto = alvo ? alvo.raio + 8 : 4;
      if (dist > perto) {
        const passo = Math.min(dist - perto, d.vel * dt);
        s.x += dx / dist * passo; s.y += dy / dist * passo;
        s.olhar = dx < 0 ? -1 : 1;
      }
      if (alvo && dist <= alvo.raio + 14 && s.t <= 0) {
        s.t = d.cd;
        ferirPraga(alvo, danoEstrutura(d, s.r), s);
      }
    } else if (d.tipo === 'cura') {
      if (s.t > 0 || j.vida >= jogo.atrib.vidaMax || dist2(s, j) > d.alcance ** 2) continue;
      s.t = d.cd; s.tiro = 0.3;
      const v = curaEstrutura(d, s.r);
      curar(v);
      texto(j.x, j.y - 30, `+${v}`, '#6bff8a');
      Som.tocar('broto');
    } else if (d.tipo === 'horta') {
      // no máximo 2 tomatinhos esperando em cada canteiro
      if (s.t > 0 || jogo.gotas.filter((g) => g.horta === s).length >= 2) continue;
      s.t = ritmoHorta(d, s.r);
      jogo.gotas.push({ x: s.x + rand(-22, 22), y: s.y + rand(16, 26), cura: 3 * (tem('tomateiro') ? 2 : 1), puxando: false, horta: s });
      Som.tocar('broto');
    } else if (d.tipo === 'mina') {
      if (s.t > 0 || jogo.minas.filter((m) => m.dona === s).length >= d.max) continue;
      s.t = d.cd;
      const a = rand(0, Math.PI * 2), dist = rand(70, 200);
      jogo.minas.push({
        x: clamp(j.x + Math.cos(a) * dist, 30, MUNDO.w - 30), y: clamp(j.y + Math.sin(a) * dist, 30, MUNDO.h - 30),
        dona: s, armando: 0.8,
      });
    }
  }
  // minas: depois de armadas, explodem quando uma praga pisa
  for (const m of jogo.minas) {
    m.armando -= dt;
    if (m.armando > 0) continue;
    if (!jogo.inimigos.some((e) => e.vida > 0 && dist2(e, m) < (e.raio + 14) ** 2)) continue;
    m.estourou = true;
    explodir(m.x, m.y, m.dona.def.explosao * fermento, danoEstrutura(m.dona.def, m.dona.r), true);
  }
  jogo.minas = jogo.minas.filter((m) => !m.estourou);
}

function desenharEstrutura(s, t) {
  const d = s.def, x = bx(s.x), y = by(s.y);
  if (d.tipo === 'voador') {
    Arte.sombra(bctx, x, y + 9, 6);
    Arte.sprite(bctx, 'est_abelha_' + (Math.floor(t * 14) % 2), x, y + Math.round(Math.sin(t * 5 + s.fase)), { espelhar: s.olhar > 0 });
    return;
  }
  const img = Arte.feito('est_' + s.id);
  Arte.sombra(bctx, x, y + Math.ceil(img.height / 2), img.width * 0.9);
  // a sentinela dá um pulinho quando atira; a hortelã pisca quando cura
  Arte.sprite(bctx, 'est_' + s.id, x, y - (d.tipo === 'torre' && s.tiro > 0 ? 1 : 0), { espelhar: s.olhar < 0, branco: d.tipo === 'cura' && s.tiro > 0.2 });
}

function explodir(x, y, raio, dano, estrutura = false) {
  Som.tocar('explosao');
  particulas(x, y, '#ff9d1c', 18);
  jogo.particulas.push({ x, y, vx: 0, vy: 0, vida: 0.25, cor: 'rgba(255,170,40,.35)', anel: raio });
  for (const e of jogo.inimigos) if (e.vida > 0 && (e.x - x) ** 2 + (e.y - y) ** 2 < (raio + e.raio) ** 2) ferirPraga(e, dano, { x, y, estrutura });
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

    e.espinho = Math.max(0, e.espinho - dt);
    if (d < e.raio + 18) {
      if (tem('coroa') && e.espinho <= 0 && e.vida > 0) { // Coroa de Espinhos: quem encosta se fere
        e.espinho = 0.5;
        ferirPraga(e, 10 * (1 + jogo.atrib.dano / 100), j);
      }
      machucarJogador(e.dano);
    }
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
  atualizarEstruturas(dt);

  // projéteis do jogador
  for (const t of jogo.tiros) {
    t.x += t.vx * dt; t.y += t.vy * dt;
    t.percorrido += Math.hypot(t.vx, t.vy) * dt;
    for (const e of jogo.inimigos) {
      if (e.vida <= 0 || t.atingidos.has(e)) continue;
      if ((e.x - t.x) ** 2 + (e.y - t.y) ** 2 < (e.raio + t.raio) ** 2) {
        if (t.explosao) { explodir(t.x, t.y, t.explosao, t.dano, t.estrutura); t.perfura = -1; break; }
        ferirPraga(e, t.dano, t);
        t.atingidos.add(e);
        t.perfura--;
        if (t.perfura < 0) break;
      }
    }
    if (t.explosao && t.percorrido >= t.alcance && t.perfura >= 0) { explodir(t.x, t.y, t.explosao, t.dano, t.estrutura); t.perfura = -1; }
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
  for (const g of jogo.golpes) g.vida -= dt;
  jogo.golpes = jogo.golpes.filter((g) => g.vida > 0);

  if (jogo.estado === 'jogando' && jogo.tempoOnda >= jogo.duracaoOnda) {
    // onda de Rainha só termina quando ela morrer
    const rainhaViva = jogo.inimigos.some((e) => PRAGAS[e.id].chefe) || jogo.avisos.some((a) => PRAGAS[a.id].chefe);
    if (!rainhaViva) iniciarColeta();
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
  jogo.golpes = [];
  jogo.minas = [];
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
  if (!chaoImg) chaoImg = Arte.chao(Math.ceil(MUNDO.w / ART), Math.ceil(MUNDO.h / ART), jogo?.cenario, jogo?.sementeTerreno);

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

    // área de cura da hortelã e as minas enterradas
    for (const s of jogo.estruturas) {
      if (s.def.tipo === 'cura') Arte.anel(bctx, bx(s.x), by(s.y), Math.round(s.def.alcance / ART), s.tiro > 0 ? 'rgba(167,240,112,.6)' : 'rgba(167,240,112,.22)');
    }
    for (const m of jogo.minas) {
      if (m.armando > 0 && Math.floor(m.armando * 12) % 2) continue; // pisca enquanto arma
      Arte.sprite(bctx, Math.floor(t * 3) % 2 ? 'mina_0' : 'mina_1', bx(m.x), by(m.y));
    }

    // pragas, estruturas e o brócolis, de cima para baixo
    const ordem = jogo.inimigos.map((e) => ({ y: e.y, f: () => desenharPraga(e, t) }));
    for (const s of jogo.estruturas) if (s.def.tipo !== 'mina') ordem.push({ y: s.y, f: () => desenharEstrutura(s, t) });
    ordem.push({ y: j.y, f: () => desenharBrocolis(j, t) });
    ordem.sort((a, b) => a.y - b.y).forEach((o) => o.f());

    // armas orbitando; a que acabou de golpear salta na direção do golpe
    jogo.armas.forEach((a, i) => {
      let p = posicaoArma(i);
      if (a.golpe > 0) {
        const r = alcanceGolpe(a) * 0.7;
        p = { x: j.x + Math.cos(a.angulo) * r, y: j.y + Math.sin(a.angulo) * r };
      }
      Arte.sprite(bctx, 'arma_' + a.id, bx(p.x), by(p.y), { espelhar: Math.cos(a.angulo) < 0 });
    });

    // arcos dos golpes corpo a corpo
    for (const g of jogo.golpes) {
      const r = g.r / ART, cx = bx(g.x), cy = by(g.y);
      // o arco se abre do meio para as pontas enquanto dura
      const aberto = g.arco / 2 * Math.min(1, (0.16 - g.vida) / 0.08 + 0.35);
      for (let a = -aberto; a <= aberto; a += 1 / r) {
        const c = Math.cos(g.ang + a), s = Math.sin(g.ang + a);
        bctx.fillStyle = '#f4f4f4'; bctx.fillRect(Math.round(cx + c * r), Math.round(cy + s * r), 1, 1);
        bctx.fillStyle = 'rgba(244,244,244,.45)'; bctx.fillRect(Math.round(cx + c * (r - 2)), Math.round(cy + s * (r - 2)), 1, 1);
      }
    }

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
  textoPixel(final ? 'ONDA FINAL' : `ONDA ${jogo.onda}`, W / 2, m + 4 * u, 4 * u, ondaDeRainha() ? '#ef7d57' : '#ffcd75', 'center');
  if (jogo.perigo || jogo.infinito) {
    const modo = [jogo.perigo ? `PERIGO ${jogo.perigo}` : '', jogo.infinito ? 'INFINITO' : ''].filter(Boolean).join(' - ');
    textoPixel(modo, W - m, m + 3 * u, 2.5 * u, '#ef7d57', 'right');
  }
  const resto = Math.max(0, Math.ceil(jogo.duracaoOnda - jogo.tempoOnda));
  const rainhas = jogo.inimigos.filter((e) => PRAGAS[e.id].chefe);
  const rainha = rainhas[0];
  const grandao = rainha || jogo.inimigos.find((e) => PRAGAS[e.id].elite);
  textoPixel(rainha && resto === 0 ? 'FURIOSA!' : String(resto), W / 2, m + 14 * u, 6 * u, resto <= 5 ? '#e43b44' : '#f4f4f4', 'center');
  if (jogo.estado === 'coletando') {
    const final2 = ondaDeRainha();
    textoPixel(final2 ? 'RAINHA DERROTADA!' : 'ONDA COMPLETA!', W / 2, canvas.height * 0.3, 7 * u, '#a7f070', 'center');
  }
  if (grandao) {
    // com mais de uma Rainha a barra soma a vida de todas
    const grupo = rainha ? rainhas : [grandao];
    const frac = grupo.reduce((t, e) => t + Math.max(0, e.vida), 0) / (grupo[0].vidaMax * (rainha ? Math.max(grupo.length, jogo.rainhasNaOnda || 1) : 1));
    const nome = semAcento(PRAGAS[grandao.id].nome).toUpperCase() + (rainha && jogo.rainhasNaOnda > 1 ? ` X${rainhas.length}` : '');
    const lg = Math.min(180 * u, W - 90 * u); // em tela estreita não cobre o contador de sementes
    barraPixel(W / 2 - lg / 2, m + 22 * u, lg, 6 * u, frac, '#ef7d57', '#ffcd75', nome);
  }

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
  CLASSES, CLASSES_ARMA, CONQUISTAS, PERIGOS, comprar, travar, juntarArma, venderArma, gerarLoja, novaArma,
  recalcularConjuntos, contarClassesArma, bonusConjunto, chancesRaridade, ondaInfo, conquistar, liberado,
  get save() { return save; },
  get classes() { return classesEscolhidas; }, set classes(v) { classesEscolhidas = [...v]; desenharClasses(); },
  get perigo() { return perigoEscolhido; }, set perigo(v) { perigoEscolhido = v; desenharPerigo(); } };
