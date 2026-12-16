// Sons do Brocolator — tudo sintetizado com Web Audio (sem arquivos).
// Uso: Som.iniciar() num clique; Som.tocar('nome'); Som.musica(true/false); Som.proximaFaixa() a cada onda;
// Som.abafar(true/false) na feira; Som.alternarMudo(); Som.volume('musica' | 'efeitos', 0..1) (sem valor, só lê).
'use strict';

const Som = (() => {
  let ac = null, mestre = null, busEfeitos = null, busMusica = null, filtroMusica = null, ruido = null;
  let mudo = false, abafado = false;
  // volume de cada canal escolhido pela pessoa (0 a 1), multiplica o ganho base do canal
  const vol = { musica: 1, efeitos: 1 };
  const GANHO = { efeitos: 0.55, musica: 0.33, musicaAbafada: 0.255 };
  try {
    const v = JSON.parse(localStorage.getItem('brocolis-volumes'));
    for (const k of ['musica', 'efeitos']) if (v && Number.isFinite(v[k])) vol[k] = Math.min(1, Math.max(0, v[k]));
  } catch { /* sem storage */ }
  const ganhoEfeitos = () => GANHO.efeitos * vol.efeitos;
  const ganhoMusica = () => (abafado ? GANHO.musicaAbafada : GANHO.musica) * vol.musica;
  const ultimo = {}; // limita repetição do mesmo som

  function iniciar() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    mestre = ac.createGain(); mestre.gain.value = 0.8;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    mestre.connect(comp).connect(ac.destination);
    busEfeitos = ac.createGain(); busEfeitos.gain.value = ganhoEfeitos(); busEfeitos.connect(mestre);
    busMusica = ac.createGain(); busMusica.gain.value = ganhoMusica();
    filtroMusica = ac.createBiquadFilter(); filtroMusica.type = 'lowpass'; filtroMusica.frequency.value = 18000; filtroMusica.Q.value = 0.7;
    busMusica.connect(filtroMusica).connect(mestre);
    // ruído branco reaproveitado
    ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    try { mudo = localStorage.getItem('brocolis-mudo') === '1'; } catch { /* sem storage */ }
    mestre.gain.value = mudo ? 0 : 0.8;
  }

  // ---------- blocos ----------
  function tom({ tipo = 'sine', f = 440, f2 = null, dur = 0.15, vol = 0.3, ataque = 0.005, atraso = 0, bus = busEfeitos, filtro = null }) {
    const t = ac.currentTime + atraso;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let no = o;
    if (filtro) {
      const fl = ac.createBiquadFilter();
      fl.type = filtro.tipo || 'lowpass'; fl.frequency.value = filtro.f; fl.Q.value = filtro.q || 1;
      no.connect(fl); no = fl;
    }
    no.connect(g).connect(bus);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function chiado({ dur = 0.2, vol = 0.3, f = 1200, f2 = null, tipo = 'bandpass', q = 1, atraso = 0, bus = busEfeitos }) {
    const t = ac.currentTime + atraso;
    const s = ac.createBufferSource();
    s.buffer = ruido;
    const fl = ac.createBiquadFilter();
    fl.type = tipo; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(bus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  const v = (x) => x * (0.92 + Math.random() * 0.16); // pequena variação de afinação

  // ---------- efeitos ----------
  const EFEITOS = {
    // tiros de cada arma
    ervilha: () => tom({ tipo: 'sine', f: v(700), f2: 300, dur: 0.07, vol: 0.12 }),
    cenoura: () => chiado({ dur: 0.09, vol: 0.18, f: 3000, f2: 900, q: 2 }),
    pimenta: () => { chiado({ dur: 0.16, vol: 0.14, f: 900, f2: 2500, q: 3 }); tom({ tipo: 'sawtooth', f: v(220), f2: 120, dur: 0.1, vol: 0.05, filtro: { f: 900 } }); },
    milho:   () => { for (let i = 0; i < 3; i++) chiado({ dur: 0.04, vol: 0.18, f: v(2200), q: 4, atraso: i * 0.025 }); },
    alho:    () => chiado({ dur: 0.25, vol: 0.05, f: 500, f2: 300, q: 0.7 }),
    abobora: () => tom({ tipo: 'triangle', f: v(260), f2: 140, dur: 0.14, vol: 0.18 }),
    // corpo a corpo: um "vush" de lâmina; o nabo é uma pancada grave
    enxada:  () => chiado({ dur: 0.12, vol: 0.2, f: 1800, f2: 500, q: 1.5 }),
    foice:   () => chiado({ dur: 0.18, vol: 0.18, f: 3500, f2: 900, q: 2 }),
    nabo:    () => { tom({ tipo: 'sine', f: v(150), f2: 60, dur: 0.16, vol: 0.3 }); chiado({ dur: 0.08, vol: 0.15, f: 700, tipo: 'lowpass' }); },
    // estruturas: o "tuc" da sentinela e o brotinho da hortelã e do canteiro
    sentinela: () => tom({ tipo: 'triangle', f: v(520), f2: 260, dur: 0.06, vol: 0.08 }),
    broto:   () => [659, 880].forEach((f, i) => tom({ tipo: 'sine', f, dur: 0.1, vol: 0.07, atraso: i * 0.05 })),
    explosao: () => { chiado({ dur: 0.45, vol: 0.4, f: 800, f2: 90, tipo: 'lowpass' }); tom({ tipo: 'sine', f: 110, f2: 40, dur: 0.35, vol: 0.4 }); },

    acerto:  () => tom({ tipo: 'square', f: v(240), f2: 140, dur: 0.05, vol: 0.05, filtro: { f: 1500 } }),
    critico: () => { tom({ tipo: 'square', f: v(900), f2: 500, dur: 0.07, vol: 0.07, filtro: { f: 3000 } }); },
    // praga morrendo: "ploc" molhado
    morte:   () => { tom({ tipo: 'sine', f: v(500), f2: 90, dur: 0.13, vol: 0.22 }); chiado({ dur: 0.08, vol: 0.12, f: 1800, q: 1.5 }); },
    coleta:  (n = 0) => tom({ tipo: 'sine', f: 880 * Math.pow(2, Math.min(n, 12) / 12), dur: 0.09, vol: 0.1 }),
    cura:    () => [523, 659, 784].forEach((f, i) => tom({ tipo: 'triangle', f, dur: 0.18, vol: 0.15, atraso: i * 0.06 })),
    dano:    () => { tom({ tipo: 'sawtooth', f: 180, f2: 70, dur: 0.22, vol: 0.25, filtro: { f: 1200 } }); chiado({ dur: 0.12, vol: 0.2, f: 600, tipo: 'lowpass' }); },
    nivel:   () => [523, 659, 784, 1047].forEach((f, i) => tom({ tipo: 'square', f, dur: 0.16, vol: 0.09, atraso: i * 0.07, filtro: { f: 3000 } })),
    aviso:   () => tom({ tipo: 'sine', f: 1200, dur: 0.04, vol: 0.03 }),
    tiroInimigo: () => tom({ tipo: 'sawtooth', f: v(420), f2: 200, dur: 0.12, vol: 0.06, filtro: { f: 1400 } }),
    investida: () => chiado({ dur: 0.3, vol: 0.12, f: 400, f2: 2400, q: 6 }),
    comprar: () => { tom({ tipo: 'square', f: 988, dur: 0.07, vol: 0.08, filtro: { f: 4000 } }); tom({ tipo: 'square', f: 1319, dur: 0.18, vol: 0.08, atraso: 0.07, filtro: { f: 4000 } }); },
    trocar:  () => chiado({ dur: 0.18, vol: 0.15, f: 1500, f2: 4000, q: 2 }),
    travar:  () => tom({ tipo: 'square', f: 520, f2: 380, dur: 0.06, vol: 0.08, filtro: { f: 2000 } }),
    juntar:  () => [659, 880, 1319].forEach((f, i) => tom({ tipo: 'triangle', f, dur: 0.14, vol: 0.14, atraso: i * 0.05 })),
    vender:  () => { tom({ tipo: 'square', f: 1319, dur: 0.06, vol: 0.07, filtro: { f: 4000 } }); tom({ tipo: 'square', f: 988, dur: 0.14, vol: 0.07, atraso: 0.06, filtro: { f: 4000 } }); },
    conquista: () => [784, 988, 1175, 1568].forEach((f, i) => tom({ tipo: 'triangle', f, dur: 0.3, vol: 0.16, atraso: i * 0.09 })),
    clique:  () => tom({ tipo: 'triangle', f: 660, dur: 0.05, vol: 0.12 }),
    negado:  () => tom({ tipo: 'square', f: 150, dur: 0.12, vol: 0.08, filtro: { f: 800 } }),
    inicioOnda: () => [392, 523].forEach((f, i) => tom({ tipo: 'triangle', f, dur: 0.25, vol: 0.18, atraso: i * 0.12 })),
    fimOnda: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tom({ tipo: 'triangle', f, dur: 0.2, vol: 0.16, atraso: i * 0.08 })),
    chefe:   () => { tom({ tipo: 'sawtooth', f: 90, f2: 55, dur: 1.2, vol: 0.3, filtro: { f: 500 } }); chiado({ dur: 1.0, vol: 0.2, f: 300, f2: 120, tipo: 'lowpass' }); },
    vitoria: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tom({ tipo: 'triangle', f, dur: 0.4, vol: 0.18, atraso: i * 0.11 })),
    derrota: () => [392, 349, 311, 262].forEach((f, i) => tom({ tipo: 'triangle', f, dur: 0.5, vol: 0.18, atraso: i * 0.22 })),
  };

  // intervalo mínimo entre repetições (s) — evita a parede de som com muitas armas
  const INTERVALO = { acerto: 0.035, critico: 0.05, morte: 0.04, coleta: 0.03, ervilha: 0.05, milho: 0.08, pimenta: 0.07,
    cenoura: 0.05, abobora: 0.08, enxada: 0.06, foice: 0.08, nabo: 0.08, explosao: 0.08, aviso: 0.12, tiroInimigo: 0.08, alho: 0.4, investida: 0.15, sentinela: 0.07 };

  function tocar(nome, arg) {
    if (!ac || mudo || !EFEITOS[nome]) return;
    const agora = ac.currentTime;
    if (agora - (ultimo[nome] || -1) < (INTERVALO[nome] || 0)) return;
    ultimo[nome] = agora;
    EFEITOS[nome](arg);
  }

  // ---------- música: várias faixas geradas nota a nota ----------
  // Como no Brotato: cada onda toca uma faixa diferente (sorteadas sem repetir até acabar a lista),
  // a Rainha tem a faixa dela e, na feira e na escolha de melhoria, a música continua abafada.
  // Cada faixa tem 16 passos por compasso; `acordes` traz um acorde por compasso (notas MIDI, o baixo
  // toca uma oitava abaixo) e `melodia`, um compasso por linha.
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const oit = (...notas) => notas.flatMap((n) => [n, null]); // compasso escrito em colcheias
  const _ = null;
  const PARES = [0, 2, 4, 6, 8, 10, 12, 14];
  const TODOS = [...PARES, 1, 3, 5, 7, 9, 11, 13, 15];
  // acordes (fundamental entre 45 e 58, para o baixo não sumir em caixinha de celular)
  const ACORDE = {
    C: [48, 52, 55], D: [50, 54, 57], Dm: [50, 53, 57], Em: [52, 55, 59], F: [53, 57, 60],
    G: [55, 59, 62], Am: [57, 60, 64], Bb: [58, 62, 65], B: [47, 51, 54],
  };
  // baixo: [passo, nota do acorde (0, 1 ou 2), duração em passos, volume, oitava a mais]
  const BAIXO = {
    marcha: PARES.map((p) => (p % 4 === 0 ? [p, 0, 3, 0.5] : [p, 2, 1.5, 0.3])),
    baiao: [[0, 0, 2.5, 0.5], [3, 0, 1.5, 0.35], [6, 2, 2, 0.4], [8, 0, 2.5, 0.5], [11, 0, 1.5, 0.35], [14, 2, 2, 0.4]],
    corrida: PARES.map((p) => [p, 0, 1.6, 0.42, p % 8 === 6 ? 1 : 0]),
    lento: [[0, 0, 7, 0.5], [8, 2, 3.5, 0.35], [12, 1, 3.5, 0.3]],
  };
  const TIMBRE = {
    doce: { tipo: 'triangle', vol: 0.22 },
    chip: { tipo: 'square', vol: 0.075, filtro: { f: 3200 } },
    serra: { tipo: 'sawtooth', vol: 0.085, filtro: { f: 2600, q: 2 } },
    flauta: { tipo: 'sine', vol: 0.24 },
  };

  const FAIXAS = [
    { // a original: I–vi–IV–V em Dó
      nome: 'Horta ao Sol', bpm: 112, timbre: TIMBRE.doce, baixo: BAIXO.marcha,
      bumbo: [0, 8], caixa: [4, 12], chimbal: PARES, picado: [1, 3, 5, 7, 9, 11, 13, 15],
      acordes: [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]],
      melodia: [
        72, _, 76, _, 79, _, 76, 74, 72, _, _, _, 74, _, 76, _,
        72, _, 69, _, 72, _, 76, _, 74, _, 72, _, 69, _, _, _,
        69, _, 72, _, 77, _, 76, _, 74, _, 72, _, 69, _, 72, _,
        71, _, 74, _, 79, _, 77, _, 76, _, 74, _, 71, _, _, _,
      ],
    },
    { // saltitante, em Sol
      nome: 'Feira de Domingo', bpm: 124, timbre: TIMBRE.chip, baixo: BAIXO.marcha,
      bumbo: [0, 6, 8], caixa: [4, 12], chimbal: PARES, picado: [2, 3, 6, 7, 10, 11, 14, 15],
      acordes: [ACORDE.G, ACORDE.Em, ACORDE.C, ACORDE.D, ACORDE.G, ACORDE.Em, ACORDE.C, ACORDE.D],
      melodia: [
        ...oit(67, 71, 74, 71, 79, _, 74, _),
        ...oit(76, _, 71, 76, 79, _, 76, _),
        ...oit(72, 76, 79, 76, 81, _, 79, _),
        ...oit(78, _, 74, 78, 81, 78, 74, _),
        ...oit(79, _, 83, 79, 74, _, 71, _),
        ...oit(76, 79, 76, 71, 76, _, _, _),
        ...oit(72, 74, 76, 79, 76, 74, 72, _),
        ...oit(74, _, 78, _, 81, 78, 74, _),
      ],
    },
    { // tensa e corrida, em Lá menor
      nome: 'Sol a Pino', bpm: 132, timbre: TIMBRE.serra, baixo: BAIXO.corrida,
      bumbo: [0, 4, 8, 12], caixa: [4, 12], chimbal: TODOS, arpejo: true,
      acordes: [ACORDE.Am, ACORDE.F, ACORDE.C, ACORDE.G, ACORDE.Am, ACORDE.F, ACORDE.C, ACORDE.G],
      melodia: [
        ...oit(69, 72, 76, 72, 69, 72, 76, 81),
        ...oit(77, 76, 72, 69, 72, _, 69, _),
        ...oit(67, 72, 76, 72, 79, _, 76, _),
        ...oit(74, 71, 67, 71, 74, 79, 74, _),
        ...oit(81, _, 76, 81, 84, _, 81, _),
        ...oit(77, 81, 84, 81, 77, _, 72, _),
        ...oit(76, 79, 84, 79, 76, _, 72, _),
        ...oit(74, 79, 83, 79, 74, _, 71, _),
      ],
    },
    { // calma, em Ré menor
      nome: 'Chuva na Roça', bpm: 100, timbre: TIMBRE.flauta, baixo: BAIXO.lento, durNota: 3.4,
      bumbo: [0, 10], caixa: [8], chimbal: PARES, arpejo: true,
      acordes: [ACORDE.Dm, ACORDE.Bb, ACORDE.F, ACORDE.C, ACORDE.Dm, ACORDE.Bb, ACORDE.F, ACORDE.C],
      melodia: [
        ...oit(74, _, _, 77, 81, _, 77, _),
        ...oit(74, _, 70, _, 77, _, _, _),
        ...oit(72, _, _, 77, 81, _, 84, _),
        ...oit(79, _, 76, _, 72, _, _, _),
        ...oit(81, _, 77, 74, 77, _, 81, _),
        ...oit(82, _, 77, _, 74, _, 77, _),
        ...oit(81, _, 77, _, 72, _, 77, _),
        ...oit(76, _, 79, _, 76, 74, 72, _),
      ],
    },
    { // forró de 8 bits, em Fá
      nome: 'Baile do Milharal', bpm: 140, timbre: TIMBRE.chip, baixo: BAIXO.baiao,
      bumbo: [0, 3, 8, 11], caixa: [4, 12, 15], chimbal: TODOS, picado: [2, 6, 7, 10, 14, 15],
      acordes: [ACORDE.F, ACORDE.Bb, ACORDE.C, ACORDE.F, ACORDE.Dm, ACORDE.Bb, ACORDE.C, ACORDE.C],
      melodia: [
        ...oit(77, 81, 84, 81, 77, 81, 84, _),
        ...oit(82, 77, 74, 77, 82, _, 77, _),
        ...oit(79, 76, 72, 76, 79, 82, 79, _),
        ...oit(77, _, 81, _, 77, _, _, _),
        ...oit(74, 77, 81, 77, 74, 77, 81, _),
        ...oit(82, 81, 77, 74, 77, _, 74, _),
        ...oit(76, 79, 76, 72, 76, 79, 84, _),
        ...oit(82, 79, 76, 79, 84, _, _, _),
      ],
    },
  ];

  // só nas ondas da Rainha: Mi menor, rápida
  const FAIXA_RAINHA = {
    nome: 'A Rainha', bpm: 150, timbre: TIMBRE.serra, baixo: BAIXO.corrida,
    bumbo: [0, 4, 8, 12, 14], caixa: [4, 12], chimbal: TODOS, volChimbal: 0.12, arpejo: true,
    acordes: [ACORDE.Em, ACORDE.Em, ACORDE.C, ACORDE.D, ACORDE.Em, ACORDE.Em, ACORDE.C, ACORDE.B],
    melodia: [
      ...oit(76, 76, 79, 76, 83, 76, 79, 76),
      ...oit(76, 76, 79, 76, 84, 83, 79, 76),
      ...oit(72, 76, 79, 76, 84, _, 79, _),
      ...oit(74, 78, 81, 78, 86, _, 81, _),
      ...oit(83, _, 79, 83, 88, _, 83, _),
      ...oit(86, 83, 79, 76, 79, _, 76, _),
      ...oit(72, 76, 79, 84, 83, 79, 76, 72),
      ...oit(71, 75, 78, 75, 83, 78, 75, _),
    ],
  };

  let tocando = false, passo = 0, proximo = 0, timer = null;
  let faixa = null;        // a que está tocando
  let daOnda = null;       // a faixa sorteada para a onda atual
  let fila = [];           // as próximas, já embaralhadas

  // sorteia a faixa da próxima onda; só repete depois de tocar todas
  function proximaFaixa() {
    if (!fila.length) {
      fila = FAIXAS.slice();
      for (let i = fila.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        [fila[i], fila[k]] = [fila[k], fila[i]];
      }
      if (fila[0] === daOnda) fila.push(fila.shift()); // não emenda a mesma na virada da lista
    }
    daOnda = fila.shift();
    return daOnda.nome;
  }

  function agendarPasso(p, t) {
    const fx = faixa, P = 60 / fx.bpm / 4, bus = busMusica;
    const atraso = Math.max(0, t - ac.currentTime);
    const acorde = fx.acordes[Math.floor(p / 16) % fx.acordes.length];
    const b = p % 16;
    for (const [quando, grau, dur, vol, oitava = 0] of fx.baixo) {
      if (quando === b) tom({ tipo: 'triangle', f: midi(acorde[grau] - 12 + oitava * 12), dur: P * dur, vol, atraso, bus });
    }
    // acompanhamento: acorde picado ou arpejo
    if (fx.arpejo) tom({ tipo: 'square', f: midi(acorde[[0, 1, 2, 1][b % 4]] + 12), dur: P * 0.9, vol: 0.04, atraso, bus, filtro: { f: 1800 } });
    else if (fx.picado.includes(b)) acorde.forEach((n) => tom({ tipo: 'square', f: midi(n + 12), dur: P * 0.8, vol: 0.035, atraso, bus, filtro: { f: 2200 } }));
    // melodia
    const m = fx.melodia[p % fx.melodia.length];
    if (m) tom({ ...fx.timbre, f: midi(m), dur: P * (fx.durNota || 1.8), atraso, bus });
    // percussão
    if (fx.bumbo.includes(b)) tom({ tipo: 'sine', f: 140, f2: 45, dur: 0.18, vol: 0.6, atraso, bus });
    if (fx.caixa.includes(b)) chiado({ dur: 0.12, vol: 0.25, f: 1800, q: 0.8, atraso, bus });
    if (fx.chimbal.includes(b)) chiado({ dur: 0.03, vol: (fx.volChimbal || 0.07) * (b % 2 ? 0.6 : 1), f: 8000, tipo: 'highpass', atraso, bus });
  }

  function agendador() {
    while (proximo < ac.currentTime + 0.15) {
      agendarPasso(passo, proximo);
      proximo += 60 / faixa.bpm / 4;
      passo++;
    }
  }

  // Som.musica(true) toca a faixa da onda; { rainha: true } troca pela da Rainha. Pausar e voltar segue do mesmo ponto.
  function musica(ligar, opcoes = {}) {
    if (!ac) return;
    if (!ligar) {
      if (tocando) { tocando = false; clearInterval(timer); }
      return;
    }
    if (!daOnda) proximaFaixa();
    const nova = opcoes.rainha ? FAIXA_RAINHA : daOnda;
    if (nova !== faixa) { faixa = nova; passo = 0; }
    if (!tocando) {
      tocando = true; proximo = ac.currentTime + 0.05;
      passo -= passo % 16; // volta ao começo do compasso
      timer = setInterval(agendador, 40);
    }
  }

  // feira e escolha de melhoria: a música segue tocando, abafada e mais baixa
  function abafar(sim) {
    abafado = sim;
    if (!ac) return;
    filtroMusica.frequency.setTargetAtTime(sim ? 650 : 18000, ac.currentTime, 0.12);
    busMusica.gain.setTargetAtTime(ganhoMusica(), ac.currentTime, 0.12);
  }

  // volume('musica') lê; volume('musica', 0.5) muda e guarda
  function volume(canal, v) {
    if (!(canal in vol)) return undefined;
    if (v === undefined) return vol[canal];
    vol[canal] = Math.min(1, Math.max(0, Number(v) || 0));
    try { localStorage.setItem('brocolis-volumes', JSON.stringify(vol)); } catch { /* sem storage */ }
    if (ac) {
      const bus = canal === 'musica' ? busMusica : busEfeitos;
      bus.gain.setTargetAtTime(canal === 'musica' ? ganhoMusica() : ganhoEfeitos(), ac.currentTime, 0.03);
    }
    return vol[canal];
  }

  function alternarMudo() {
    mudo = !mudo;
    try { localStorage.setItem('brocolis-mudo', mudo ? '1' : '0'); } catch { /* sem storage */ }
    if (mestre) mestre.gain.setTargetAtTime(mudo ? 0 : 0.8, ac.currentTime, 0.02);
    return mudo;
  }

  return { iniciar, tocar, musica, proximaFaixa, abafar, alternarMudo, volume, get mudo() { return mudo; }, get faixa() { return faixa && faixa.nome; } };
})();
