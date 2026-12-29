// Brocolator — arena de sobrevivência por ondas.
// Um brócolis enfrenta pragas da horta; as armas atiram sozinhas,
// as pragas largam sementes (XP + dinheiro) e entre as ondas há a loja.
'use strict';

const ARENA = { w: 1056, h: 594 };
let MUNDO = ARENA;
// ---------- roteiro das ondas ----------
// dur: segundos · ritmo: segundos entre grupos (no começo da onda é 30% mais lento, no fim 25% mais rápido)
// grupo: quantas pragas nascem juntas · mix: chance de cada praga
// max: limite de pragas vivas · novo: praga que estreia · especial: 'horda' | 'elite:<praga>' | 'rainha'
const ONDAS = [
  { dur: 20, ritmo: 1.6,  grupo: [1, 2], mix: { pulgao: 1 }, max: 25 },
  { dur: 25, ritmo: 1.7,  grupo: [1, 2], mix: { pulgao: 3, lagarta: 1 }, max: 30, novo: 'lagarta' },
  { dur: 30, ritmo: 1.6,  grupo: [1, 2], mix: { pulgao: 3, lagarta: 2 }, max: 35 },
  { dur: 35, ritmo: 1.5, grupo: [1, 3], mix: { pulgao: 3, lagarta: 2, lesma: 1 }, max: 40, novo: 'lesma' },
  { dur: 40, ritmo: 1.3,  grupo: [2, 3], mix: { pulgao: 3, lagarta: 2, lesma: 1 }, max: 45 },
  { dur: 45, ritmo: 1.3,  grupo: [2, 3], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1 }, max: 50, novo: 'besouro' },
  { dur: 50, ritmo: 1.25, grupo: [2, 4], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1 }, max: 55 },
  { dur: 50, ritmo: 1.25, grupo: [2, 4], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1, vespa: 1 }, max: 60, novo: 'vespa' },
  { dur: 55, ritmo: 1.1,  grupo: [2, 4], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1, vespa: 1 }, max: 65 },
  { dur: 55, ritmo: 1.05,  grupo: [3, 4], mix: { pulgao: 2, lagarta: 2, lesma: 1, besouro: 1, vespa: 1 }, max: 70 },
  { dur: 60, ritmo: 1.0, grupo: [3, 5], mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 1, vespa: 2 }, max: 75 },
  { dur: 60, ritmo: 1.0, grupo: [3, 5], mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 1, vespa: 2 }, max: 80 },
  { dur: 60, ritmo: 0.95,  grupo: [3, 6], mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 2, vespa: 2 }, max: 85 },
  { dur: 60, ritmo: 0.9,  grupo: [3, 6], mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 2, vespa: 2 }, max: 90 },
  { dur: 90, ritmo: 1.4,  grupo: [2, 4], mix: { pulgao: 3, lagarta: 2, lesma: 1, besouro: 1, vespa: 1 }, max: 70, especial: 'rainha' },
];
const ONDA_FINAL = ONDAS.length;
const MAX_ARMAS = 6;
const NIVEL_MAX = 4;   // nível máximo de uma arma
const MAX_PRAGAS = 160; // limite de pragas vivas, para o jogo não pesar

// ---------- dificuldade e roteiro da partida ----------
const PERIGOS = [
  { vida: 1, dano: 1 },
  { vida: 1, dano: 1 },
  { vida: 1, dano: 1 },
  { vida: 1.12, dano: 1.12 },
  { antecipar: true, vida: 1.26, dano: 1.26 },
  { antecipar: true, vida: 1.40, dano: 1.40, rainhas: 2 },
];
function descPerigo(n) {
  if (!n) return trad('A horta como ela é.', 'The garden as usual.');
  const partes = [n >= 3 ? trad('Joaninha, Casulo e Mariposa', 'Ladybug, Cocoon and Moth') : trad('Joaninha e Casulo', 'Ladybug and Cocoon')];
  if (n >= 2) partes.push(n >= 4 ? trad('pragas mais cedo e 3 encontros de elite ou horda', 'earlier pests and 3 elite or horde encounters') : trad('1 elite ou horda', '1 elite or horde'));
  if (n >= 3) partes.push('+' + Math.round((PERIGOS[n].vida - 1) * 100) + trad('% de vida e dano', '% health and damage'));
  if (n === 5) partes.push(trad('2 Rainhas na onda final', '2 Queens in the final wave'));
  return partes.join(' · ') + '.';
}

function ondaInfinita(n) {
  const k = n - ONDA_FINAL;
  const rainha = k % 5 === 0;
  return {
    dur: rainha ? 90 : 60, ritmo: Math.max(0.5, (rainha ? 1.2 : 0.9) - 0.02 * k), grupo: [3, 6],
    mix: { pulgao: 2, lagarta: 2, lesma: 2, besouro: 2, vespa: 2 },
    max: Math.min(MAX_PRAGAS, (rainha ? 70 : 90) + 4 * k),
    especial: rainha ? 'rainha' : undefined,
  };
}

// A feira e a arena consultam o mesmo roteiro, sorteado uma vez por partida.
function montarRoteiro(perigo) {
  const eventos = new Map();
  const elites = Object.keys(PRAGAS).filter(id => PRAGAS[id].elite);
  const disponiveis = [...elites];
  if (perigo >= 2) {
    const ondas = perigo >= 4 ? [7, 10, 13] : [9];
    const horda = escolher(ondas);
    for (const n of ondas) {
      const id = escolher(disponiveis);
      if (n === horda && Math.random() < 0.5) eventos.set(n, 'horda');
      else {
        eventos.set(n, 'elite:' + id);
        disponiveis.splice(disponiveis.indexOf(id), 1);
      }
    }
  }
  const cache = new Map();
  return (n) => {
    if (cache.has(n)) return cache.get(n);
    const base = n <= ONDA_FINAL ? ONDAS[n - 1] : ondaInfinita(n);
    const info = { ...base, mix: { ...base.mix } };
    if (eventos.has(n)) info.especial = eventos.get(n);
    if (perigo >= 2 && n > ONDA_FINAL) {
      const ciclo = (n - ONDA_FINAL) % 5;
      if (ciclo === 2) info.especial = 'horda';
      if (ciclo === 4) info.especial = 'elite:' + escolher(elites);
    }
    for (const [id, p] of Object.entries(PRAGAS)) {
      if (!p.perigoMin || perigo < p.perigoMin) continue;
      const estreia = PERIGOS[perigo].antecipar ? p.antecipada : p.estreia;
      if (n >= estreia) info.mix[id] = 0.45;
      if (n === estreia) info.novo = id;
    }
    cache.set(n, info);
    return info;
  };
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
function saveVazio() { return { v: 2, veteranas: [], perigoMax: 0, perigo: 0, classes: [], conquistas: {}, pragas: 0, recordes: {} }; }
function carregarSave() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_SAVE));
    if (s && (s.v === 1 || s.v === 2)) {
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
      // Preserve as classes já usadas sem conceder conquistas ou itens retroativamente.
      if (s.v === 1) o.veteranas = [...new Set([...o.classes, ...Object.keys(o.recordes).flatMap(k => k.split('+'))])];
      else if (Array.isArray(s.veteranas)) o.veteranas = s.veteranas.filter(id => typeof id === 'string');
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
// Algumas conquistas também liberam uma classe.
const CONQUISTAS = [
  { id: 'onda10',     nome: trad('Calo na mão', 'Calloused Hands'),        desc: trad('Chegue à onda 10.', 'Reach wave 10.'),                               libera: { tipo: 'classe', id: 'capinador' } },
  { id: 'vitoria',    nome: trad('Horta salva', 'Garden Saved'),        desc: trad('Derrote a Lagarta-Rainha.', 'Defeat the Caterpillar Queen.'),                       libera: { tipo: 'classe', id: 'feirante' } },
  { id: 'elite',      nome: trad('Caça grande', 'Big Game'),        desc: trad('Derrote uma elite.', 'Defeat an elite.'),                              classeExtra: 'artilheiro', libera: { tipo: 'arma', id: 'nabo' } },
  { id: 'pragas500',  nome: trad('Dedetizador', 'Exterminator'),        desc: trad('Elimine 500 pragas, somando as partidas.', 'Defeat 500 pests across runs.'),        classeExtra: 'composteiro', libera: { tipo: 'arma', id: 'foice' } },
  { id: 'poupador',   nome: trad('Pé-de-meia', 'Nest Egg'),         desc: trad('Tenha 150 sementes guardadas.', 'Save up 150 seeds.'),                   classeExtra: 'estoqueiro', libera: { tipo: 'item', id: 'composteira' } },
  { id: 'arsenal',    nome: trad('Arsenal completo', 'Full Arsenal'),   desc: trad('Tenha 6 armas ao mesmo tempo.', 'Equip 6 weapons at once.'),                   classeExtra: 'pimenteiro', libera: { tipo: 'item', id: 'agulha' } },
  { id: 'conjunto4',  nome: trad('Tudo combinando', 'Matching Set'),    desc: trad('Tenha 4 armas da mesma classe.', 'Equip 4 weapons of the same class.'),                  classeExtra: 'ramalhudo', libera: { tipo: 'item', id: 'fermento' } },
  { id: 'perigo1',    nome: trad('Gosto pelo risco', 'Risk Taker'),   desc: trad('Vença no Perigo 1 ou maior.', 'Win on Danger 1 or higher.'),                     classeExtra: 'cacto', libera: { tipo: 'item', id: 'molho' } },
  { id: 'perigo3',    nome: trad('Casca dura', 'Thick Skin'),         desc: trad('Vença no Perigo 3 ou maior.', 'Win on Danger 3 or higher.'),                     libera: { tipo: 'item', id: 'coroa' } },
  { id: 'infinito20', nome: trad('Sem hora para parar', 'No Bedtime'), desc: trad('Chegue à onda 20 no modo infinito.', 'Reach wave 20 in endless mode.'),             libera: { tipo: 'item', id: 'minhocario' } },
  { id: 'fusao', nome: trad('Enxerto', 'Graft'), desc: trad('Combine duas armas.', 'Merge two weapons.'), libera: { tipo: 'classe', id: 'enxertador' } },
  { id: 'onda5', nome: trad('Fôlego', 'Stamina'), desc: trad('Chegue à onda 5.', 'Reach wave 5.'), libera: { tipo: 'classe', id: 'corredor' } },
  { id: 'engenho8', nome: trad('Pólen', 'Pollen'), desc: trad('Chegue à onda 8 com o Inventor.', 'Reach wave 8 as the Inventor.'), libera: { tipo: 'classe', id: 'polinizador' } },
  { id: 'ganhou-semeador', nome: trad('Safra única', 'Single Crop'), desc: trad('Vença com o Semeador.', 'Win as the Sower.'), libera: { tipo: 'classe', id: 'monocultor' } },
  { id: 'ganhou-guardiao', nome: trad('Vigia', 'Lookout'), desc: trad('Vença com o Guardião.', 'Win as the Guardian.'), libera: { tipo: 'classe', id: 'espantalho' } },
  { id: 'ganhou-inventor', nome: trad('Enxame', 'Swarm'), desc: trad('Vença com o Inventor.', 'Win as the Inventor.'), libera: { tipo: 'classe', id: 'apicultor' } },
  { id: 'ganhou-feirante', nome: trad('Bons negócios', 'Good Deals'), desc: trad('Vença com o Feirante.', 'Win as the Vendor.'), libera: { tipo: 'classe', id: 'mascate' } },
  { id: 'ganhou-geada', nome: trad('Frente fria', 'Cold Front'), desc: trad('Vença na Geada.', 'Win in Frost.'), libera: { tipo: 'classe', id: 'orvalhista' } },
  { id: 'ganhou-clareira', nome: trad('Tempestade', 'Thunderstorm'), desc: trad('Vença na Clareira.', 'Win in the Clearing.'), libera: { tipo: 'classe', id: 'pararaios' } },
  { id: 'ganhou-bosqueLunar', nome: trad('Lua cheia', 'Full Moon'), desc: trad('Vença no Bosque Lunar.', 'Win in the Moonlit Grove.'), libera: { tipo: 'classe', id: 'noturno' } },
];
function requisito(tipo, id) {
  return CONQUISTAS.find(c => (c.libera.tipo === tipo && c.libera.id === id) ||
    (tipo === 'classe' && c.classeExtra === id));
}
function premios(c) {
  return nomeLiberado(c.libera) + (c.classeExtra ? ' · ' + nomeLiberado({ tipo: 'classe', id: c.classeExtra }) : '');
}
function liberado(tipo, id) {
  if (tipo === 'classe' && save.veteranas.includes(id)) return true;
  const c = requisito(tipo, id);
  return !c || !!save.conquistas[c.id];
}
function nomeLiberado({ tipo, id }) {
  if (tipo === 'classe') return trad('Classe ', 'Class ') + CLASSES[id].nome;
  if (tipo === 'arma') return trad('Arma ', 'Weapon ') + ARMAS[id].nome;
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
  const d = document.createElement('span'); d.textContent = trad('Liberou: ', 'Unlocked: ') + premios(c);
  txt.append(t, d);
  el.append(img, txt);
  $('avisos').appendChild(el);
  setTimeout(() => el.remove(), 5000);
}

// ---------- atributos ----------
const NOMES_ATRIB = {
  vidaMax: trad('Vida máx.', 'Max HP'), regen: trad('Regeneração', 'Regeneration'), dano: trad('Dano %', 'Damage %'), velAtaque: trad('Vel. ataque %', 'Attack speed %'),
  velocidade: trad('Velocidade %', 'Speed %'), alcance: trad('Alcance', 'Range'), armadura: trad('Armadura', 'Armor'), critico: trad('Crítico %', 'Critical chance %'),
  coleta: trad('Coleta', 'Pickup range'), sorte: trad('Sorte', 'Luck'), rouboVida: trad('Roubo de vida %', 'Life steal %'), engenho: trad('Engenho %', 'Engineering %'), colheita: trad('Colheita', 'Harvesting'),
};

function atributosIniciais() {
  return { vidaMax: 12, regen: 0, dano: 0, velAtaque: 0, velocidade: 0, alcance: 0,
    armadura: 0, critico: 5, coleta: 0, sorte: 0, rouboVida: 0, engenho: 0, colheita: 0 };
}

// ---------- armas ----------
// tipo: 'tiro' (projétil), 'leque' (vários projéteis), 'aura' (dano em volta), 'bomba' (explode),
// 'golpe' (corpo a corpo: acerta todas as pragas dentro de um arco na frente; `arco` em radianos,
// `empurrao` = força com que arremessa). O alcance do golpe cresce só com metade do atributo Alcance.
const ARMAS = {
  machado: { nome: trad('Machado de Madeira', 'Wooden Axe'), tipo: 'golpe', dano: 22, cd: 1.6, alcance: 115, arco: 2, preco: 16,
    classes: ['lamina', 'raiz'], desc: trad('Golpe pesado em arco.', 'Heavy sweeping strike.') },
  garfo: { nome: trad('Garfo de Jardim', 'Garden Fork'), tipo: 'golpe', dano: 5, cd: 1, alcance: 140, arco: 1, preco: 18,
    classes: ['lamina', 'perfurante'], desc: trad('Três estocadas por ataque.', 'Three thrusts per attack.') },
  cipo: { nome: trad('Chicote de Cipó', 'Vine Whip'), tipo: 'golpe', dano: 7, cd: 1, alcance: 185, arco: 1.6, preco: 20,
    classes: ['lamina'], desc: trad('Puxa as pragas para perto.', 'Pulls pests closer.') },
  tesoura: { nome: trad('Tesoura de Poda', 'Pruning Shears'), tipo: 'golpe', dano: 4, cd: 0.5, alcance: 88, arco: 1.4, preco: 22,
    classes: ['lamina'], desc: trad('Cortes rápidos causam sangramento.', 'Quick cuts cause bleeding.') },
  coco: { nome: trad('Martelo de Coco', 'Coconut Hammer'), tipo: 'golpe', dano: 11, cd: 1.7, alcance: 106, arco: 1.2, preco: 24,
    classes: ['estouro', 'raiz'], desc: trad('O impacto explode e atordoa.', 'Explodes on impact and stuns pests.') },
  luvas: { nome: trad('Luvas de Espinho', 'Thorn Gloves'), tipo: 'golpe', dano: 3, cd: 0.23, alcance: 70, arco: 1, preco: 26,
    classes: ['raiz'], desc: trad('Série rápida de socos.', 'A quick flurry of punches.') },
  azeitona: { nome: trad('Estilingue de Azeitona', 'Olive Slingshot'), tipo: 'tiro', dano: 6, cd: 0.95, alcance: 345, vel: 540, raio: 7, preco: 16,
    classes: ['grao'], desc: trad('Ricocheteia entre até três pragas.', 'Bounces between up to three pests.') },
  banana: { nome: trad('Bumerangue de Banana', 'Banana Boomerang'), tipo: 'tiro', dano: 6, cd: 1.1, alcance: 300, vel: 480, raio: 7, perfura: 999, preco: 18,
    classes: ['perfurante'], desc: trad('Atinge na ida e na volta.', 'Hits on the way out and back.') },
  lentilha: { nome: trad('Metralhadora de Lentilha', 'Lentil Machine Gun'), tipo: 'tiro', dano: 2, cd: 0.2, alcance: 270, vel: 610, raio: 7, preco: 20,
    classes: ['grao'], desc: trad('Dispara uma sequência de lentilhas.', 'Fires a burst of lentils.') },
  melancia: { nome: trad('Canhão de Melancia', 'Watermelon Cannon'), tipo: 'tiro', dano: 12, cd: 1.7, alcance: 380, vel: 390, raio: 7, preco: 22,
    classes: ['grao', 'estouro'], desc: trad('Espalha sementes ao atingir o alvo.', 'Scatters seeds on impact.') },
  aspargo: { nome: trad('Arco de Aspargo', 'Asparagus Bow'), tipo: 'tiro', dano: 25, cd: 1.6, alcance: 525, vel: 950, raio: 7, perfura: 4, preco: 24,
    classes: ['perfurante'], desc: trad('Carrega uma flecha perfurante.', 'Charges a piercing arrow.') },
  tomate: { nome: trad('Lançador de Tomate', 'Tomato Launcher'), tipo: 'tiro', dano: 6, cd: 1.4, alcance: 330, vel: 420, raio: 7, preco: 26,
    classes: ['estouro'], desc: trad('Deixa uma poça que fere por 3 s.', 'Leaves a damaging puddle for 3s.') },
  cogumelo: { nome: trad('Cogumelo Venenoso', 'Poison Mushroom'), tipo: 'tiro', dano: 4, cd: 0.75, alcance: 310, vel: 510, raio: 7, preco: 16,
    classes: ['tempero'], desc: trad('Veneno acumulável por 3 s.', 'Stacking poison for 3s.') },
  hortela: { nome: trad('Hortelã Glacial', 'Frost Mint'), tipo: 'tiro', dano: 5, cd: 0.8, alcance: 320, vel: 550, raio: 7, preco: 18,
    classes: ['tempero'], desc: trad('Desacelera e congela no segundo acerto.', 'Slows and freezes on the second hit.') },
  fantasma: { nome: trad('Pimenta Fantasma', 'Ghost Pepper'), tipo: 'tiro', dano: 5, cd: 1.1, alcance: 330, vel: 500, raio: 7, preco: 20,
    classes: ['tempero'], desc: trad('Espalha fogo entre pragas próximas.', 'Spreads fire between nearby pests.') },
  limao: { nome: trad('Limão Elétrico', 'Electric Lemon'), tipo: 'tiro', dano: 6, cd: 1.1, alcance: 300, vel: 640, raio: 7, preco: 22,
    classes: ['tempero'], desc: trad('Raios saltam entre pragas.', 'Lightning jumps between pests.') },
  cebola: { nome: trad('Cebola Tóxica', 'Toxic Onion'), tipo: 'aura', dano: 3, cd: 0.8, alcance: 110, preco: 24,
    classes: ['raiz', 'tempero'], desc: trad('Libera gás venenoso ao redor.', 'Releases poison gas around you.') },
  solar: { nome: trad('Girassol Solar', 'Solar Sunflower'), tipo: 'feixe', dano: 2, cd: 0.16, alcance: 370, preco: 26,
    classes: ['grao'], desc: trad('Feixe contínuo no alvo mais próximo.', 'Continuous beam aimed at the nearest target.') },
  colmeia: { nome: trad('Colmeia', 'Beehive'), tipo: 'tiro', dano: 9, cd: 1, alcance: 450, vel: 300, raio: 7, preco: 16,
    classes: ['engenharia'], desc: trad('Lança abelhas perseguidoras.', 'Launches homing bees.') },
  bobina: { nome: trad('Bobina de Cobre', 'Copper Coil'), tipo: 'feixe', dano: 9, cd: 1.25, alcance: 280, preco: 18,
    classes: ['engenharia'], desc: trad('Descarga elétrica em cadeia.', 'Chain lightning.') },
  minhoca: { nome: trad('Minhoca Mecânica', 'Mechanical Worm'), tipo: 'tiro', dano: 8, cd: 1.4, alcance: 450, vel: 230, raio: 7, perfura: 2, preco: 20,
    classes: ['engenharia', 'perfurante'], desc: trad('Persegue e atravessa três pragas.', 'Chases and pierces three pests.') },
  carnivora: { nome: trad('Planta Carnívora', 'Carnivorous Plant'), tipo: 'golpe', dano: 13, cd: 0.95, alcance: 130, arco: 1.25, preco: 22,
    classes: ['engenharia', 'lamina'], desc: trad('Morde alvos próximos.', 'Bites nearby targets.') },
  batata: { nome: trad('Batata Explosiva', 'Explosive Potato'), tipo: 'mina', dano: 25, cd: 2, alcance: 105, preco: 24,
    classes: ['engenharia', 'estouro'], desc: trad('Planta até quatro minas por vez.', 'Plants up to four mines at once.') },
  vampiro: { nome: trad('Alho Vampiro', 'Vampire Garlic'), tipo: 'aura', dano: 3, cd: 0.7, alcance: 88, preco: 26,
    classes: ['tempero'], desc: trad('Cada acerto tem 8% de chance de curar.', 'Each hit has an 8% chance to heal.') },
  trevo: { nome: trad('Trevo Dourado', 'Golden Clover'), tipo: 'tiro', dano: 5, cd: 0.9, alcance: 310, vel: 540, raio: 7, preco: 16,
    classes: ['grao'], desc: trad('15% de chance de soltar uma semente extra.', '15% chance to drop an extra seed.') },
  espinhos: { nome: trad('Espinhos de Cacto', 'Cactus Spines'), tipo: 'aura', dano: 3, cd: 0.65, alcance: 96, preco: 18,
    classes: ['raiz'], desc: trad('Soma metade da armadura ao dano base.', 'Adds half your armor to base damage.') },
  orbital: { nome: trad('Flor Orbital', 'Orbital Flower'), tipo: 'orbita', dano: 7, cd: 0.35, alcance: 100, preco: 20,
    classes: ['grao', 'lamina'], desc: trad('Três pétalas ferem ao girar ao seu redor.', 'Three petals deal damage as they orbit you.') },
  enxada:   { nome: trad('Enxada', 'Hoe'),              tipo: 'golpe', dano: 9,  cd: 0.85, alcance: 115, arco: 1.5, preco: 16,
    classes: ['lamina', 'raiz'], desc: trad('Corpo a corpo: golpe em arco que acerta tudo na frente.', 'Melee sweep that hits everything in front of you.') },
  foice:    { nome: trad('Foice de Colheita', 'Harvest Scythe'),   tipo: 'golpe', dano: 6,  cd: 1.0,  alcance: 120, arco: 2.8, preco: 22,
    classes: ['lamina', 'grao'], desc: trad('Corpo a corpo: varre quase meia-volta em torno de você.', 'Melee sweep covering almost half a circle.') },
  nabo:     { nome: trad('Porrete de Nabo', 'Turnip Club'),     tipo: 'golpe', dano: 17, cd: 1.5,  alcance: 95,  arco: 1.1, empurrao: 420, preco: 24,
    classes: ['lamina', 'estouro'], desc: trad('Corpo a corpo: pancada forte que arremessa as pragas.', 'Heavy melee strike that knocks pests back.') },
  ervilha:  { nome: trad('Atirador de Ervilha', 'Pea Shooter'), tipo: 'tiro',  dano: 5,  cd: 0.75, alcance: 330, vel: 620, cor: '#8fd14f', raio: 5, preco: 15,
    classes: ['grao'], desc: trad('Dispara ervilhas no inimigo mais próximo.', 'Fires peas at the nearest enemy.') },
  cenoura:  { nome: trad('Lança de Cenoura', 'Carrot Spear'),    tipo: 'tiro',  dano: 9,  cd: 0.95, alcance: 160, vel: 900, cor: '#ff8c2a', raio: 6, preco: 18, perfura: 1,
    classes: ['raiz', 'perfurante'], desc: trad('Estocada curta e forte. Perfura 1 inimigo.', 'Short, powerful thrust. Pierces 1 enemy.') },
  pimenta:  { nome: trad('Pimenta Ardida', 'Hot Pepper'),      tipo: 'tiro',  dano: 6,  cd: 1.15, alcance: 300, vel: 520, cor: '#e8322a', raio: 7, preco: 22, perfura: 3,
    classes: ['tempero', 'perfurante'], desc: trad('Atravessa até 3 inimigos.', 'Pierces up to 3 enemies.') },
  milho:    { nome: trad('Pipoqueira', 'Popcorn Maker'),          tipo: 'leque', dano: 3,  cd: 1.2,  alcance: 260, vel: 560, cor: '#ffe066', raio: 4, preco: 20, qtd: 4, abertura: 0.6,
    classes: ['grao', 'estouro'], desc: trad('Leque de 4 pipocas. Ótima de perto.', 'Fires 4 kernels in a fan. Great at close range.') },
  alho:     { nome: trad('Bafo de Alho', 'Garlic Breath'),        tipo: 'aura',  dano: 3,  cd: 0.5,  alcance: 85,  cor: 'rgba(240,240,210,.18)', preco: 20,
    classes: ['raiz', 'tempero'], desc: trad('Fere tudo que chegar perto.', 'Hurts everything that gets close.') },
  abobora:  { nome: trad('Abóbora Explosiva', 'Explosive Pumpkin'),   tipo: 'bomba', dano: 12, cd: 1.9,  alcance: 340, vel: 380, cor: '#ff9d1c', raio: 9, preco: 28, explosao: 70,
    classes: ['estouro'], desc: trad('Explode e fere em área.', 'Explodes and deals area damage.') },
};

// ---------- classes das armas (conjuntos) ----------
// Uma arma pode ter mais de uma classe e conta para todas. Com 2 ou mais armas da mesma classe
// o conjunto dá um bônus; `bonus` tem o valor para 2, 3, 4, 5 e 6 armas.
const CLASSES_ARMA = {
  engenharia: { nome: trad('Engenharia', 'Engineering'), cor: '#c9b0ff', atrib: 'engenho', bonus: [10, 20, 30, 40, 50] },
  grao:       { nome: trad('Grão', 'Grain'),       cor: '#a7f070', atrib: 'velAtaque', bonus: [6, 12, 18, 24, 30] },
  raiz:       { nome: trad('Raiz', 'Root'),       cor: '#ef7d57', atrib: 'armadura',  bonus: [1, 2, 3, 4, 5] },
  tempero:    { nome: trad('Tempero', 'Spice'),    cor: '#e43b44', atrib: 'dano',      bonus: [5, 10, 15, 20, 25] },
  perfurante: { nome: trad('Perfurante', 'Piercing'), cor: '#73eff7', atrib: 'alcance',   bonus: [20, 40, 60, 80, 100] },
  estouro:    { nome: trad('Estouro', 'Blast'),    cor: '#ffcd75', atrib: 'critico',   bonus: [4, 8, 12, 16, 20] },
  lamina:     { nome: trad('Lâmina', 'Blade'),     cor: '#f4f4f4', atrib: 'rouboVida', bonus: [1, 2, 3, 4, 5] },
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
const CLASSES = {
  jardineiro: { nome: trad('Jardineiro', 'Gardener'), grupo: trad('Sobrevivência', 'Survival'), arma: 'ervilha', efeito: { dano: -10 },
    desc: trad('Cura 2 de vida a cada 20 sementes coletadas', 'Heal 2 HP per 20 seeds collected'), limite: trad('−10% de dano', '−10% damage') },
  ceifador: { nome: trad('Ceifador', 'Reaper'), grupo: trad('Ataque', 'Attack'), arma: 'foice', efeito: { vidaMax: -4 },
    desc: trad('Cada 5º golpe é crítico', 'Every fifth hit is critical'), limite: trad('−4 de vida máxima', '−4 max HP') },
  semeador: { nome: trad('Semeador', 'Sower'), grupo: trad('Ataque', 'Attack'), arma: 'milho', efeito: { alcance: -40 },
    desc: trad('Cada 4º disparo sai em dobro', 'Every fourth shot fires twice'), limite: trad('−40 de alcance', '−40 range') },
  guardiao: { nome: trad('Guardião', 'Guardian'), grupo: trad('Sobrevivência', 'Survival'), arma: 'alho', efeito: { velocidade: -15 },
    desc: trad('Bloqueia um golpe a cada 12 s', 'Block one hit every 12s'), limite: trad('−15% de velocidade', '−15% speed') },
  catador: { nome: trad('Catador', 'Gatherer'), grupo: trad('Economia', 'Economy'), arma: 'ervilha', efeito: { coleta: 60, velAtaque: -15 },
    desc: trad('Coleta de longe e ganha 1 de vida máxima a cada 40 sementes coletadas', 'Collect from afar and gain 1 max HP per 40 seeds collected'), limite: trad('−15% de velocidade de ataque', '−15% attack speed') },
  pimenteiro: { nome: trad('Pimenteiro', 'Chili Farmer'), grupo: trad('Ataque', 'Attack'), arma: 'pimenta', efeito: { vidaMax: -3 },
    desc: trad('Críticos incendeiam pragas próximas', 'Critical hits ignite nearby pests'), limite: trad('−3 de vida máxima', '−3 max HP') },
  artilheiro: { nome: trad('Artilheiro', 'Gunner'), grupo: trad('Ataque', 'Attack'), arma: 'abobora', efeito: { velAtaque: -20 },
    desc: trad('Explosões têm raio 35% maior', '35% larger explosion radius'), limite: trad('−20% de velocidade de ataque', '−20% attack speed') },
  inventor: { nome: 'Inventor', grupo: trad('Engenho', 'Engineering'), arma: 'bobina', efeito: { dano: -25 }, item: 'girassol',
    desc: trad('Começa com um Girassol e ganha 5 de engenho por estrutura', 'Start with a Sunflower and gain 5 engineering per structure'), limite: trad('−25% de dano das armas', '−25% weapon damage') },
  capinador: { nome: trad('Capinador', 'Weeder'), grupo: trad('Sobrevivência', 'Survival'), arma: 'enxada', efeito: {},
    desc: trad('Cura 1 ao atingir 3 pragas no mesmo golpe', 'Heal 1 HP when hitting 3 pests in one strike'), limite: trad('Só usa armas corpo a corpo', 'Melee weapons only') },
  feirante: { nome: trad('Feirante', 'Vendor'), grupo: trad('Economia', 'Economy'), arma: 'ervilha', efeito: { dano: -15 },
    desc: trad('Primeira compra de cada feira pela metade do preço', 'First purchase at each shop is half price'), limite: trad('−15% de dano', '−15% damage') },
  enxertador: { nome: trad('Enxertador', 'Grafter'), grupo: trad('Engenho', 'Engineering'), arma: 'cenoura', efeito: {}, max: 4,
    desc: trad('Combinar armas dá +3% de dano permanente', 'Merging weapons grants +3% permanent damage'), limite: trad('Só 4 espaços de arma', 'Only 4 weapon slots') },
  monocultor: { nome: trad('Monocultor', 'Monoculturist'), grupo: trad('Ataque', 'Attack'), arma: 'nabo', efeito: { velAtaque: 120 }, max: 1,
    desc: trad('A arma inicial sobe de nível nas ondas 4, 8 e 12. +120% de velocidade de ataque', 'Starting weapon upgrades on waves 4, 8 and 12. +120% attack speed'), limite: trad('Só pode usar essa arma', 'Starting weapon only') },
  ramalhudo: { nome: trad('Ramalhudo', 'Brancher'), grupo: trad('Ataque', 'Attack'), arma: 'ervilha', efeito: {}, max: 9,
    desc: trad('Até 9 armas. Começa com duas', 'Hold up to 9 weapons. Start with two'), limite: trad('−4% de dano por arma equipada', '−4% damage per equipped weapon') },
  polinizador: { nome: trad('Polinizador', 'Pollinator'), grupo: trad('Engenho', 'Engineering'), arma: 'banana', efeito: { dano: -20 },
    desc: trad('Acertar uma praga marca outra próxima para receber metade do dano', 'Hits mark a nearby pest to take half damage'), limite: trad('−20% de dano direto', '−20% direct damage') },
  espantalho: { nome: trad('Espantalho', 'Scarecrow'), grupo: trad('Sobrevivência', 'Survival'), arma: 'alho', efeito: {},
    desc: trad('Parado por 1 s, ganha 6 de armadura e dobra o raio das auras', 'Stand still for 1s to gain 6 armor and double aura radius'), limite: trad('−25% de dano em movimento', '−25% damage while moving') },
  corredor: { nome: trad('Corredor', 'Runner'), grupo: trad('Ataque', 'Attack'), arma: 'cenoura', efeito: {},
    desc: trad('A cada 5 s correndo, solta uma rajada circular', 'Fire a circular burst every 5s of running'), limite: trad('Perde a carga ao parar', 'Stopping resets charge') },
  apicultor: { nome: trad('Apicultor', 'Beekeeper'), grupo: trad('Engenho', 'Engineering'), arma: 'colmeia', efeito: {}, max: 3,
    desc: trad('Cada estrutura gera uma abelha que persegue pragas', 'Each structure spawns a bee that chases pests'), limite: trad('Só 3 espaços de arma', 'Only 3 weapon slots') },
  composteiro: { nome: trad('Composteiro', 'Composter'), grupo: trad('Economia', 'Economy'), arma: 'cogumelo', efeito: {},
    desc: trad('Cada 10 pragas envenenadas rendem 3 sementes extras', 'Gain 3 extra seeds per 10 poisoned pests'), limite: trad('Itens custam 15% a mais', 'Items cost 15% more') },
  estoqueiro: { nome: trad('Estoqueiro', 'Stockpiler'), grupo: trad('Economia', 'Economy'), arma: 'milho', efeito: { dano: -20 },
    desc: trad('Cada 20 sementes guardadas dão +5% de dano, até +50%', '+5% damage per 20 saved seeds, up to +50%'), limite: trad('−20% de dano base', '−20% base damage') },
  orvalhista: { nome: trad('Orvalhista', 'Dewkeeper'), grupo: trad('Sobrevivência', 'Survival'), arma: 'hortela', efeito: { velAtaque: -20 },
    desc: trad('Congela as pragas ao redor ao perder vida, a cada 5 s', 'Freeze nearby pests when hurt, once every 5s'), limite: trad('−20% de velocidade de ataque', '−20% attack speed') },
  cacto: { nome: trad('Cacto', 'Cactus'), grupo: trad('Sobrevivência', 'Survival'), arma: 'espinhos', efeito: { armadura: 4 },
    desc: trad('Devolve 3 vezes a armadura em dano de área ao ser atingido. Começa com 4 de armadura', 'Start with 4 armor. When hit, deal triple your armor as area damage'), limite: trad('Sem regeneração passiva', 'No passive regeneration') },
  mascate: { nome: trad('Mascate', 'Peddler'), grupo: trad('Economia', 'Economy'), arma: 'banana', efeito: {},
    desc: trad('Primeira troca de ofertas grátis. Revenda pelo preço cheio da compra', 'First reroll free. Resell at full purchase price'), limite: trad('Só 3 ofertas por vez', 'Only 3 offers at a time') },
  pararaios: { nome: trad('Para-raios', 'Lightning Rod'), grupo: trad('Engenho', 'Engineering'), arma: 'bobina', efeito: {},
    desc: trad('Raios saltam para mais uma praga por estrutura, até 4 extras', 'Lightning jumps to one extra pest per structure, up to 4 extra'), limite: trad('−35% de dano não elétrico', '−35% non-electric damage') },
  noturno: { nome: trad('Noturno', 'Night Owl'), grupo: trad('Ataque', 'Attack'), arma: 'foice', efeito: {},
    desc: trad('Abaixo de meia vida, dobra a velocidade de ataque e ganha 8% de roubo de vida', 'Below half HP, double attack speed and gain 8% life steal'), limite: trad('Curas só alcançam 60% da vida máxima', 'Healing capped at 60% of max HP') },
};
// Saves antigos podem ter várias classes. Preserva a primeira válida e os recordes.
function selecionarClasse(ids) {
  return [ids.find(id => Object.hasOwn(CLASSES, id) && liberado('classe', id)) || 'jardineiro'];
}
let classesEscolhidas = selecionarClasse(save.classes);
let perigoEscolhido = clamp(save.perigo | 0, 0, Math.min(save.perigoMax, PERIGOS.length - 1));
const todasClasses = trad('Todas', 'All');
let filtroClasse = todasClasses;
function classe(id) { return jogo.classes[0] === id; }
function limiteArmas() { return CLASSES[jogo.classes[0]].max || MAX_ARMAS; }
function nomeArma(a) { return a.ima ? trad('Ímã de Sementes', 'Seed Magnet') : ARMAS[a.id].nome; }
function spriteArma(a) { return a.ima ? 'item_ima' : 'arma_' + a.id; }
function armaInicial() { return CLASSES[classesEscolhidas[0]].arma; }

function fmtEfeito(k, v) {
  const nome = NOMES_ATRIB[k], pct = nome.endsWith(' %');
  return `${v > 0 ? '+' : '−'}${Math.abs(v)}${pct ? '%' : ''} ${pct ? nome.slice(0, -2) : nome}`;
}
function novaArma(id, nivel = 1) {
  return { id, nivel, recarga: rand(0, 0.4), angulo: 0, golpe: 0 };
}

// ---------- raridade ----------
// Vale para os itens da feira, as melhorias de nível e o nível das armas oferecidas (I a IV).
// A chance de sair coisa melhor cresce com a onda e com a Sorte.
const RARIDADES = [null,
  { nome: trad('Comum', 'Common'),    cor: '#94b0c2' },
  { nome: trad('Incomum', 'Uncommon'),  cor: '#41a6f6' },
  { nome: trad('Raro', 'Rare'),     cor: '#c9b0ff' },
  { nome: trad('Lendário', 'Legendary'), cor: '#ef7d57' },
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
function noturnoAtivo() {
  return classe('noturno') && jogo.jogador.vida < jogo.atrib.vidaMax / 2;
}

function danoArma(arma) {
  const def = ARMAS[arma.id];
  const extra = arma.id === 'espinhos' ? jogo.atrib.armadura / 2 : 0;
  let bonus = jogo.atrib.dano;
  if (def.classes.includes('engenharia')) bonus += jogo.atrib.engenho;
  if (classe('ramalhudo')) bonus -= 4 * jogo.armas.length;
  if (classe('estoqueiro')) bonus += Math.min(50, 5 * Math.floor(jogo.sementes / 20));
  if (classe('espantalho') && !jogo.parado) bonus -= 25;
  if (classe('pararaios') && !['limao', 'bobina'].includes(arma.id)) bonus -= 35;
  return (def.dano + extra) * (1 + 0.6 * (arma.nivel - 1)) * Math.max(0.1, 1 + bonus / 100);
}

function raioAura(a) {
  const r = ARMAS[a.id].alcance + jogo.atrib.alcance * 0.3 + 10 * (a.nivel - 1);
  return r * (classe('espantalho') && jogo.parado >= 1 ? 2 : 1);
}

function rajada(pos, qtd, dano) {
  for (let i = 0; i < qtd; i++) {
    const ang = 2 * Math.PI * i / qtd;
    jogo.tiros.push({ x: pos.x, y: pos.y, arma: 'ervilha', dano, raio: 6,
      vx: 490 * Math.cos(ang), vy: 490 * Math.sin(ang), alcance: 320,
      percorrido: 0, perfura: 0, atingidos: new Set() });
  }
}

function raio(origem, destino, cor) {
  jogo.raios.push({ x: origem.x, y: origem.y, alvo: destino, cor, vida: 0.13 });
}

function encadear(origem, dano, saltos, cor) {
  const vistos = new Set([origem]);
  if (classe('pararaios') && cor === '#73eff7') saltos += Math.min(4, jogo.estruturas.length);
  for (let i = 0; i < saltos; i++) {
    const alvo = maisProximo(origem.x, origem.y, 190, vistos);
    if (!alvo) break;
    vistos.add(alvo);
    raio(origem, alvo, cor);
    ferirPraga(alvo, dano, origem);
    origem = alvo;
    dano *= 0.8;
  }
}

function incendiar(e, dano) {
  e.fogo = 3;
  e.chama = Math.max(e.chama || 0, dano);
}

function efeitoAcerto(e, id, dano) {
  switch (id) {
    case 'tesoura': e.sangue = 3; e.corte = dano * 0.25; break;
    case 'hortela':
      if (e.frio > 0) e.gelo = 0.65;
      e.frio = 2;
      break;
    case 'cogumelo': case 'cebola':
      e.veneno = 3;
      e.toxina = (e.toxina || 0) + dano * 0.2;
      if (classe('composteiro') && !e.contada) {
        e.contada = true;
        if (++jogo.envenenadas % 10 === 0) somarSementes(3);
      }
      break;
    case 'fantasma':
      for (const o of jogo.inimigos) if (dist2(e, o) < 115 ** 2) incendiar(o, dano * 0.35);
      break;
    case 'vampiro': if (Math.random() < 0.08) curar(1); break;
    case 'trevo':
      if (Math.random() < 0.15) jogo.gotas.push({ x: e.x, y: e.y, valor: 1 });
      break;
    case 'tomate':
      jogo.campos.push({ x: e.x, y: e.y, vida: 3, pulso: 0, dano: dano * 0.45 });
      break;
    case 'melancia': rajada(e, 8, dano * 0.45); break;
    case 'azeitona': encadear(e, dano * 0.8, 2, '#a7f070'); break;
    case 'limao': case 'bobina': encadear(e, dano * 0.8, 3, '#73eff7'); break;
  }
}

// Efeitos periódicos não geram novos críticos, roubo de vida nem cadeias.
function atualizarEstados(e, dt) {
  for (const k of ['frio', 'gelo', 'veneno', 'sangue', 'fogo']) {
    if (e[k] > 0) e[k] -= dt;
  }
  if (!(e.veneno > 0)) e.toxina = 0;
  if (!(e.fogo > 0)) e.chama = 0;
  const dano = e.toxina + e.chama + (e.sangue > 0 ? e.corte : 0);
  e.pulso = (e.pulso || 0) - dt;
  if (dano && e.pulso <= 0) {
    e.pulso = 0.5;
    e.vida -= dano;
    texto(e.x, e.y - e.raio, Math.ceil(dano).toString(), e.toxina ? '#a7f070' : '#ef7d57', 12);
  }
}

function atualizarPoderes(dt, movendo) {
  jogo.defesa = Math.max(0, jogo.defesa - dt);
  jogo.parado = movendo ? 0 : jogo.parado + dt;
  // Ao inverter a direção, as teclas podem se anular por alguns instantes.
  if (movendo) jogo.corrida += dt;
  else if (jogo.parado >= 0.3) jogo.corrida = 0;
  if (movendo && classe('corredor') && jogo.corrida >= 5) {
    jogo.corrida = 0;
    rajada(jogo.jogador, 16, 8 + (jogo.expedicao?.andar ?? jogo.nivel));
    Debug.evento(trad('rajada do Corredor', 'Runner burst'));
  }
  jogo.raios = jogo.raios.filter(r => (r.vida -= dt) > 0);
  jogo.campos = jogo.campos.filter(c => (c.vida -= dt) > 0);
  for (const c of jogo.campos) {
    c.pulso -= dt;
    if (c.pulso > 0) continue;
    c.pulso = 0.5;
    for (const e of jogo.inimigos) if (dist2(c, e) < (65 + e.raio) ** 2) ferirPraga(e, c.dano, null);
  }
}

function petalas(arma, i) {
  const j = jogo.jogador;
  return [0, 1, 2].map(k => {
    const ang = jogo.tempoOnda * 3 + i + k * Math.PI * 2 / 3;
    return { x: j.x + Math.cos(ang) * raioAura(arma), y: j.y + Math.sin(ang) * raioAura(arma) };
  });
}

function guiarTiro(t) {
  if (t.arma === 'banana' && !t.volta && t.percorrido >= t.alcance / 2) {
    t.volta = true;
    t.atingidos.clear();
  }
  const busca = t.arma === 'minhoca' || t.arma === 'colmeia';
  const alvo = t.volta ? jogo.jogador : busca && maisProximo(t.x, t.y, 600, t.atingidos);
  if (!alvo) return;
  if (t.volta && dist2(t, alvo) < 18 ** 2) t.perfura = -1;
  const ang = Math.atan2(alvo.y - t.y, alvo.x - t.x);
  const vel = t.volta ? 780 : ARMAS[t.arma].vel;
  t.vx = Math.cos(ang) * vel;
  t.vy = Math.sin(ang) * vel;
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
  { id: 'safra', nome: trad('Saco de Adubo', 'Fertilizer Bag'), preco: 14, efeito: { colheita: 6 } },
  { id: 'adubo',     nome: trad('Adubo Orgânico', 'Organic Fertilizer'),   preco: 14, efeito: { vidaMax: 4 } },
  { id: 'regador',   nome: trad('Regador', 'Watering Can'),          preco: 16, efeito: { regen: 2 } },
  { id: 'sol',       nome: trad('Raio de Sol', 'Sunbeam'),      preco: 18, efeito: { dano: 12 } },
  { id: 'chuva',     nome: trad('Chuva de Verão', 'Summer Rain'),   preco: 18, efeito: { velAtaque: 12 } },
  { id: 'botas',     nome: trad('Botas de Lama', 'Mud Boots'),    preco: 15, efeito: { velocidade: 8 } },
  { id: 'luneta',    nome: trad('Luneta do Caseiro', 'Groundskeeper’s Scope'),preco: 15, efeito: { alcance: 45 } },
  { id: 'espantalho',nome: trad('Espantalho', 'Scarecrow'),       preco: 17, efeito: { armadura: 2 } },
  { id: 'joaninha',  nome: trad('Joaninha da Sorte', 'Lucky Ladybug'),preco: 14, efeito: { sorte: 10, critico: 3 } },
  { id: 'ima',       nome: trad('Ímã de Sementes', 'Seed Magnet'),  preco: 12, efeito: { coleta: 50 } },
  { id: 'faca',      nome: trad('Faca de Poda', 'Pruning Knife'),     preco: 20, efeito: { critico: 8, dano: 5 } },
  { id: 'cogumelo',  nome: trad('Cogumelo Suspeito', 'Suspicious Mushroom'),preco: 22, efeito: { dano: 25, vidaMax: -3 } },
  { id: 'minhoca',   nome: trad('Minhoca Vampira', 'Vampire Worm'),  preco: 24, efeito: { rouboVida: 4 } },
  { id: 'ferramentas', nome: trad('Caixa de Ferramentas', 'Toolbox'), preco: 16, efeito: { engenho: 15 } },
  { id: 'almanaque', nome: trad('Almanaque da Horta', 'Garden Almanac'), preco: 20, efeito: { engenho: 25, dano: -8 } },
  // estruturas: veja a seção "estruturas" logo abaixo
  { id: 'girassol',  nome: trad('Sentinela Girassol', 'Sunflower Turret'), preco: 20, desc: trad('Sentinela que atira sementes na praga mais próxima: {v} de dano.', 'Fires seeds at the nearest pest for {v} damage.'),
    estrutura: { tipo: 'torre', dano: 4, cd: 0.9, alcance: 320, vel: 560, raio: 4, tiro: 'girassol' } },
  { id: 'ardida',    nome: trad('Sentinela Ardida', 'Pepper Turret'),   preco: 22, desc: trad('Sentinela que cospe pimenta e atravessa 3 pragas: {v} de dano.', 'Fires peppers that pierce 3 pests for {v} damage.'),
    estrutura: { tipo: 'torre', dano: 5, cd: 1.5, alcance: 280, vel: 480, raio: 7, perfura: 3, tiro: 'pimenta' } },
  { id: 'morteiro',  nome: trad('Morteiro de Abóbora', 'Pumpkin Mortar'), preco: 26, desc: trad('Sentinela que lança abóboras que explodem: {v} de dano em área.', 'Fires exploding pumpkins for {v} area damage.'),
    estrutura: { tipo: 'torre', dano: 10, cd: 2.6, alcance: 380, vel: 360, raio: 9, explosao: 65, tiro: 'abobora' } },
  { id: 'batata',    nome: trad('Batata Enterrada', 'Buried Potato'),   preco: 18, desc: trad('Enterra uma mina perto de você a cada 7 s (até 5): {v} de dano em área.', 'Plants a mine near you every 7s (up to 5) for {v} area damage.'),
    estrutura: { tipo: 'mina', dano: 14, cd: 7, explosao: 80, max: 5 } },
  { id: 'abelha',    nome: trad('Abelha de Guarda', 'Guard Bee'),   preco: 24, desc: trad('Voa atrás das pragas e ferroa: {v} de dano.', 'Chases and stings pests for {v} damage.'),
    estrutura: { tipo: 'voador', dano: 4, cd: 0.5, vel: 300 } },
  { id: 'hortela',   nome: trad('Pé de Hortelã', 'Mint Plant'),      preco: 22, desc: trad('Cura {v} de vida a cada 3 s enquanto você estiver por perto.', 'Heals {v} HP every 3s while nearby.'),
    estrutura: { tipo: 'cura', cura: 1, cd: 3, alcance: 140 } },
  { id: 'canteiro',  nome: trad('Canteiro de Tomate', 'Tomato Patch'), preco: 24, desc: trad('Brota um tomatinho a cada {v} s.', 'Grows a cherry tomato every {v}s.'),
    estrutura: { tipo: 'horta', cd: 16 } },
  // únicos
  { id: 'tomateiro',   nome: trad('Pé de Tomate', 'Tomato Plant'),      preco: 20, r: 2, unico: true, desc: trad('Tomatinhos caem 3× mais e curam o dobro.', 'Cherry tomatoes drop 3× as often and heal twice as much.') },
  { id: 'trevo',       nome: trad('Trevo de 4 Folhas', 'Four-Leaf Clover'), preco: 22, r: 2, unico: true, efeito: { sorte: 5 }, desc: trad('A primeira troca de cada feira é grátis.', 'First reroll at each shop is free.') },
  { id: 'fermento',    nome: trad('Fermento', 'Yeast'),          preco: 24, r: 2, unico: true, desc: trad('Explosões 35% maiores.', '35% larger explosions.') },
  { id: 'composteira', nome: trad('Composteira', 'Compost Bin'),       preco: 26, r: 2, unico: true, desc: trad('No fim da onda, rende 10% das sementes guardadas (até 15).', 'Earn 10% of saved seeds at wave end (up to 15).') },
  { id: 'casca',       nome: trad('Casca Grossa', 'Thick Bark'),      preco: 28, r: 3, unico: true, desc: trad('Ignora o primeiro golpe de cada onda.', 'Ignore the first hit of each wave.') },
  { id: 'cupom',       nome: trad('Cupom da Feira', 'Market Coupon'),    preco: 30, r: 3, unico: true, desc: trad('Tudo na feira custa 12% menos.', 'Everything in the shop costs 12% less.') },
  { id: 'coroa',       nome: trad('Coroa de Espinhos', 'Crown of Thorns'), preco: 30, r: 3, unico: true, desc: trad('Praga que encostar em você leva 10 de dano (cresce com Dano %).', 'Pests touching you take 10 damage (scales with Damage %).') },
  { id: 'agulha',      nome: trad('Agulha de Cacto', 'Cactus Needle'),   preco: 34, r: 3, unico: true, desc: trad('Todo projétil perfura +1 praga.', 'All projectiles pierce 1 extra pest.') },
  { id: 'molho',       nome: trad('Molho Ardido', 'Hot Sauce'),      preco: 38, r: 4, unico: true, desc: trad('Críticos causam ×3 em vez de ×2.', 'Critical hits deal ×3 instead of ×2 damage.') },
  { id: 'minhocario',  nome: trad('Minhocário', 'Worm Farm'),        preco: 40, r: 4, unico: true, desc: trad('+3% Dano a cada onda vencida.', '+3% damage per wave cleared.') },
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
    return item.desc.replace('{v}', v) + (d.dano ? trad(' Cresce com Engenho.', ' Scales with Engineering.') : '');
  }
  const ef = descEfeito(efeitoItem(item, r));
  return item.unico ? (ef ? ef + '. ' : '') + item.desc : ef;
}

function tipoItem(item) { return item.unico ? trad('Item único', 'Unique item') : item.estrutura ? trad('Estrutura', 'Structure') : 'Item'; }

const MELHORIAS_NIVEL = [
  { icone: 'semente', efeito: { colheita: 5 } },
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
  pulgao:  { nome: trad('Pulgão', 'Aphid'),   estreia: 1, vida: 4, vidaPorOnda: 1.5, dano: 1, danoPorOnda: 0.3, vel: 110, raio: 11, cor: '#b6e05a', sementes: 1 },
  lagarta: { nome: trad('Lagarta', 'Caterpillar'),  estreia: 2, vida: 10, vidaPorOnda: 4, dano: 2, danoPorOnda: 0.4, vel: 70, raio: 17, cor: '#e6c13a', sementes: 2 },
  lesma:   { nome: trad('Lesma', 'Slug'),    estreia: 4, vida: 33, vidaPorOnda: 12, dano: 4, danoPorOnda: 0.55, vel: 42, raio: 22, cor: '#a58bd6', sementes: 3 },
  besouro: { nome: trad('Besouro', 'Beetle'),  estreia: 6, vida: 19, vidaPorOnda: 6, dano: 3, danoPorOnda: 0.35, vel: 62, raio: 16, cor: '#4c3b8f', sementes: 3, atirador: true },
  vespa:   { nome: trad('Vespa', 'Wasp'),    estreia: 8, vida: 19, vidaPorOnda: 5, dano: 3, danoPorOnda: 0.45, vel: 85, raio: 13, cor: '#f2b705', sementes: 2, investida: true },
  joaninha: { nome: trad('Joaninha Enfermeira', 'Nurse Ladybug'), perigoMin: 1, estreia: 7, antecipada: 3, vida: 20, vidaPorOnda: 4, dano: 2, danoPorOnda: 0.3, vel: 78, raio: 14, cor: '#e43b44', sementes: 3, aura: 145 },
  casulo: { nome: trad('Casulo', 'Cocoon'), perigoMin: 1, estreia: 12, antecipada: 5, vida: 24, vidaPorOnda: 3, dano: 3, danoPorOnda: 0.3, vel: 38, raio: 15, cor: '#ffcd75', sementes: 2 },
  mariposa: { nome: trad('Mariposa', 'Moth'), perigoMin: 3, estreia: 10, antecipada: 7, vida: 24, vidaPorOnda: 4, dano: 3, danoPorOnda: 0.4, vel: 72, raio: 14, cor: '#c9b0ff', sementes: 4, aura: 140 },
  // elites: aparecem uma vez em ondas marcadas, têm barra no topo e largam um monte de sementes
  lesmona: { nome: trad('Lesma Gigante', 'Giant Slug'),   estreia: 7, vida: 335, vidaPorOnda: 45, dano: 7, danoPorOnda: 0.6, vel: 38, raio: 40, cor: '#b13e53', sementes: 25, elite: true, invoca: true, escala: 2 },
  besourao:{ nome: trad('Besouro Blindado', 'Armored Beetle'), estreia: 7, vida: 400, vidaPorOnda: 65, dano: 9, danoPorOnda: 0.65, vel: 55, raio: 34, cor: '#b13e53', sementes: 30, elite: true, atirador: true, leque: 5, escala: 2.5 },
  grilo: { nome: trad('Grilo Saltador', 'Jumping Cricket'), estreia: 7, vida: 350, vidaPorOnda: 55, dano: 6, danoPorOnda: 0.6, vel: 60, raio: 36, cor: '#a7f070', sementes: 28, elite: true, escala: 2 },
  rainha:  { nome: trad('Lagarta-Rainha', 'Caterpillar Queen'), estreia: 15, vida: 2600, vidaPorOnda: 312, dano: 12, danoPorOnda: 0.5, vel: 55, raio: 48, cor: '#d9a520', sementes: 40, chefe: true },
};

// ---------- estado ----------
let jogo;
const teclas = new Set();

function novoJogo() {
  MUNDO = ARENA;
  const opcoes = Arte.cenarios.filter(id => id !== save.ultimoCenario);
  const cenario = localEscolhido || opcoes[Math.floor(Math.random() * opcoes.length)];
  save.ultimoCenario = cenario;
  gravarSave();
  chaoImg = null;
  jogo = {
    cenario,
    sementeTerreno: 1 + Math.floor(Math.random() * 2147483646),
    estado: 'jogando',
    onda: 1,
    tempoOnda: 0,
    duracaoOnda: ONDAS[0].dur,
    roteiro: montarRoteiro(perigoEscolhido),
    pocas: [],
    sementes: 0,
    xp: 0,
    nivel: 1,
    niveisPendentes: 0,
    atrib: atributosIniciais(),
    jogador: { x: MUNDO.w / 2, y: MUNDO.h / 2, vida: 10, invuln: 0, olhar: 1, passo: 0 },
    classes: [...classesEscolhidas],
    coletadas: 0, envenenadas: 0, acertos: 0, disparos: 0,
    parado: 0, corrida: 0, defesa: 0, campos: [], raios: [],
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
    primeiroGrupo: true,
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
  redimensionar();
  // O ímã é uma variante inicial da Ervilha, compatível com a mesma fusão.
  if (classe('catador')) jogo.armas[0].ima = true;
  if (classe('ramalhudo')) jogo.armas.push(novaArma(armaInicial()));
  if (classe('inventor')) jogo.atrib.engenho += 5;
  for (const id of jogo.classes) {
    aplicarEfeito(CLASSES[id].efeito);
    if (CLASSES[id].item) jogo.itens.push({ id: CLASSES[id].item, r: 1 });
  }
  recalcularConjuntos();
  jogo.jogador.vida = jogo.atrib.vidaMax;
  montarEstruturas();
}

function duracaoDaOnda(n) { return ondaInfo(n).dur; }
function ondaInfo(n) { return jogo.roteiro(n); }
function ondaDeRainha(n = jogo.onda) { return ondaInfo(n).especial === 'rainha'; }
function xpParaNivel(n) { return (n + 3) ** 2; }

// ---------- entrada ----------
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'SELECT') return;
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
// na Expedição, o herói anda também enquanto as sementes voam até ele
function podeAndar() { return jogo?.estado === 'jogando' || (jogo?.estado === 'coletando' && !!jogo.expedicao); }
function soltarManche(e) { if (!e || e.pointerId === manche.id) manche.id = null; }
canvas.addEventListener('pointerdown', (e) => {
  // no toque, o dedo que encosta numa porta também vira manche: arrastar assume o controle do caminho
  if (manche.id === null && apontarPassagem(e)) e.preventDefault();
  if (e.pointerType === 'mouse' || manche.id !== null || !podeAndar()) return;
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
const TELAS = ['tela-inicio', 'tela-local', 'tela-conquistas', 'tela-nivel', 'tela-loja', 'tela-pausa', 'tela-fim', 'tela-som'];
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

const maisOpcoes = $('mais-opcoes');
maisOpcoes.onclick = () => {
  maisOpcoes.setAttribute('aria-expanded', maisOpcoes.getAttribute('aria-expanded') !== 'true');
};

const locais = {
  '': trad('Aleatório', 'Random'), horta: trad('Horta', 'Garden'),
  clareira: trad('Clareira', 'Clearing'), geada: trad('Geada', 'Frost'),
  outono: trad('Outono', 'Autumn'), bosqueLunar: trad('Bosque Lunar', 'Moonlit Grove'),
};
let localEscolhido = '';
function selecionarLocal(id) {
  localEscolhido = id;
  for (const b of $('locais').children) {
    b.setAttribute('aria-pressed', b.value === id);
    b.classList.toggle('escolhida', b.value === id);
  }
  $('resumo-local').textContent = [CLASSES[classesEscolhidas[0]].nome, locais[id],
    trad('Perigo ', 'Danger ') + perigoEscolhido, trad('15 ondas', '15 waves')].join(' · ');
}
$('btn-jogar').onclick = () => {
  if (!$('locais').childElementCount) {
    for (const id of ['', ...Arte.cenarios]) {
      const b = document.createElement('button');
      b.className = 'carta classe clicavel';
      b.value = id;
      const imagem = document.createElement('span');
      imagem.className = 'icone';
      if (id) imagem.append(Arte.chao(120, 84, id));
      else imagem.textContent = '?';
      const nome = document.createElement('span');
      nome.className = 'nome';
      nome.textContent = locais[id];
      b.append(imagem, nome);
      b.onclick = () => selecionarLocal(id);
      $('locais').append(b);
    }
  }
  selecionarLocal('');
  mostrar('tela-local');
  $('locais').firstChild.focus({ preventScroll: true });
};
$('voltar-herois').onclick = () => { mostrar('tela-inicio'); $('btn-jogar').focus(); };
$('iniciar').onclick = comecar;
$('exp-iniciar').textContent = trad('Expedição', 'Expedition');
$('exp-info').textContent = trad('Jogar · 15 ondas  /  Expedição · 5 andares a partir deste local', 'Play · 15 waves  /  Expedition · 5 floors starting here');
$('exp-iniciar').onclick = iniciarExpedicao;
$('exp-voltar').textContent = trad('Voltar à sala', 'Back to room');
$('exp-voltar').onclick = explorarSala;
$('btn-reiniciar').onclick = () => jogo.expedicao ? iniciarExpedicao() : comecar();
$('btn-classes').onclick = () => { jogo = null; MUNDO = ARENA; chaoImg = null; redimensionar(); desenharClasses(); mostrar('tela-inicio'); };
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
  if (!confirm(trad('Apagar conquistas, recordes e níveis de Perigo liberados?', 'Erase achievements, records and unlocked Danger levels?'))) return;
  save = saveVazio();
  gravarSave();
  classesEscolhidas = ['jardineiro']; filtroClasse = todasClasses;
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
  Debug.evento(`${trad('fim da onda ', 'end of wave ')}${jogo.onda}`);
  // garantia: se algo não chegou a voar até o Brocolator, conta do mesmo jeito
  for (const g of jogo.gotas) { if (g.cura) curar(g.cura); else ganharSementes(g.valor); }
  jogo.gotas = [];
  jogo.inimigos = [];
  jogo.avisos = [];
  jogo.tiros = [];
  jogo.campos = [];
  jogo.raios = [];
  jogo.tirosInimigos = [];
  jogo.golpes = [];
  jogo.pocas = [];
  const colheita = jogo.atrib.colheita;
  if (colheita > 0) {
    somarSementes(colheita);
    ganharXP(colheita);
    if (!jogo.infinito) jogo.atrib.colheita += Math.ceil(colheita / 20);
  }
  jogo.colheitaRecebida = colheita;
  gravarSave(); // o total de pragas eliminadas

  if (jogo.expedicao) {
    const exp = jogo.expedicao;
    exp.limpas.add(exp.pos);
    exp.feira = true;
    if (exp.pos === 'chefe') premiarChefe(exp);
  }
  if (jogo.onda === ONDA_FINAL && !jogo.infinito) return fim(true);
  entreOndas();
}

// o que acontece entre uma onda e a próxima: itens de fim de onda, melhorias de nível e a feira
function entreOndas() {
  const notas = [];
  if (jogo.premioElite) {
    const item = jogo.premioElite;
    receberItem(item, 4);
    notas.push('Elite: ' + item.nome + ' IV');
    if (jogo.expedicao) jogo.expedicao.mensagem = 'Elite: ' + item.nome + ' IV';
    jogo.premioElite = null;
  }
  if (jogo.colheitaRecebida) notas.push(trad('Colheita: +', 'Harvest: +') + jogo.colheitaRecebida + (jogo.expedicao ? trad(' sementes', ' seeds') : trad(' sementes e XP', ' seeds and XP')));
  if (tem('composteira')) {
    const juros = Math.min(15, Math.floor(jogo.sementes * 0.1));
    if (juros > 0) { somarSementes(juros); notas.push(`${trad('Composteira: +', 'Compost Bin: +')}${juros}${trad(' sementes', ' seeds')}`); }
  }
  jogo.notaLoja = notas.join(' · ');
  if (tem('minhocario')) aplicarEfeito({ dano: 3 });
  jogo.jogador.vida = jogo.atrib.vidaMax;
  jogo.custoRerolarNivel = 1 + Math.ceil(jogo.onda / 3);
  avancarIntervalo();
}

function gerarOpcoesNivel() {
  jogo.opcoesNivel = [...MELHORIAS_NIVEL].sort(() => Math.random() - 0.5).slice(0, 4).map((op) => {
    const r = sortearRaridade();
    return { icone: op.icone, r, efeito: escalarEfeito(op.efeito, MULT_NIVEL[r]) };
  });
}

function avancarIntervalo() {
  if (jogo.expedicao) explorarSala();
  else if (jogo.niveisPendentes > 0) abrirNivel();
  else abrirLoja();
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
    const c = carta(Arte.url(op.icone), descEfeito(op.efeito), '', trad('Melhoria', 'Upgrade'));
    pintarRaridade(c, op.r);
    c.classList.add('clicavel');
    c.onclick = () => {
      Som.tocar('clique');
      aplicarEfeito(op.efeito);
      jogo.niveisPendentes--;
      avancarIntervalo();
    };
    box.appendChild(c);
  }
}

function precoNaOnda(base) {
  return Math.max(1, Math.round(base * (1 + 0.12 * (jogo.onda - 1)) * (jogo.desconto ? 0.5 : 1) * (tem('cupom') ? 0.88 : 1)));
}

// Completa a feira até 4 ofertas. As travadas (e ainda não compradas) ficam onde estão.
function precoOferta(o) {
  if (o.tipo === 'arma') return precoNaOnda(ARMAS[o.id].preco * MULT_PRECO_ARMA[o.nivel]);
  const item = itemPorId(o.id);
  return precoNaOnda(item.preco * (classe('composteiro') ? 1.15 : 1) * (item.unico ? 1 : MULT_PRECO[o.r]));
}
// o preço acompanha a onda e os descontos, inclusive o das ofertas travadas em feiras anteriores
function reprecificarLoja() { for (const o of jogo.loja) if (!o.comprado) o.preco = precoOferta(o); }
function gerarLoja() {
  jogo.loja = jogo.loja.filter((o) => o.travado && !o.comprado);
  reprecificarLoja();
  const jaNaLoja = (tipo, id) => jogo.loja.some((o) => o.tipo === tipo && o.id === id);
  const armas = Object.keys(ARMAS).filter(id => liberado('arma', id)
    && (!classe('capinador') || ARMAS[id].tipo === 'golpe'));
  const limite = classe('mascate') ? 3 : 4;
  for (let tentativas = 0; jogo.loja.length < limite && tentativas < 200; tentativas++) {
    // nas primeiras ondas a feira sempre traz pelo menos uma arma
    const forcarArma = jogo.onda <= 3 && !jogo.loja.some((o) => o.tipo === 'arma');
    if (!classe('monocultor') && (forcarArma || Math.random() < 0.45)) {
      // Com o catálogo maior, reserva parte dos sorteios para fusões.
      const pares = jogo.armas.filter(a => armas.includes(a.id) && a.nivel < NIVEL_MAX && !jaNaLoja('arma', a.id));
      const par = pares.length && Math.random() < 0.3 ? escolher(pares) : null;
      const id = par ? par.id : escolher(armas);
      if (jaNaLoja('arma', id)) continue;
      const nivel = par ? par.nivel : Math.min(NIVEL_MAX, sortearRaridade());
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
  $('btn-proxima').classList.toggle('oculta', !!jogo.expedicao);
  $('exp-voltar').classList.toggle('oculta', !jogo.expedicao);
  Som.abafar(true);
  jogo.custoRerolar = 1 + Math.ceil(jogo.onda / 2);
  jogo.desconto = classe('feirante');
  jogo.trocaGratis = tem('trevo') || classe('mascate');
  gerarLoja();
  desenharLoja();
  mostrar('tela-loja');
}

// Com espaço livre a arma entra; com os espaços cheios, só se puder juntar com uma igual do mesmo nível.
function armaParaJuntar(id, nivel, fora = null) {
  return nivel < NIVEL_MAX ? jogo.armas.find((a) => a !== fora && a.id === id && a.nivel === nivel) : undefined;
}
function podeComprarArma(of) {
  if (classe('monocultor') || (classe('capinador') && ARMAS[of.id].tipo !== 'golpe')) return false;
  return jogo.armas.length < limiteArmas() || !!armaParaJuntar(of.id, of.nivel);
}

function receberItem(item, r) {
  aplicarEfeito(efeitoItem(item, r));
  if (classe('inventor') && item.estrutura) jogo.atrib.engenho += 5;
  jogo.itens.push({ id: item.id, r });
  if (item.unico) {
    jogo.esp[item.id] = true;
    if (item.id === 'casca') jogo.cascaPronta = true;
    if (item.id === 'trevo') jogo.trocaGratis = true;
  }
}

function comprar(oferta) {
  if (oferta.comprado || jogo.sementes < oferta.preco) return Som.tocar('negado');
  if (oferta.tipo === 'arma') {
    if (!podeComprarArma(oferta)) return Som.tocar('negado');
    if (jogo.armas.length < limiteArmas()) jogo.armas.push({ ...novaArma(oferta.id, oferta.nivel), pago: oferta.preco });
    else fundir(armaParaJuntar(oferta.id, oferta.nivel), oferta.preco);
    recalcularConjuntos();
  } else {
    const item = itemPorId(oferta.id);
    if (item.unico && tem(item.id)) return Som.tocar('negado');
    receberItem(item, oferta.r);
  }
  jogo.sementes -= oferta.preco;
  oferta.comprado = true;
  oferta.travado = false;
  if (jogo.desconto || oferta.id === 'cupom') { jogo.desconto = false; reprecificarLoja(); } // o desconto já vale para o que está na mesa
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
  if (outra.ima) arma.ima = true;
  fundir(arma, outra.pago);
  recalcularConjuntos();
  Som.tocar('juntar');
  desenharLoja();
}

function fundir(arma, pago = 0) {
  conquistar('fusao');
  arma.nivel++;
  arma.pago = (arma.pago || 0) + pago;
  if (classe('enxertador')) jogo.atrib.dano += 3;
}

function valorVenda(arma) {
  if (classe('mascate') && arma.pago) return arma.pago;
  return Math.max(1, Math.round(ARMAS[arma.id].preco * MULT_PRECO_ARMA[arma.nivel] * 0.35));
}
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
function desenharClasses(inspecionada = null) {
  const opcoes = Object.entries(CLASSES).map(([id, cl]) => ({ id, cl, livre: liberado('classe', id) }));
  opcoes.sort((a, b) => Number(b.livre) - Number(a.livre));
  const total = opcoes.length;
  const livres = opcoes.filter(op => op.livre).length;
  $('progresso-classes').textContent = livres === total
    ? trad('Todas as classes liberadas!', 'All classes unlocked!')
    : livres + '/' + total + trad(' liberadas · Selecione um cadeado para ver o desafio', ' unlocked · Select a lock to see its challenge');
  $('btn-jogar').disabled = !!inspecionada;
  const filtros = $('filtros-classe'), box = $('opcoes-classe');
  filtros.replaceChildren();
  box.replaceChildren();
  const selecionada = classesEscolhidas[0];
  for (const grupo of new Set([todasClasses, ...Object.values(CLASSES).map(c => c.grupo)])) {
    const b = document.createElement('button');
    b.className = 'mini' + (grupo === filtroClasse ? ' escolhido' : '');
    b.textContent = grupo;
    b.setAttribute('aria-pressed', grupo === filtroClasse);
    b.onclick = () => {
      filtroClasse = grupo;
      desenharClasses();
      const ativo = filtros.querySelector('.escolhido');
      ativo.focus({ preventScroll: true });
      if (filtros.scrollWidth > filtros.clientWidth) ativo.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    filtros.append(b);
  }
  for (const { id, cl, livre } of opcoes) {
    if (filtroClasse !== todasClasses && cl.grupo !== filtroClasse) continue;
    const indice = box.childElementCount;
    const c = carta(livre ? Arte.urlHeroi([id]) : Arte.url('cadeado'), cl.nome, '', '');
    c.classList.add('classe');
    box.append(c);
    if (!livre) {
      c.classList.add('trancada');
      c.setAttribute('aria-label', cl.nome + ' · ' + requisito('classe', id).desc);
    }
    c.classList.add('clicavel');
    c.classList.toggle('escolhida', (inspecionada || selecionada) === id);
    c.setAttribute('role', 'button');
    c.setAttribute('aria-pressed', (inspecionada || selecionada) === id);
    c.tabIndex = 0;
    c.onclick = () => {
      Som.tocar('clique');
      if (!livre) {
        desenharClasses(inspecionada === id ? null : id);
        box.children[indice].focus({ preventScroll: true });
        return;
      }
      classesEscolhidas = [id];
      save.classes = [id];
      gravarSave();
      desenharClasses();
      box.querySelector('.escolhida').focus({ preventScroll: true });
    };
    c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } };
  }
  const logo = $('logo-heroi').getContext('2d');
  logo.clearRect(0, 0, 32, 28);
  logo.drawImage(Arte.heroi(classesEscolhidas, 0), 0, 0);
  const cl = CLASSES[selecionada], resumo = $('resumo-classes');
  resumo.replaceChildren();
  function linha(estilo, texto) {
    const div = document.createElement('div');
    div.className = estilo;
    div.textContent = texto;
    resumo.append(div);
  }
  if (inspecionada) {
    linha('resumo-titulo', CLASSES[inspecionada].nome);
    linha('ruim', requisito('classe', inspecionada).desc);
    const voltar = document.createElement('button');
    voltar.className = 'mini';
    voltar.textContent = trad('Voltar para ', 'Back to ') + cl.nome;
    voltar.onclick = () => { desenharClasses(); $('btn-jogar').focus(); };
    resumo.append(voltar);
    return;
  }
  linha('resumo-titulo', cl.nome + ' · ' + nomeArma({ id: cl.arma, ima: selecionada === 'catador' }));
  linha('bom', cl.desc);
  linha('ruim', cl.limite);
  const rec = recordeDe(classesEscolhidas);
  if (rec) linha('recorde', trad('Recorde: ', 'Best: ') + textoRecorde(rec));
  desenharPerigo();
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
      b.title = `${trad('Vença no Perigo ', 'Win on Danger ')}${n - 1}${trad(' para liberar', ' to unlock')}`;
      const ic = document.createElement('img');
      ic.src = Arte.url('cadeado'); ic.className = 'ic-botao'; ic.alt = trad('trancado', 'locked');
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
  if (save.perigoMax < PERIGOS.length - 1) txt += `${trad(' Vença no Perigo ', ' Win on Danger ')}${save.perigoMax}${trad(' para liberar o ', ' to unlock ')}${save.perigoMax + 1}.`;
  $('desc-perigo').textContent = txt;
}

// ---------- recordes e tela de conquistas ----------
// O recorde fica por combinação de classes (as mesmas classes, em qualquer ordem).
function chaveClasses(classes) { return classes.length ? [...classes].sort().join('+') : 'nenhuma'; }
function recordeDe(classes) { return save.recordes[chaveClasses(classes)]; }
function textoRecorde(r) {
  return `${trad('onda ', 'wave ')}${r.onda}` + (r.vitorias ? ` · ${r.vitorias}${trad(' vitória', ' win')}${r.vitorias > 1 ? 's' : ''}${trad(' · até o Perigo ', ' · up to Danger ')}${r.perigo}` : '');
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
  $('resumo-conquistas').textContent = `${feitas}${trad(' de ', ' of ')}${CONQUISTAS.length}${trad(' conquistas · ', ' achievements · ')}${save.pragas}${trad(' pragas eliminadas · Perigo liberado até ', ' pests defeated · Highest Danger unlocked: ')}${save.perigoMax}`;
  const box = $('lista-conquistas');
  box.innerHTML = '';
  for (const c of CONQUISTAS) {
    const feita = !!save.conquistas[c.id];
    const l = document.createElement('div');
    l.className = 'conquista' + (feita ? ' feita' : '');
    const img = document.createElement('img');
    img.src = Arte.url(feita ? 'trofeu' : 'cadeado'); img.alt = feita ? trad('feita', 'completed') : trad('trancada', 'locked');
    const txt = document.createElement('div');
    const nome = document.createElement('b'); nome.textContent = c.nome;
    const desc = document.createElement('span'); desc.textContent = c.desc;
    const premio = document.createElement('span'); premio.className = 'premio';
    premio.textContent = (feita ? trad('Liberou: ', 'Unlocked: ') : trad('Libera: ', 'Unlocks: ')) + premios(c);
    txt.append(nome, desc, premio);
    l.append(img, txt);
    box.appendChild(l);
  }
  const rec = $('lista-recordes');
  rec.innerHTML = '';
  const chaves = Object.keys(save.recordes).sort((a, b) => save.recordes[b].onda - save.recordes[a].onda);
  if (!chaves.length) { const s0 = document.createElement('span'); s0.textContent = trad('Nenhuma partida ainda.', 'No runs yet.'); rec.appendChild(s0); }
  for (const k of chaves) {
    const sp = document.createElement('span');
    const nomes = k === 'nenhuma' ? trad('Sem classe', 'No class') : k.split('+').map((id) => (CLASSES[id] ? CLASSES[id].nome : id)).join(' + ');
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
  $('loja-vencida').parentElement.hidden = !!jogo.expedicao;
  $('titulo-tico').hidden = !jogo.expedicao;
  $('titulo-tico').textContent = trad('Tico · Mercador da Horta', 'Tico · Garden Merchant');
  $('loja-vencida').textContent = jogo.onda;
  document.querySelectorAll('.loja-onda').forEach((el) => { el.textContent = jogo.onda + 1; });
  $('loja-previa').parentElement.hidden = !!jogo.expedicao;
  $('loja-previa').textContent = jogo.expedicao ? '' : previaOnda(jogo.onda + 1);
  $('loja-nota').textContent = jogo.notaLoja;
  $('loja-sementes').textContent = jogo.sementes;
  $('custo-rerolar').textContent = jogo.trocaGratis ? trad('grátis', 'free') : jogo.custoRerolar;
  $('btn-rerolar').disabled = jogo.sementes < custoTroca() || jogo.loja.every((o) => o.travado);

  const contagem = contarClassesArma();
  const box = $('itens-loja');
  box.innerHTML = '';
  for (const of of jogo.loja) {
    let c;
    if (of.tipo === 'arma') {
      const a = ARMAS[of.id];
      c = carta(Arte.url('arma_' + of.id), `${a.nome} ${ROMANOS[of.nivel]}`, a.desc, trad('Arma', 'Weapon'));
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
    const vaiJuntar = of.tipo === 'arma' && jogo.armas.length >= limiteArmas() && !semEspaco;
    const b = document.createElement('button');
    if (of.comprado) b.textContent = trad('Comprado', 'Purchased');
    else if (semEspaco) b.textContent = trad('Sem espaço', 'No space');
    else {
      const ic = document.createElement('img'); ic.src = Arte.url('semente'); ic.className = 'ic-botao'; ic.alt = trad('sementes', 'seeds');
      b.append(ic, ` ${of.preco}` + (vaiJuntar ? trad(' · junta', ' · merge') : ''));
    }
    b.disabled = of.comprado || jogo.sementes < of.preco || semEspaco;
    b.onclick = () => comprar(of);
    const linha = document.createElement('div');
    linha.className = 'acoes';
    linha.appendChild(b);
    if (!of.comprado) {
      const t = botaoMini(of.travado ? trad('Travada', 'Locked') : trad('Travar', 'Lock'), trad('Guarda esta oferta: ela não sai nas trocas e volta na próxima feira', 'Keeps this offer through rerolls and into the next shop'), () => travar(of));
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
  $('qtd-armas').textContent = jogo.armas.length + '/' + limiteArmas();
  $('lista-armas').innerHTML = '';
  for (let i = 0; i < limiteArmas(); i++) {
    const a = jogo.armas[i];
    if (!a) {
      const v = document.createElement('button');
      v.className = 'slot vazio'; v.disabled = true;
      v.setAttribute('aria-label', trad('Espaço vazio', 'Empty slot'));
      $('lista-armas').appendChild(v);
      continue;
    }
    const def = ARMAS[a.id], nome = `${nomeArma(a)} ${ROMANOS[a.nivel]}`;
    const s = slot(spriteArma(a), a.nivel);
    s.setAttribute('aria-label', nome);
    const nv = document.createElement('span');
    nv.className = 'nv'; nv.style.color = RARIDADES[a.nivel].cor; nv.textContent = ROMANOS[a.nivel];
    s.appendChild(nv);
    s.onclick = () => {
      if (s.classList.contains('aberto')) return fecharBalao();
      const botoes = [];
      if (armaParaJuntar(a.id, a.nivel, a)) {
        botoes.push(botaoMini(trad('Juntar', 'Merge'), `${trad('Junta com outra ', 'Merge with another ')}${nome}${trad(' e vira nível ', ' to reach tier ')}${ROMANOS[a.nivel + 1]}`, () => juntarArma(a)));
      }
      const v = botaoMini(`${trad('Vender +', 'Sell +')}${valorVenda(a)}`, trad('Vende a arma e libera o espaço', 'Sell the weapon and free the slot'), () => venderArma(a));
      v.disabled = jogo.armas.length <= 1;
      botoes.push(v);
      abrirBalao(s, { tipo: trad('Arma · ', 'Weapon · ') + RARIDADES[a.nivel].nome, cor: RARIDADES[a.nivel].cor, nome, desc: a.ima ? trad('Dispara ervilhas. Combine com outro Atirador de Ervilha.', 'Fires peas. Merge with another Pea Shooter.') : def.desc, classes: def.classes, botoes });
    };
    $('lista-armas').appendChild(s);
  }

  // itens do jogador, agrupados; tocar mostra o que o item faz
  $('lista-itens').innerHTML = '';
  if (!jogo.itens.length) $('lista-itens').textContent = trad('Nenhum item', 'No items');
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
    let txt = `${qtd} · ${atual ? fmtEfeito(cl.atrib, atual) : trad('sem bônus', 'no bonus')}`;
    if (proxBonus > atual) txt += `${trad(' · com ', ' · with ')}${prox}: ${fmtEfeito(cl.atrib, proxBonus)}`;
    s.append(txt);
    $('lista-conjuntos').appendChild(s);
  }

  // quem você é: o retrato com os acessórios das classes e os nomes
  $('lista-classes').innerHTML = '';
  const retrato = document.createElement('img');
  retrato.src = Arte.urlHeroi(jogo.classes); retrato.alt = '';
  const nomes = document.createElement('span');
  nomes.textContent = jogo.classes.length ? jogo.classes.map((id) => CLASSES[id].nome).join(' + ') : trad('Sem classe', 'No class');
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
  if (info.especial === 'rainha') partes.push(n === ONDA_FINAL ? trad('a Lagarta-Rainha chega!', 'the Caterpillar Queen arrives!') : trad('a Lagarta-Rainha voltou, mais forte!', 'the Caterpillar Queen is back and stronger!'));
  if (info.novo) partes.push(`${trad('nova praga: ', 'new pest: ')}${PRAGAS[info.novo].nome}`);
  if (info.especial === 'horda') partes.push(trad('horda de pulgões', 'aphid horde'));
  if (info.especial && info.especial.startsWith('elite:')) partes.push(`elite: ${PRAGAS[info.especial.slice(6)].nome}`);
  return partes.join(' · ');
}

function proximaOnda() {
  jogo.onda = jogo.expedicao ? jogo.expedicao.combates : jogo.onda + 1;
  jogo.parado = jogo.corrida = jogo.defesa = 0;
  if (classe('monocultor') && [4, 8, 12].includes(jogo.onda)) jogo.armas[0].nivel++;
  jogo.tempoOnda = 0;
  jogo.duracaoOnda = duracaoDaOnda(jogo.onda);
  jogo.timerSpawn = 1.2;
  jogo.primeiroGrupo = true;
  jogo.hordas = [];
  jogo.eliteNasceu = false;
  jogo.chefeNasceu = false;
  jogo.cascaPronta = tem('casca');
  if (jogo.onda >= 5) conquistar('onda5');
  if (jogo.onda >= 8 && classe('inventor')) conquistar('engenho8');
  if (jogo.onda >= 10) conquistar('onda10');
  if (jogo.infinito && jogo.onda >= 20) conquistar('infinito20');
  if (jogo.expedicao) povoarSala();
  else {
    anunciarOnda();
    jogo.jogador.x = MUNDO.w / 2;
    jogo.jogador.y = MUNDO.h / 2;
  }
  montarEstruturas();
  Som.proximaFaixa(); // cada onda com uma música
  continuar();
  Som.tocar(ondaDeRainha() ? 'chefe' : 'inicioOnda');
}

function anunciarOnda() {
  const info = ondaInfo(jogo.onda);
  const final = jogo.onda === ONDA_FINAL;
  let sub = '';
  if (ondaDeRainha()) sub = final ? trad('A RAINHA CHEGOU', 'THE QUEEN IS HERE') : trad('A RAINHA VOLTOU', 'THE QUEEN RETURNS');
  else if (info.especial === 'horda') sub = trad('CUIDADO: HORDA', 'WARNING: HORDE');
  else if (info.especial && info.especial.startsWith('elite:')) sub = trad('CUIDADO: ELITE', 'WARNING: ELITE');
  else if (info.novo) sub = trad('NOVA PRAGA: ', 'NEW PEST: ') + semAcento(PRAGAS[info.novo].nome).toUpperCase();
  anunciar(final ? trad('ONDA FINAL', 'FINAL WAVE') : `${trad('ONDA ', 'WAVE ')}${jogo.onda}`, ondaDeRainha() ? '#ef7d57' : '#ffcd75', sub);
}
// a fonte pixelada não tem maiúsculas acentuadas
function semAcento(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

function fim(vitoria) {
  jogo.estado = 'fim';
  Debug.evento(vitoria ? trad('vitória', 'victory') : 'derrota');
  Som.musica(false);
  Som.tocar(vitoria ? 'vitoria' : 'derrota');
  registrarRecorde(vitoria);
  let novidade = '';
  if (vitoria) {
    conquistar('vitoria');
    for (const alvo of [jogo.classes[0], jogo.expedicao?.local ?? jogo.cenario]) {
      const id = 'ganhou-' + alvo;
      if (CONQUISTAS.some(c => c.id === id)) conquistar(id);
    }
    if (jogo.perigo >= 1) conquistar('perigo1');
    if (jogo.perigo >= 3) conquistar('perigo3');
    const prox = Math.min(PERIGOS.length - 1, jogo.perigo + 1);
    if (prox > save.perigoMax) { save.perigoMax = prox; novidade = `${trad('Perigo ', 'Danger ')}${prox}${trad(' liberado!', ' unlocked!')}`; }
  }
  gravarSave();
  $('fim-titulo').textContent = vitoria ? trad('A horta está salva!', 'The garden is safe!') : trad('O brócolis murchou...', 'The broccoli wilted...');
  let txt = vitoria
    ? `${trad('Você derrotou a Lagarta-Rainha! Nível ', 'You defeated the Caterpillar Queen! Level ')}${jogo.nivel}, ${jogo.armas.length}${jogo.armas.length === 1 ? trad(' arma.', ' weapon.') : trad(' armas.', ' weapons.')}`
    : `${trad('Você chegou à onda ', 'You reached wave ')}${jogo.onda}${jogo.infinito ? trad(' do modo infinito', ' in endless mode') : ''}${trad(' no nível ', ' at level ')}${jogo.nivel}.`;
  if (jogo.expedicao) {
    txt = trad('Expedição', 'Expedition') + ' · ' + jogo.expedicao.andar * 10 + ' m.';
    if (vitoria) txt += trad(' Recompensa: ', ' Reward: ') + jogo.expedicao.mensagem + '.';
  }
  if (jogo.perigo) txt += `${trad(' Perigo ', ' Danger ')}${jogo.perigo}.`;
  if (jogo.classes.length) txt += trad(' Classe: ', ' Class: ') + jogo.classes.map((id) => CLASSES[id].nome).join(' + ') + '.';
  txt += ` ${jogo.abates}${jogo.abates === 1 ? trad(' praga eliminada.', ' pest defeated.') : trad(' pragas eliminadas.', ' pests defeated.')}`;
  $('fim-texto').textContent = txt;
  $('fim-novidade').textContent = novidade;
  $('btn-infinito').classList.toggle('oculta', !vitoria || !!jogo.expedicao);
  mostrar('tela-fim');
}

// ---------- jogabilidade ----------
// sementes que entram sem dar XP (venda de arma, Composteira)
function somarSementes(n) {
  jogo.sementes += n;
  if (jogo.sementes >= 150) conquistar('poupador');
}
function ganharSementes(n) {
  jogo.coletadas += n;
  const meta = classe('jardineiro') ? 20 : 40;
  while (jogo.coletadas >= meta) {
    jogo.coletadas -= meta;
    if (classe('jardineiro')) curar(2);
    if (classe('catador')) aplicarEfeito({ vidaMax: 1 });
  }
  somarSementes(n);
  ganharXP(n);
}
function ganharXP(n) {
  if (jogo.expedicao) return;
  jogo.xp += n;
  while (jogo.xp >= xpParaNivel(jogo.nivel)) {
    jogo.xp -= xpParaNivel(jogo.nivel);
    jogo.nivel++;
    jogo.niveisPendentes++;
    Debug.evento(`${trad('subiu para o nível ', 'reached level ')}${jogo.nivel}`);
    jogo.atrib.vidaMax += 1;
    jogo.jogador.vida += 1;
    texto(jogo.jogador.x, jogo.jogador.y - 40, trad('NIVEL!', 'LEVEL UP!'), '#b6e67d', 18);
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
// Vida e dano de base correspondem à estreia de cada espécie.
function atributosPraga(p, onda, pg) {
  const estreia = p.antecipada && pg.antecipar ? p.antecipada : p.estreia;
  const ondas = Math.max(0, onda - estreia);
  const extra = Math.max(0, onda - ONDA_FINAL);
  // No infinito, a vida comum cresce 18% por onda a partir da final.
  // Elites crescem mais devagar e a Rainha ganha 1560 por retorno.
  const linear = p.chefe ? ondas : ondas - extra;
  const fator = p.chefe ? 1 : Math.pow(1.18, p.elite ? extra / 2 : extra);
  return {
    vida: (p.vida + linear * p.vidaPorOnda) * fator * pg.vida,
    dano: (p.dano + ondas * p.danoPorOnda) * pg.dano,
  };
}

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

function anunciar(texto, cor = '#ffcd75', sub = '') {
  jogo.anuncio = { texto, sub, cor, t: 2.6 };
  Debug.evento(`${trad('anúncio: ', 'announcement: ')}${texto}${sub ? ' · ' + sub : ''}`);
}

function agendarPraga(id, x, y, limite = ondaInfo(jogo.onda).max) {
  const forte = PRAGAS[id].chefe || PRAGAS[id].elite;
  if (!forte && jogo.inimigos.length + jogo.avisos.length >= Math.min(MAX_PRAGAS, limite)) return;
  if (x === undefined) ({ x, y } = pontoLonge());
  const borda = jogo.expedicao ? 66 + PRAGAS[id].raio : 30;
  x = clamp(x, borda, MUNDO.w - borda); y = clamp(y, borda, MUNDO.h - borda);
  jogo.avisos.push({ id, x, y, t: 0.9 });
}

function criarPraga(id, x, y) {
  const p = PRAGAS[id];
  const pg = perigo();
  let { vida, dano } = atributosPraga(p, jogo.onda, pg);
  if (jogo.expedicao && p.elite && jogo.onda <= 6) {
    vida *= jogo.onda / 9;
    dano *= 0.7;
  }
  jogo.inimigos.push({
    id, x, y, vida, vidaMax: vida, raio: p.raio, vel: p.vel * rand(0.9, 1.1),
    dano, flash: 0, t: rand(0, 10), timerTiro: rand(1, 2.5),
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
    const y = jogo.jogador.y > MUNDO.h / 2 ? 140 : MUNDO.h - 140;
    const qtd = jogo.onda === ONDA_FINAL ? (perigo().rainhas || 1) : 1; // no infinito volta uma só
    jogo.rainhasNaOnda = qtd;
    for (let k = 0; k < qtd; k++) agendarPraga('rainha', MUNDO.w / 2 + (k - (qtd - 1) / 2) * 420, y);
  }
  if (esp.startsWith('elite:') && !jogo.eliteNasceu && prog > 0.2) {
    jogo.eliteNasceu = true;
    const id = esp.slice(6), pt = pontoLonge(320);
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
      anunciar(trad('HORDA!', 'HORDE!'), '#e43b44', semAcento(trad(formacao, { Cerco: 'Surround', 'Pinça': 'Pincer', 'Três frentes': 'Three fronts' }[formacao])).toUpperCase());
      Som.tocar('investida');
    }
  }

  // grupos normais, cada vez mais frequentes ao longo da onda
  jogo.timerSpawn -= dt;
  if (jogo.timerSpawn > 0) return;
  jogo.timerSpawn = info.ritmo * (1.3 - 0.55 * Math.min(1, prog));
  const qtd = randInt(info.grupo[0], info.grupo[1]);
  const centro = pontoLonge();
  // Garante a estreia anunciada na feira, mesmo quando o peso é baixo.
  let inicio = 0;
  if (jogo.primeiroGrupo && info.novo) {
    agendarPraga(info.novo, centro.x, centro.y);
    inicio = 1;
  }
  jogo.primeiroGrupo = false;
  const tipo = sortearPraga(info.mix);
  for (let i = inicio; i < qtd; i++) {
    // metade das vezes o grupo é todo da mesma praga, como um bando
    const id = Math.random() < 0.5 ? tipo : sortearPraga(info.mix);
    agendarPraga(id, centro.x + rand(-55, 55), centro.y + rand(-55, 55));
  }
}

function velocidadeJogador() { return (jogo.expedicao ? 288 : 230) * (1 + jogo.atrib.velocidade / 100); }

function machucarJogador(dano) {
  const j = jogo.jogador;
  if (j.invuln > 0) return;
  if (jogo.cascaPronta) { // Casca Grossa: o primeiro golpe da onda não conta
    jogo.cascaPronta = false;
    j.invuln = 0.6;
    texto(j.x, j.y - 30, trad('CASCA!', 'BARK!'), '#ffcd75', 16);
    Debug.evento(`${trad('Casca Grossa ignorou ', 'Thick Bark ignored ')}${dano.toFixed(1)}${trad(' de dano', ' damage')}`);
    Som.tocar('acerto');
    return;
  }
  if (classe('guardiao') && !jogo.defesa) {
    jogo.defesa = 12;
    j.invuln = 0.6;
    texto(j.x, j.y - 30, trad('BLOQUEIO!', 'BLOCK!'), '#73eff7', 16);
    Debug.evento(`${trad('Guardião bloqueou ', 'Guardian blocked ')}${dano.toFixed(1)}${trad(' de dano', ' damage')}`);
    return;
  }
  if (classe('orvalhista') && !jogo.defesa) {
    jogo.defesa = 5;
    for (const e of jogo.inimigos) if (dist2(j, e) < 190 ** 2) e.gelo = 1.5;
    particulas(j.x, j.y, '#73eff7', 18);
  }
  if (classe('cacto')) {
    for (const e of jogo.inimigos) if (dist2(j, e) < 140 ** 2) ferirPraga(e, 3 * jogo.atrib.armadura, j);
  }
  const armadura = jogo.atrib.armadura + (classe('espantalho') && jogo.parado >= 1 ? 6 : 0);
  // armadura reduz o dano de forma decrescente
  const real = dano * (12 / (12 + Math.max(0, armadura)));
  j.vida -= real;
  j.invuln = 0.6;
  jogo.tremor = 0.2;
  texto(j.x, j.y - 30, `-${real.toFixed(1)}`, '#ff6b6b', 16);
  Debug.evento(`${trad('levou ', 'took ')}${real.toFixed(1)}${trad(' de dano (', ' damage (')}${dano.toFixed(1)}${trad(' antes da armadura)', ' before armor)')}`);
  Som.tocar('dano');
  if (j.vida <= 0) fim(false);
}

function curar(v) {
  const j = jogo.jogador;
  const teto = jogo.atrib.vidaMax * (classe('noturno') ? 0.6 : 1);
  j.vida = Math.max(j.vida, Math.min(teto, j.vida + v));
}

function ferirPraga(e, dano, fonte) {
  if (e.vida <= 0) return;
  const maquina = !!(fonte && fonte.estrutura); // estrutura não dá crítico nem rouba vida
  const crit = !maquina && ((classe('ceifador') && ++jogo.acertos % 5 === 0)
    || Math.random() * 100 < jogo.atrib.critico);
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
  if (maquina) return;
  const roubo = jogo.atrib.rouboVida + (noturnoAtivo() ? 8 : 0);
  if (roubo > 0 && Math.random() * 100 < roubo) curar(1);
  if (crit && classe('pimenteiro')) {
    for (const o of jogo.inimigos) if (dist2(e, o) < 120 ** 2) incendiar(o, d * 0.2);
  }
  if (classe('polinizador')) {
    const outro = maisProximo(e.x, e.y, 180, new Set([e]));
    if (outro) { outro.vida -= d / 2; raio(e, outro, '#ff9fb0'); }
  }
  if (fonte?.arma) efeitoAcerto(e, fonte.arma, dano);
}

function praganMorre(e) {
  const p = PRAGAS[e.id];
  particulas(e.x, e.y, p.cor, p.chefe ? 60 : p.elite ? 35 : 10);
  Som.tocar(p.chefe || p.elite ? 'explosao' : 'morte');
  jogo.abates++;
  if (p.elite || p.chefe) Debug.evento(`${p.nome}${trad(' derrotada', ' defeated')}`);
  save.pragas++; // gravado no fim da onda
  if (save.pragas >= 500) conquistar('pragas500');
  if (p.elite && !(jogo.expedicao && jogo.onda < 7)) {
    conquistar('elite');
    // A sala de chefe já entrega sua recompensa ao ser concluída.
    if (jogo.expedicao?.pos !== 'chefe') jogo.premioElite = sortearPremio();
  }
  if (!jogo.expedicao && e.id === 'casulo') {
    for (const dx of [-32, 32]) agendarPraga('pulgao', e.x + dx, e.y, MAX_PRAGAS);
  }
  const tomates = tem('tomateiro') ? 2 : 1; // Pé de Tomate: cura em dobro
  if (p.elite) jogo.gotas.push({ x: e.x, y: e.y, cura: 5 * tomates, puxando: false }); // elite sempre larga um tomate
  // Grupos finitos precisam sustentar a Feira e os níveis sem reforços contínuos.
  let qtd = p.sementes;
  if (jogo.expedicao && !p.elite && !p.chefe) qtd += 2 + jogo.expedicao.andar;
  if (Math.random() * 100 < jogo.atrib.sorte) qtd++;
  for (let i = 0; i < qtd; i++) {
    jogo.gotas.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), valor: 1, puxando: false });
  }
  // de vez em quando cai um tomatinho que cura
  const chanceTomate = (0.02 + jogo.atrib.sorte / 2000) * (tem('tomateiro') ? 3 : 1);
  if (Math.random() < chanceTomate) jogo.gotas.push({ x: e.x, y: e.y, cura: 3 * tomates, puxando: false });
  // matar a rainha (todas, se vier mais de uma) encerra a onda
  if (!jogo.expedicao && p.chefe && !jogo.inimigos.some((o) => o !== e && o.vida > 0 && PRAGAS[o.id].chefe)) jogo.tempoOnda = Math.max(jogo.tempoOnda, jogo.duracaoOnda);
}

function maisProximo(x, y, alcance, ignorar) {
  let melhor = null, md = alcance * alcance;
  for (const e of jogo.inimigos) {
    if (e.vida <= 0 || ignorar?.has(e)) continue; // morreu neste quadro e ainda não saiu da lista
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

function aoAlcanceDoGolpe(e, jogador, alcance) {
  return e.vida > 0 && dist2(e, jogador) <= (alcance + e.raio) ** 2;
}

function atualizarArmas(dt) {
  const fatorVel = (1 + jogo.atrib.velAtaque / 100) * (noturnoAtivo() ? 2 : 1);
  jogo.armas.forEach((arma, i) => {
    const def = ARMAS[arma.id];
    const pos = posicaoArma(i);
    arma.recarga -= dt * fatorVel;
    arma.golpe = Math.max(0, (arma.golpe || 0) - dt);
    if (def.tipo === 'mina' || def.tipo === 'orbita') {
      if (arma.recarga > 0) return;
      arma.recarga = def.cd;
      if (def.tipo === 'mina') {
        if (jogo.minas.filter(m => m.dona === arma).length < 4) {
          jogo.minas.push({ ...pos, dona: arma, armando: 0.35 });
        }
      } else {
        const pontos = petalas(arma, i);
        for (const e of jogo.inimigos) {
          if (pontos.some(p => dist2(p, e) < (e.raio + 26) ** 2)) ferirPraga(e, danoArma(arma), pos);
        }
      }
      return;
    }
    if (def.tipo === 'golpe') {
      const j = jogo.jogador;
      const r = alcanceGolpe(arma);
      let alvo = null;
      for (const e of jogo.inimigos) {
        if (!aoAlcanceDoGolpe(e, j, r)) continue;
        if (!alvo || dist2(e, j) < dist2(alvo, j)) alvo = e;
      }
      if (!alvo) return;
      arma.angulo = Math.atan2(alvo.y - j.y, alvo.x - j.x);
      if (arma.recarga > 0) return;
      arma.recarga = def.cd;
      arma.golpe = 0.16;
      Som.tocar(['foice', 'nabo'].includes(arma.id) ? arma.id : 'enxada');
      jogo.golpes.push({ x: j.x, y: j.y, ang: arma.angulo, arco: def.arco, r, vida: 0.16 });
      const fonte = { x: j.x, y: j.y, arma: arma.id, empurrao: arma.id === 'cipo' ? -650 : def.empurrao };
      let atingidos = 0;
      for (const e of jogo.inimigos) {
        if (!aoAlcanceDoGolpe(e, j, r)) continue;
        let dif = Math.atan2(e.y - j.y, e.x - j.x) - arma.angulo;
        dif = Math.atan2(Math.sin(dif), Math.cos(dif)); // traz para −π..π
        if (Math.abs(dif) > def.arco / 2) continue;
        atingidos++;
        const golpes = arma.id === 'garfo' ? 3 : 1;
        for (let n = 0; n < golpes; n++) ferirPraga(e, danoArma(arma), fonte);
      }
      if (classe('capinador') && atingidos >= 3) curar(1);
      if (arma.id === 'coco' && atingidos) {
        explodir(alvo.x, alvo.y, 75, danoArma(arma) / 2);
        for (const o of jogo.inimigos) if (dist2(o, alvo) < 75 ** 2) o.gelo = 0.55;
      }
      return;
    }
    if (def.tipo === 'aura') {
      if (arma.recarga <= 0) {
        arma.recarga = def.cd;
        const r = raioAura(arma);
        let acertou = false;
        for (const e of jogo.inimigos) {
          if (e.vida <= 0 || dist2(e, jogo.jogador) >= (r + e.raio) ** 2) continue;
          const dano = danoArma(arma);
          ferirPraga(e, dano, null);
          efeitoAcerto(e, arma.id, dano);
          acertou = true;
        }
        if (acertou) Som.tocar('alho');
      }
      return;
    }
    const alcance = def.alcance + jogo.atrib.alcance;
    const alvo = maisProximo(pos.x, pos.y, alcance);
    if (!alvo) {
      if (arma.id === 'aspargo') arma.recarga = Math.max(arma.recarga, 0.5);
      return;
    }
    arma.angulo = Math.atan2(alvo.y - pos.y, alvo.x - pos.x);
    if (arma.recarga > 0) return;
    arma.recarga = def.cd;
    if (def.tipo === 'feixe') {
      Som.tocar('sentinela');
      raio(pos, alvo, arma.id === 'solar' ? '#ffcd75' : '#73eff7');
      ferirPraga(alvo, danoArma(arma), { ...pos, arma: arma.id });
      return;
    }
    Som.tocar(Arte.SPR['tiro_' + arma.id] ? arma.id : 'ervilha');
    const duplo = classe('semeador') && ++jogo.disparos % 4 === 0;
    const qtd = def.tipo === 'leque' ? def.qtd + (arma.nivel - 1) : 1;
    for (let k = 0; k < qtd * (duplo ? 2 : 1); k++) {
      const desvio = qtd > 1 ? ((k % qtd) / (qtd - 1) - 0.5) * def.abertura : 0;
      const ang = arma.angulo + desvio + (k >= qtd ? 0.05 : 0);
      jogo.tiros.push({
        x: pos.x, y: pos.y, vx: Math.cos(ang) * def.vel, vy: Math.sin(ang) * def.vel,
        arma: arma.id, dano: danoArma(arma), raio: def.raio, cor: def.cor, percorrido: 0, alcance: (alcance + 30) * (arma.id === 'banana' ? 2 : 1),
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
  const itens = jogo.itens.filter(it => itemPorId(it.id).estrutura);
  if (classe('apicultor')) itens.push(...itens.map(() => ({ id: 'abelha', r: 1 })));
  for (const it of itens) {
    const def = itemPorId(it.id).estrutura;
    if (!def) continue;
    let x = cx, y = cy;
    if (def.tipo !== 'mina') { // a Batata Enterrada não tem corpo: só as minas aparecem
      for (let t = 0; t < 30; t++) {
        const a = rand(0, Math.PI * 2), d = def.tipo === 'voador' ? 50 : rand(100, 300);
        const margem = jogo.expedicao ? 90 : 30;
        x = clamp(cx + Math.cos(a) * d, margem, MUNDO.w - margem);
        y = clamp(cy + Math.sin(a) * d, margem, MUNDO.h - margem);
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
      const a = rand(0, Math.PI * 2), dist = rand(70, 200), margem = jogo.expedicao ? 90 : 30;
      jogo.minas.push({
        x: clamp(j.x + Math.cos(a) * dist, margem, MUNDO.w - margem), y: clamp(j.y + Math.sin(a) * dist, margem, MUNDO.h - margem),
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
    if (!m.dona.def) explodir(m.x, m.y, 105 * fermento, danoArma(m.dona));
    else explodir(m.x, m.y, m.dona.def.explosao * fermento, danoEstrutura(m.dona.def, m.dona.r), true);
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
  if (classe('artilheiro')) raio *= 1.35;
  Som.tocar('explosao');
  particulas(x, y, '#ff9d1c', 18);
  jogo.particulas.push({ x, y, vx: 0, vy: 0, vida: 0.25, cor: 'rgba(255,170,40,.35)', anel: raio });
  for (const e of jogo.inimigos) if (e.vida > 0 && (e.x - x) ** 2 + (e.y - y) ** 2 < (raio + e.raio) ** 2) ferirPraga(e, dano, { x, y, estrutura });
}

// A aura não acumula e deixa de agir assim que a Mariposa morre.
function atualizarAuras(dt) {
  for (const e of jogo.inimigos) e.acelerado = false;
  for (const e of jogo.inimigos) {
    const alcance = PRAGAS[e.id].aura;
    if (!alcance || e.vida <= 0 || e.gelo > 0) continue;
    e.timerTiro -= dt;
    if (e.id === 'joaninha' && e.timerTiro > 0) continue;
    let alvo;
    for (const a of jogo.inimigos) {
      if (a === e || a.vida <= 0 || PRAGAS[a.id].elite || PRAGAS[a.id].chefe || dist2(e, a) > alcance ** 2) continue;
      if (e.id === 'mariposa') a.acelerado = true;
      else if (a.vida < a.vidaMax && (!alvo || a.vida / a.vidaMax < alvo.vida / alvo.vidaMax)) alvo = a;
    }
    if (alvo) {
      alvo.vida = Math.min(alvo.vidaMax, alvo.vida + alvo.vidaMax * 0.25);
      raio(e, alvo, '#a7f070');
      e.timerTiro = 2;
    }
  }
}

// O alvo fica fixo durante o aviso, dando tempo para sair da área.
function atualizarSalto(e, dt) {
  const j = jogo.jogador;
  e.timerTiro -= dt;
  if (!e.salto && e.timerTiro <= 0) {
    e.salto = { x: clamp(j.x, e.raio, MUNDO.w - e.raio), y: clamp(j.y, e.raio, MUNDO.h - e.raio),
      origemX: e.x, origemY: e.y, tempo: -0.75 };
    Som.tocar('investida');
  }
  const s = e.salto;
  if (!s) return;
  s.tempo += dt;
  const t = clamp(s.tempo / 0.45, 0, 1);
  e.x = s.origemX + (s.x - s.origemX) * t;
  e.y = s.origemY + (s.y - s.origemY) * t;
  e.altura = Math.sin(Math.PI * t) * 32;
  if (t < 1) return;
  if (dist2(s, j) <= 60 ** 2) machucarJogador(e.dano);
  particulas(e.x, e.y, '#ffcd75', 12);
  e.salto = null;
  e.altura = 0;
  e.segundoSalto = e.fase2 && !e.segundoSalto;
  e.timerTiro = e.segundoSalto ? 0.2 : 2.6;
}

function moverJogador(dt) {
  const j = jogo.jogador, { dx, dy } = direcaoEntrada();
  const margem = jogo.expedicao ? 90 : 20;
  j.x = clamp(j.x + dx * velocidadeJogador() * dt, margem, MUNDO.w - margem);
  j.y = clamp(j.y + dy * velocidadeJogador() * dt, margem, MUNDO.h - margem);
  if (dx) j.olhar = Math.sign(dx);
  j.passo += (dx || dy) ? dt * 12 : 0;
  return { dx, dy };
}

function atualizar(dt) {
  const j = jogo.jogador;
  if (jogo.expedicao) {
    jogo.expedicao.transicao = Math.max(0, jogo.expedicao.transicao - dt);
    if (jogo.expedicao.livre) return atualizarExploracao(dt);
  }
  jogo.tempoOnda += dt;

  // movimento do jogador
  const xAnterior = j.x, yAnterior = j.y;
  const { dx, dy } = moverJogador(dt);
  j.invuln = Math.max(0, j.invuln - dt);
  jogo.tremor = Math.max(0, jogo.tremor - dt);

  const movendo = classe('corredor') ? j.x !== xAnterior || j.y !== yAnterior : dx || dy;
  atualizarPoderes(dt, movendo);
  // regeneração: cada ponto = 1 de vida a cada ~(5 / ponto) segundos
  if (!classe('cacto') && jogo.atrib.regen > 0) {
    jogo.timerRegen += dt * jogo.atrib.regen / 5;
    while (jogo.timerRegen >= 1) { jogo.timerRegen--; curar(1); }
  }

  if (!jogo.expedicao) atualizarSpawn(dt);
  if (jogo.anuncio && (jogo.anuncio.t -= dt) <= 0) jogo.anuncio = null;

  // avisos viram pragas
  for (const a of jogo.avisos) a.t -= dt;
  for (const a of jogo.avisos.filter((a) => a.t <= 0)) criarPraga(a.id, a.x, a.y);
  jogo.avisos = jogo.avisos.filter((a) => a.t > 0);

  jogo.pocas = jogo.pocas.filter(p => (p.tempo -= dt) > 0);
  for (const p of jogo.pocas) if (dist2(j, p) < p.raio ** 2) machucarJogador(p.dano);
  atualizarAuras(dt);

  // pragas
  for (const e of jogo.inimigos) {
    const p = PRAGAS[e.id];
    atualizarEstados(e, dt);
    e.flash = Math.max(0, e.flash - dt);
    if (e.vida <= 0 || (e.gelo > 0 && !p.chefe && !p.elite)) continue;
    e.t += dt;
    const ang = Math.atan2(j.y - e.y, j.x - e.x);
    const d = Math.sqrt(dist2(e, j));
    let vx = Math.cos(ang) * e.vel, vy = Math.sin(ang) * e.vel;

    if (p.elite && !e.fase2) {
      e.idade = (e.idade || 0) + dt;
      if (e.vida <= e.vidaMax * 0.6 || e.idade >= 25) {
        e.fase2 = true;
        texto(e.x, e.y - 60, trad('FASE 2!', 'PHASE 2!'), '#ffcd75', 22);
      }
    }
    if (e.id === 'grilo') {
      atualizarSalto(e, dt);
      if (e.salto) continue;
    }
    if (p.atirador) {
      if (d < 230) { vx = -vx * 0.6; vy = -vy * 0.6; }
      else if (d < 300) { vx = 0; vy = 0; }
      e.timerTiro -= dt;
      if (e.timerTiro <= 0 && d < 520) {
        const segunda = e.rajada;
        e.rajada = e.fase2 && !segunda;
        e.timerTiro = e.rajada ? 0.35 : p.leque ? 2 : rand(1.8, 2.6);
        Som.tocar('tiroInimigo');
        const n = segunda ? p.leque - 1 : p.leque || 1;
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
        for (let k = 0; k < 3; k++) {
          const x = clamp(e.x + (k - 1) * 100, 40, MUNDO.w - 40);
          const y = clamp(e.y + rand(-70, 70), 40, MUNDO.h - 40);
          if (e.fase2) jogo.pocas.push({ x, y, raio: 38, tempo: 5, dano: e.dano * 0.4 });
          else if (!jogo.expedicao) agendarPraga('lesma', x, y);
        }
      }
    }
    if (p.chefe) {
      // se o tempo acabar com ela viva, a rainha fica furiosa
      const furiosa = !jogo.expedicao && jogo.tempoOnda >= jogo.duracaoOnda;
      if (furiosa) { vx *= 2; vy *= 2; }
      e.timerTiro -= dt * (furiosa ? 2 : 1);
      if (e.timerTiro <= 0) {
        e.timerTiro = 2.2;
        if (!jogo.expedicao) for (let k = 0; k < 3; k++) agendarPraga('pulgao', e.x + rand(-60, 60), e.y + rand(-60, 60));
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 + e.t;
          jogo.tirosInimigos.push({ x: e.x, y: e.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, raio: 7, dano: e.dano * 0.6, vida: 4 });
        }
      }
    }

    if (e.acelerado) { vx *= 1.3; vy *= 1.3; }
    if (e.frio > 0 || e.gelo > 0) { vx *= 0.5; vy *= 0.5; }
    e.x += (vx + e.empurrao.x) * dt;
    e.y += (vy + e.empurrao.y) * dt;
    e.empurrao.x *= 0.85; e.empurrao.y *= 0.85;
    const borda = e.raio + (jogo.expedicao ? 66 : 0);
    e.x = clamp(e.x, borda, MUNDO.w - borda);
    e.y = clamp(e.y, borda, MUNDO.h - borda);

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
      if (A.salto || B.salto) continue;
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
    guiarTiro(t);
    if (t.perfura < 0) continue;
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
  const mortas = jogo.inimigos.filter(e => e.vida <= 0);
  if (mortas.length) {
    jogo.inimigos = jogo.inimigos.filter(e => e.vida > 0);
    for (const e of mortas) praganMorre(e);
  }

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

  if (jogo.estado !== 'jogando') return;
  if (jogo.expedicao) {
    if (!jogo.inimigos.length && !jogo.avisos.length) iniciarColeta();
  } else if (jogo.tempoOnda >= jogo.duracaoOnda) {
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
  jogo.campos = [];
  jogo.raios = [];
  jogo.tirosInimigos = [];
  jogo.golpes = [];
  jogo.minas = [];
  for (const g of jogo.gotas) { g.puxando = true; g.atraso = Math.random() * 0.35; }
  Som.tocar('fimOnda');
}

function atualizarColeta(dt) {
  const j = jogo.jogador;
  jogo.tempoColeta += dt;
  if (jogo.expedicao) moverJogador(dt); // as portas vão abrir: não prende quem já corre para uma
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
  if ((jogo.gotas.length === 0 && jogo.tempoColeta > (jogo.expedicao ? 0 : 1.0)) || jogo.tempoColeta > 4) { jogo.combo = 0; fimDaOnda(); }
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
  // mostra ~680 x 462 do mundo (462 x 680 com a tela em pé); o fator é inteiro para os pixels ficarem iguais
  const [vw, vh] = canvas.height > canvas.width ? [462, 680] : [680, 462];
  K = Math.max(1, Math.round(Math.min(canvas.width / (vw / ART), canvas.height / (vh / ART))));
  // Aproxima a câmera no celular mantendo os pixels inteiros.
  if (Math.min(innerWidth, innerHeight) <= 640) K += Math.max(1, Math.round(K * 0.25));
  if (jogo?.expedicao) K = Math.min(canvas.width * ART / MUNDO.w, canvas.height * ART / (MUNDO.h + (jogo.expedicao.retrato ? 156 : 0)));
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
    Arte.sprite(bctx, e.id + '_' + quadro, x, y - Math.round(e.altura || 0), { espelhar, branco: e.flash > 0, escala: esc });
  } else {
    const img = Arte.feito(e.id + '_0');
    const voo = ['vespa', 'mariposa'].includes(e.id) ? Math.round(Math.sin(e.t * 4) * 2) : 0;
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
  const andando = direcaoEntrada().dx || direcaoEntrada().dy || jogo.expedicao?.alvo;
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
  if (jogo?.expedicao) desenharPassagens(jogo.expedicao);

  if (jogo) {
    const j = jogo.jogador;

    for (const p of jogo.pocas) {
      const r = Math.round(p.raio / ART);
      Arte.circuloCheio(bctx, bx(p.x), by(p.y), r, 'rgba(93,39,93,.75)');
      Arte.anel(bctx, bx(p.x), by(p.y), r, '#c9b0ff');
    }
    for (const e of jogo.inimigos) {
      const p = PRAGAS[e.id];
      if (p.aura && !(e.gelo > 0)) Arte.anel(bctx, bx(e.x), by(e.y), Math.round(p.aura / ART), e.id === 'joaninha' ? '#a7f070' : '#c9b0ff');
      if (e.salto) {
        Arte.anel(bctx, bx(e.salto.x), by(e.salto.y), 20, '#e43b44');
        Arte.sprite(bctx, 'aviso', bx(e.salto.x), by(e.salto.y));
      }
    }
    // avisos de nascimento (X piscando)
    for (const a of jogo.avisos) {
      if (Math.floor(a.t * 10) % 2) Arte.sprite(bctx, 'aviso', bx(a.x), by(a.y), { escala: PRAGAS[a.id].chefe ? 3 : PRAGAS[a.id].elite ? 2 : 1 });
    }

    // Auras de contato
    jogo.armas.forEach((a) => {
      if (ARMAS[a.id].tipo !== 'aura') return;
      const r = Math.round(raioAura(a) / ART);
      const cor = { cebola: '167,240,112', vampiro: '228,59,68', espinhos: '56,183,100' }[a.id] || '244,244,244';
      Arte.circuloCheio(bctx, bx(j.x), by(j.y), r, 'rgba(' + cor + ',.10)');
      Arte.anel(bctx, bx(j.x), by(j.y), r, Math.floor(t * 4) % 2 ? 'rgba(244,244,244,.45)' : 'rgba(244,244,244,.25)');
    });

    // sementes e tomatinhos
    for (const g of jogo.gotas) {
      const pulo = Math.floor(t * 3 + g.x) % 2;
      Arte.sprite(bctx, g.cura ? 'tomate' : 'semente', bx(g.x), by(g.y) - pulo);
    }

    for (const c of jogo.campos) Arte.circuloCheio(bctx, bx(c.x), by(c.y), Math.round(65 / ART), 'rgba(228,59,68,.45)');
    // área de cura da hortelã e as minas enterradas
    for (const s of jogo.estruturas) {
      if (s.def.tipo === 'cura') Arte.anel(bctx, bx(s.x), by(s.y), Math.round(s.def.alcance / ART), s.tiro > 0 ? 'rgba(167,240,112,.6)' : 'rgba(167,240,112,.22)');
    }
    for (const m of jogo.minas) {
      if (m.armando > 0 && Math.floor(m.armando * 12) % 2) continue; // pisca enquanto arma
      Arte.sprite(bctx, Math.floor(t * 3) % 2 ? 'mina_0' : 'mina_1', bx(m.x), by(m.y));
    }

    // pragas, estruturas e o brócolis, de cima para baixo
    for (const e of jogo.inimigos) {
      const cor = e.gelo > 0 || e.frio > 0 ? '#73eff7' : e.fogo > 0 ? '#ef7d57' : e.veneno > 0 ? '#a7f070' : e.sangue > 0 ? '#e43b44' : null;
      if (cor) Arte.anel(bctx, bx(e.x), by(e.y), Math.round(e.raio / ART) + 2, cor);
    }
    const ordem = jogo.inimigos.map((e) => ({ y: e.y, f: () => desenharPraga(e, t) }));
    for (const s of jogo.estruturas) if (s.def.tipo !== 'mina') ordem.push({ y: s.y, f: () => desenharEstrutura(s, t) });
    ordem.push({ y: j.y, f: () => desenharBrocolis(j, t) });
    ordem.sort((a, b) => a.y - b.y).forEach((o) => o.f());

    // armas orbitando; a que acabou de golpear salta na direção do golpe
    jogo.armas.forEach((a, i) => {
      if (a.id === 'orbital') {
        for (const petala of petalas(a, i)) Arte.sprite(bctx, 'arma_orbital', bx(petala.x), by(petala.y));
        return;
      }
      let p = posicaoArma(i);
      if (a.golpe > 0) {
        const r = alcanceGolpe(a) * 0.7;
        p = { x: j.x + Math.cos(a.angulo) * r, y: j.y + Math.sin(a.angulo) * r };
      }
      Arte.sprite(bctx, spriteArma(a), bx(p.x), by(p.y), { espelhar: Math.cos(a.angulo) < 0 });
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
    for (const r of jogo.raios) {
      bctx.strokeStyle = r.cor;
      bctx.beginPath();
      bctx.moveTo(bx(r.x), by(r.y));
      bctx.lineTo(bx(r.alvo.x), by(r.alvo.y));
      bctx.stroke();
    }
    for (const tr of jogo.tiros) {
      const sprite = 'tiro_' + tr.arma;
      Arte.sprite(bctx, Arte.SPR[sprite] ? sprite : 'arma_' + tr.arma, bx(tr.x), by(tr.y));
    }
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
    if (manche.id !== null && podeAndar()) {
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

  if (jogo.expedicao?.transicao > 0) {
    ctx.fillStyle = 'rgba(26,28,44,' + jogo.expedicao.transicao * 3 + ')';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  desenharHUD();
  if (jogo.expedicao?.queda) desenharDescida(jogo.expedicao.queda);
  Debug.desenharMundo();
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
  if (!jogo.expedicao) {
    barraPixel(m, m + 13 * u, lb, 5 * u, jogo.xp / xpParaNivel(jogo.nivel), '#257179', '#38b764');
    textoPixel(`${trad('NV ', 'LV ')}${jogo.nivel}`, m + lb + 4 * u, m + 15 * u, 3 * u, '#a7f070');
  }

  // sementes
  const sem = Arte.feito('semente');
  ctx.drawImage(sem, m, m + 22 * u, sem.width * u * 2, sem.height * u * 2);
  textoPixel(String(jogo.sementes), m + 11 * u, m + 27 * u, 4 * u, '#ffcd75');
  if (!toque) textoPixel(Som.mudo ? trad('M: SOM OFF', 'M: SOUND OFF') : trad('M: SOM ON', 'M: SOUND ON'), m, m + 38 * u, 2 * u, '#94b0c2'); // no toque há o botão

  // onda e cronômetro
  const final = jogo.onda === ONDA_FINAL;
  const exp = jogo.expedicao;
  let titulo = final ? trad('ONDA FINAL', 'FINAL WAVE') : trad('ONDA ', 'WAVE ') + jogo.onda;
  if (exp) {
    const sala = { entrada: trad('Entrada','Entry'), ninho: trad('Ninho','Nest'), guarda: trad('Guarda','Guard'),
      chefe: trad('Chefe','Boss'), feira: trad('Feira','Shop'), tesouro: trad('Tesouro','Treasure') };
    titulo = exp.andar * 10 + ' m - ' + semAcento(sala[exp.pos]).toUpperCase();
    desenharMinimapa(exp);
    if (exp.pos === 'feira') desenharBalaoTico();
  }
  const meio = exp?.portas[exp.pos].N && !exp.retrato ? W * 0.68 : W / 2;
  textoPixel(titulo, meio, m + 4 * u, 4 * u, !exp?.livre && ondaDeRainha() ? '#ef7d57' : '#ffcd75', 'center');
  if (jogo.perigo || jogo.infinito) {
    const modo = [jogo.perigo ? `${trad('PERIGO ', 'DANGER ')}${jogo.perigo}` : '', jogo.infinito ? trad('INFINITO', 'ENDLESS') : ''].filter(Boolean).join(' - ');
    textoPixel(modo, W - m, exp && toque ? canvas.height - m - 3 * u : m + 3 * u, 2.5 * u, '#ef7d57', 'right');
  }
  if (exp?.livre) {
    if (exp.mensagem) {
      const tam = Math.min(5 * u, W * 0.9 / exp.mensagem.length);
      textoPixel(exp.mensagem, W / 2, canvas.height * 0.34, tam, '#a7f070', 'center');
    }
    return;
  }
  const resto = Math.max(0, Math.ceil(jogo.duracaoOnda - jogo.tempoOnda));
  const rainhas = jogo.inimigos.filter((e) => PRAGAS[e.id].chefe);
  const rainha = rainhas[0];
  const grandao = rainha || jogo.inimigos.find((e) => PRAGAS[e.id].elite);
  if (!exp) textoPixel(rainha && resto === 0 ? trad('FURIOSA!', 'ENRAGED!') : String(resto), meio, m + 14 * u, 6 * u, resto <= 5 ? '#e43b44' : '#f4f4f4', 'center');
  if (!exp && jogo.estado === 'coletando') {
    const final2 = ondaDeRainha();
    textoPixel(final2 ? trad('RAINHA DERROTADA!', 'QUEEN DEFEATED!') : trad('ONDA COMPLETA!', 'WAVE CLEARED!'), W / 2, canvas.height * 0.3, 7 * u, '#a7f070', 'center');
  }
  if (grandao) {
    // com mais de uma Rainha a barra soma a vida de todas
    const grupo = rainha ? rainhas : [grandao];
    const frac = grupo.reduce((t, e) => t + Math.max(0, e.vida), 0) / (grupo[0].vidaMax * (rainha ? Math.max(grupo.length, jogo.rainhasNaOnda || 1) : 1));
    const nome = semAcento(PRAGAS[grandao.id].nome).toUpperCase() + (rainha && jogo.rainhasNaOnda > 1 ? ` X${rainhas.length}` : '');
    const lg = Math.min(180 * u, W - (exp ? 100 : 90) * u); // em tela estreita não cobre o contador de sementes nem o minimapa
    const yb = exp?.retrato && toque ? Math.max(m + 22 * u, 62 * (window.devicePixelRatio || 1)) : m + 22 * u; // abaixo dos botões
    barraPixel(W / 2 - lg / 2, yb, lg, 6 * u, frac, '#ef7d57', '#ffcd75', nome);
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
  const [vezes, dt] = Debug.passos(Math.min(0.05, (agora - ultimo) / 1000)); // com ?debug: congelar e velocidade
  ultimo = agora;
  const t0 = performance.now();
  for (let i = 0; i < vezes; i++) {
    if (jogo && jogo.estado === 'jogando') atualizar(dt);
    else if (jogo && jogo.estado === 'coletando') atualizarColeta(dt);
    // fora do 'jogando' o atualizar() não roda: sem isso, um dano no último instante
    // (fim da onda, morte, pausa) deixava a câmera tremendo para sempre atrás das telas
    if (jogo && jogo.estado !== 'jogando') jogo.tremor = Math.max(0, jogo.tremor - dt);
  }
  const t1 = performance.now();
  desenhar();
  Debug.quadro(agora, t1 - t0, performance.now() - t1);
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);

// para testes automatizados
window.__brocolis = { get jogo() { return jogo; }, novoJogo, atualizar, atualizarColeta, ARMAS, ITENS, PRAGAS,
  CLASSES, CLASSES_ARMA, CONQUISTAS, PERIGOS, comprar, travar, juntarArma, venderArma, gerarLoja, novaArma,
  recalcularConjuntos, contarClassesArma, bonusConjunto, chancesRaridade, ondaInfo, conquistar, liberado,
  get save() { return save; },
  get classes() { return classesEscolhidas; }, set classes(v) { classesEscolhidas = selecionarClasse(v); desenharClasses(); },
  get perigo() { return perigoEscolhido; }, set perigo(v) { perigoEscolhido = v; desenharPerigo(); } };
