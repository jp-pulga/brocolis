// Sons do Brocolator — tudo sintetizado com Web Audio (sem arquivos).
// Uso: Som.iniciar() num clique; Som.tocar('nome'); Som.musica(true/false); Som.alternarMudo().
'use strict';

const Som = (() => {
  let ac = null, mestre = null, busEfeitos = null, busMusica = null, ruido = null;
  let mudo = false;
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
    busEfeitos = ac.createGain(); busEfeitos.gain.value = 0.55; busEfeitos.connect(mestre);
    busMusica = ac.createGain(); busMusica.gain.value = 0.22; busMusica.connect(mestre);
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

  // ---------- música: loop alegre de horta, gerado nota a nota ----------
  // 16 passos por compasso, 4 compassos (I–vi–IV–V em Dó).
  const BPM = 112, PASSO = 60 / BPM / 4;
  const ACORDES = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]];
  const MELODIA = [ // semitons MIDI ou null; 64 passos
    72, null, 76, null, 79, null, 76, 74, 72, null, null, null, 74, null, 76, null,
    72, null, 69, null, 72, null, 76, null, 74, null, 72, null, 69, null, null, null,
    69, null, 72, null, 77, null, 76, null, 74, null, 72, null, 69, null, 72, null,
    71, null, 74, null, 79, null, 77, null, 76, null, 74, null, 71, null, null, null,
  ];
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  let tocando = false, passo = 0, proximo = 0, timer = null, intensa = false;

  function agendarPasso(p, t) {
    const atraso = t - ac.currentTime;
    const acorde = ACORDES[Math.floor(p / 16) % 4];
    const b = p % 16;
    // baixo
    if (b % 4 === 0) tom({ tipo: 'triangle', f: midi(acorde[0] - 12), dur: PASSO * 3, vol: 0.5, atraso, bus: busMusica });
    if (b % 4 === 2) tom({ tipo: 'triangle', f: midi(acorde[2] - 12), dur: PASSO * 1.5, vol: 0.3, atraso, bus: busMusica });
    // acorde picado
    if (b % 2 === 1) acorde.forEach((n) => tom({ tipo: 'square', f: midi(n + 12), dur: PASSO * 0.8, vol: 0.035, atraso, bus: busMusica, filtro: { f: 2200 } }));
    // melodia
    const m = MELODIA[p % 64];
    if (m) tom({ tipo: 'triangle', f: midi(m), dur: PASSO * 1.8, vol: 0.22, atraso, bus: busMusica });
    // percussão
    if (b % 8 === 0) tom({ tipo: 'sine', f: 140, f2: 45, dur: 0.18, vol: 0.6, atraso, bus: busMusica });
    if (b % 8 === 4) chiado({ dur: 0.12, vol: 0.25, f: 1800, q: 0.8, atraso, bus: busMusica });
    if (intensa || b % 2 === 0) chiado({ dur: 0.03, vol: intensa ? 0.12 : 0.07, f: 8000, tipo: 'highpass', atraso, bus: busMusica });
  }

  function agendador() {
    while (proximo < ac.currentTime + 0.15) {
      agendarPasso(passo, proximo);
      proximo += PASSO * (intensa ? 0.85 : 1);
      passo++;
    }
  }

  function musica(ligar, opcoes = {}) {
    if (!ac) return;
    intensa = !!opcoes.intensa;
    if (ligar && !tocando) {
      tocando = true; passo = 0; proximo = ac.currentTime + 0.05;
      timer = setInterval(agendador, 40);
    } else if (!ligar && tocando) {
      tocando = false; clearInterval(timer);
    }
  }

  function alternarMudo() {
    mudo = !mudo;
    try { localStorage.setItem('brocolis-mudo', mudo ? '1' : '0'); } catch { /* sem storage */ }
    if (mestre) mestre.gain.setTargetAtTime(mudo ? 0 : 0.8, ac.currentTime, 0.02);
    return mudo;
  }

  return { iniciar, tocar, musica, alternarMudo, get mudo() { return mudo; } };
})();
