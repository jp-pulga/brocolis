// Ferramentas de debug: só existem com ?debug na URL (ex.: index.html?debug).
// F3 mostra o painel de status, F4 as camadas no mundo, P congela, N avança um quadro, V troca a velocidade.
// O jogo chama os ganchos de Debug; sem ?debug todos eles são vazios.
const Debug = (() => {
  const ativo = new URLSearchParams(location.search).has('debug');
  const vazio = { ativo: false, passos: (dt) => [1, dt], quadro() {}, desenharMundo() {}, evento() {} };
  if (!ativo) return vazio;

  const CHAVE = 'brocolator-debug';
  const opcoes = Object.assign({
    painel: true, mundo: true,
    camadas: { hitbox: true, alcance: true, aura: true, vida: true, spawn: true },
  }, JSON.parse(localStorage.getItem(CHAVE) || '{}'));
  const gravar = () => localStorage.setItem(CHAVE, JSON.stringify(opcoes));
  const NOMES_CAMADA = { hitbox: 'Hitboxes', alcance: 'Alcance das armas', aura: 'Auras das pragas',
    vida: 'Vida e nome das pragas', spawn: 'Spawns agendados' };
  const VELOCIDADES = [1, 2, 0.5];

  let congelado = false, avancar = 0, vel = 0;
  // tempos dos últimos quadros (ms): intervalo entre quadros, lógica e desenho
  const N = 120, intervalos = new Float32Array(N), logicas = new Float32Array(N), desenhos = new Float32Array(N);
  let iq = 0, anterior = 0, proximaPintura = 0;
  const eventos = [];

  // ---------- painel ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
#debug { position: fixed; right: 8px; top: 8px; bottom: 8px; width: 320px; z-index: 30; overflow: auto;
  background: rgba(26,28,44,.9); border: 3px solid #566c86; padding: 8px 10px; font-family: "VT323", monospace;
  font-size: 18px; line-height: 1.05; color: #f4f4f4; user-select: text; -webkit-user-select: text; }
#debug.oculta { display: none; }
#debug h4 { font-family: "Press Start 2P", monospace; font-size: 8px; color: #ffcd75; margin: 10px 0 4px; letter-spacing: 1px; }
#debug .l { display: flex; justify-content: space-between; gap: 8px; }
#debug .l > span:first-child { color: #94b0c2; }
#debug .ok { color: #a7f070; } #debug .av { color: #ffcd75; } #debug .mal { color: #e43b44; }
#debug .chips { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 2px; }
#debug .chips span { background: #333c57; padding: 0 4px; }
#debug .rec { height: 5px; background: #333c57; margin: 1px 0 3px; }
#debug .rec i { display: block; height: 5px; background: #41a6f6; }
#debug .rec i.pronta { background: #38b764; }
#debug canvas { display: block; width: 100%; height: 34px; image-rendering: auto; margin: 3px 0; }
#debug .ctrl { display: flex; gap: 4px; flex-wrap: wrap; }
#debug button { font-family: "Press Start 2P", monospace; font-size: 8px; padding: 5px 6px; color: #f4f4f4;
  background: #333c57; border: 2px solid #1a1c2c; cursor: pointer; box-shadow: none; margin: 0; width: auto; }
#debug button.on { background: #257179; }
#debug label { display: block; cursor: pointer; }
#debug .log div { color: #c2c3c7; } #debug .log b { color: #ffcd75; font-weight: normal; }
#debug .dica { color: #94b0c2; font-size: 15px; margin-top: 8px; }`;
  document.head.appendChild(estilo);

  const painel = document.createElement('div');
  painel.id = 'debug';
  painel.innerHTML = `
<h4 style="margin-top:0">CONTROLES</h4>
<div class="ctrl"><button data-acao="congelar">P · Congelar</button><button data-acao="avancar">N · +1 quadro</button>
<button data-acao="vel">V · 1x</button><button data-acao="mundo">F4 · Camadas</button></div>
<div id="dbg-camadas">${Object.entries(NOMES_CAMADA).map(([k, n]) =>
    `<label><input type="checkbox" data-camada="${k}"> ${n}</label>`).join('')}</div>
<h4>DESEMPENHO</h4><canvas id="dbg-grafico" width="300" height="34"></canvas><div id="dbg-desempenho"></div>
<h4>PARTIDA</h4><div id="dbg-partida"></div>
<h4>SPAWN</h4><div id="dbg-spawn"></div>
<h4>ENTIDADES</h4><div id="dbg-entidades"></div>
<h4>ARMAS (RECARGA)</h4><div id="dbg-armas"></div>
<h4>JOGADOR</h4><div id="dbg-jogador"></div>
<h4>ÚLTIMOS EVENTOS</h4><div id="dbg-eventos" class="log"></div>
<div class="dica">F3 esconde este painel. O debug só aparece com ?debug na URL.</div>`;
  document.body.appendChild(painel);
  const el = (id) => document.getElementById('dbg-' + id);
  const botao = (acao) => painel.querySelector(`[data-acao="${acao}"]`);

  for (const c of painel.querySelectorAll('[data-camada]')) {
    c.checked = !!opcoes.camadas[c.dataset.camada];
    c.onchange = () => { opcoes.camadas[c.dataset.camada] = c.checked; gravar(); };
  }
  const acoes = {
    congelar() { congelado = !congelado; },
    avancar() { congelado = true; avancar++; },
    vel() { vel = (vel + 1) % VELOCIDADES.length; },
    mundo() { opcoes.mundo = !opcoes.mundo; gravar(); },
    painel() { opcoes.painel = !opcoes.painel; gravar(); },
  };
  function agir(acao) { acoes[acao](); atualizarBotoes(); }
  painel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { agir(b.dataset.acao); b.blur(); }
  });
  function atualizarBotoes() {
    painel.classList.toggle('oculta', !opcoes.painel);
    botao('congelar').classList.toggle('on', congelado);
    botao('vel').textContent = `V · ${String(VELOCIDADES[vel]).replace('.', ',')}x`;
    botao('vel').classList.toggle('on', vel !== 0);
    botao('mundo').classList.toggle('on', opcoes.mundo);
    el('camadas').style.display = opcoes.mundo ? '' : 'none';
  }
  atualizarBotoes();

  const TECLAS = { F3: 'painel', F4: 'mundo', p: 'congelar', n: 'avancar', v: 'vel' };
  addEventListener('keydown', (e) => {
    const acao = TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!acao || e.target.closest?.('input[type=range]')) return;
    e.preventDefault();
    agir(acao);
  });

  // ---------- ganchos do laço ----------
  // quantas vezes rodar a lógica neste quadro, e com qual dt
  function passos(dt) {
    if (congelado) {
      if (!avancar) return [0, dt];
      avancar--;
      return [1, 1 / 60];
    }
    const v = VELOCIDADES[vel];
    return v >= 1 ? [v, dt] : [1, dt * v];
  }

  function quadro(agora, msLogica, msDesenho) {
    intervalos[iq] = anterior ? agora - anterior : 16.7;
    logicas[iq] = msLogica; desenhos[iq] = msDesenho;
    iq = (iq + 1) % N;
    anterior = agora;
    if (opcoes.painel && agora >= proximaPintura) { proximaPintura = agora + 250; pintar(); }
  }

  const fmt = (v, c = 1) => (Math.round(v * 10 ** c) / 10 ** c).toFixed(c).replace('.', ',');
  const linha = (rot, val, cls = '') => `<div class="l"><span>${rot}</span><span class="${cls}">${val}</span></div>`;
  const media = (a) => a.reduce((t, v) => t + v, 0) / a.length;

  function grafico() {
    const cv = el('grafico'), g = cv.getContext('2d'), w = cv.width, h = cv.height, bw = w / N;
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(244,244,244,.15)';
    g.fillRect(0, h - Math.round(16.7 / 50 * h), w, 1); // linha dos 60 fps
    for (let k = 0; k < N; k++) {
      const v = intervalos[(iq + k) % N];
      const a = Math.min(h, Math.round(v / 50 * h));
      g.fillStyle = v > 34 ? '#e43b44' : v > 20 ? '#ffcd75' : '#38b764';
      g.fillRect(k * bw, h - a, Math.max(1, bw - 0.5), a);
    }
  }

  function pintar() {
    const mi = media(intervalos), pior = Math.max(...intervalos), fps = 1000 / mi;
    grafico();
    el('desempenho').innerHTML =
      linha('FPS', Math.round(fps), fps >= 55 ? 'ok' : fps >= 40 ? 'av' : 'mal')
      + linha('Quadro média / pior', `${fmt(mi)} / ${fmt(pior)} ms`, pior > 34 ? 'av' : '')
      + linha('atualizar / desenhar', `${fmt(media(logicas), 2)} / ${fmt(media(desenhos), 2)} ms`);
    if (typeof jogo === 'undefined' || !jogo) {
      el('partida').innerHTML = linha('Estado', 'sem partida');
      for (const id of ['spawn', 'entidades', 'armas', 'jogador']) el(id).innerHTML = '';
      el('eventos').innerHTML = '';
      return;
    }
    const info = ondaInfo(jogo.onda);
    const estado = congelado ? 'congelado' : jogo.estado;
    el('partida').innerHTML =
      linha('Estado', estado + (VELOCIDADES[vel] !== 1 ? ` · ${String(VELOCIDADES[vel]).replace('.', ',')}x` : ''),
        congelado ? 'av' : jogo.estado === 'jogando' ? 'ok' : '')
      + linha('Onda · tempo', `${jogo.onda} · ${fmt(jogo.tempoOnda)} / ${fmt(jogo.duracaoOnda, 0)} s`)
      + linha('Perigo · cenário', `${jogo.perigo}${jogo.infinito ? ' · infinito' : ''} · ${jogo.cenario}`)
      + linha('Classe', jogo.classes.map(c => CLASSES[c].nome).join(', '))
      + linha('Nível · XP', `${jogo.nivel} · ${jogo.xp}/${xpParaNivel(jogo.nivel)}`)
      + linha('Sementes · abates', `${jogo.sementes} · ${jogo.abates}`);

    const esp = info.especial || '';
    let especial = '—';
    if (esp === 'horda') especial = `horda (${jogo.hordas.length}/3${jogo.hordas.length ? ' · ' + jogo.hordas.join(', ') : ''})`;
    else if (esp.startsWith('elite:')) especial = `elite ${PRAGAS[esp.slice(6)].nome}${jogo.eliteNasceu ? ' (nasceu)' : ''}`;
    else if (esp === 'rainha') especial = `rainha${jogo.chefeNasceu ? ` (x${jogo.rainhasNaOnda || 1})` : ''}`;
    const limite = Math.min(MAX_PRAGAS, info.max);
    const vivas = jogo.inimigos.length + jogo.avisos.length;
    const porEspecie = {};
    for (const e of jogo.inimigos) porEspecie[e.id] = (porEspecie[e.id] || 0) + 1;
    el('spawn').innerHTML =
      linha('Especial', especial, esp ? 'av' : '')
      + linha('Próximo grupo em', `${fmt(Math.max(0, jogo.timerSpawn))} s`)
      + linha('Grupo · ritmo', `${info.grupo[0]}–${info.grupo[1]} · ${fmt(info.ritmo)} s`)
      + linha('Vivas + agendadas / limite', `${jogo.inimigos.length} + ${jogo.avisos.length} / ${limite}`,
        vivas >= limite ? 'mal' : vivas >= limite * 0.8 ? 'av' : '')
      + `<div class="chips">${Object.entries(porEspecie).sort((a, b) => b[1] - a[1])
        .map(([id, q]) => `<span>${PRAGAS[id].nome} ${q}</span>`).join('')}</div>`;

    el('entidades').innerHTML =
      linha('Tiros · tiros inimigos', `${jogo.tiros.length} · ${jogo.tirosInimigos.length}`)
      + linha('Sementes no chão', jogo.gotas.length)
      + linha('Partículas · números', `${jogo.particulas.length} · ${jogo.numeros.length}`)
      + linha('Estruturas · minas', `${jogo.estruturas.length} · ${jogo.minas.length}`)
      + linha('Poças · campos · raios', `${jogo.pocas.length} · ${jogo.campos.length} · ${jogo.raios.length}`);

    const fatorVel = (1 + jogo.atrib.velAtaque / 100) * (noturnoAtivo() ? 2 : 1);
    el('armas').innerHTML = jogo.armas.map((a) => {
      const cd = ARMAS[a.id].cd, rec = Math.max(0, a.recarga || 0);
      const pronta = rec <= 0, frac = pronta ? 1 : 1 - Math.min(1, rec / cd);
      return linha(`${nomeArma(a)} ${['I', 'II', 'III', 'IV'][a.nivel - 1] || a.nivel}`,
        pronta ? 'pronta' : `${fmt(rec / fatorVel)} s`, pronta ? 'ok' : '')
        + `<div class="rec"><i class="${pronta ? 'pronta' : ''}" style="width:${Math.round(frac * 100)}%"></i></div>`;
    }).join('');

    const j = jogo.jogador, at = jogo.atrib;
    let poderes = '';
    if (classe('corredor')) poderes += linha('Carga do Corredor', `${fmt(jogo.corrida)} / 5 s`, jogo.corrida > 0 ? 'av' : '');
    if (classe('espantalho')) poderes += linha('Parado (Espantalho)', `${fmt(jogo.parado)} s`, jogo.parado >= 1 ? 'ok' : '');
    if (classe('guardiao') || classe('orvalhista')) poderes += linha('Defesa recarrega em', jogo.defesa ? `${fmt(jogo.defesa)} s` : 'pronta', jogo.defesa ? '' : 'ok');
    if (classe('noturno')) poderes += linha('Noturno', noturnoAtivo() ? 'ativo' : 'inativo', noturnoAtivo() ? 'ok' : '');
    if (tem('casca')) poderes += linha('Casca Grossa', jogo.cascaPronta ? 'pronta' : 'usada', jogo.cascaPronta ? 'ok' : '');
    el('jogador').innerHTML =
      linha('Vida', `${fmt(j.vida)} / ${Math.round(at.vidaMax)}`, j.vida < at.vidaMax / 3 ? 'mal' : '')
      + linha('Posição', `${Math.round(j.x)}, ${Math.round(j.y)}`)
      + linha('Velocidade', `${Math.round(velocidadeJogador())} u/s`)
      + linha('Invulnerável', `${fmt(j.invuln)} s`, j.invuln > 0 ? 'av' : '')
      + linha('Parado', `${fmt(jogo.parado)} s`)
      + poderes
      + linha('Dano · Vel. at. · Crít.', `${at.dano} · ${at.velAtaque} · ${at.critico} %`)
      + linha('Armad. · Regen · Alcance', `${at.armadura} · ${at.regen} · ${at.alcance}`)
      + linha('Roubo · Sorte · Engenho', `${at.rouboVida} · ${at.sorte} · ${at.engenho}`);

    el('eventos').innerHTML = eventos.map(e => `<div><b>${e.quando}</b> ${e.texto}</div>`).join('') || '<div>—</div>';
  }

  function evento(texto) {
    const quando = jogo ? `O${jogo.onda} ${fmt(jogo.tempoOnda)}s` : '';
    eventos.unshift({ quando, texto });
    if (eventos.length > 12) eventos.pop();
  }

  // ---------- camadas no mundo (desenhadas na resolução cheia, por cima da arte) ----------
  function desenharMundo() {
    if (!opcoes.mundo || !jogo) return;
    const c = opcoes.camadas, d = window.devicePixelRatio || 1;
    const sx = (x) => bx(x) * K, sy = (y) => by(y) * K, sr = (r) => r / ART * K;
    const circulo = (x, y, r, cor, tracejado, fundo) => {
      ctx.beginPath(); ctx.arc(sx(x), sy(y), sr(r), 0, Math.PI * 2);
      if (fundo) { ctx.fillStyle = fundo; ctx.fill(); }
      ctx.setLineDash(tracejado ? [4 * d, 4 * d] : []);
      ctx.strokeStyle = cor; ctx.stroke();
    };
    const rotulo = (t, x, y, cor) => {
      ctx.fillStyle = '#1a1c2c'; ctx.fillText(t, x + d, y + d);
      ctx.fillStyle = cor; ctx.fillText(t, x, y);
    };
    ctx.save();
    ctx.lineWidth = Math.max(1, d);
    ctx.font = `${Math.round(15 * d)}px "VT323", monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    const j = jogo.jogador;

    if (c.aura) {
      for (const e of jogo.inimigos) {
        const a = PRAGAS[e.id].aura;
        if (a) circulo(e.x, e.y, a, e.id === 'mariposa' ? '#c9b0ff' : '#e43b44', false, 'rgba(228,59,68,.07)');
      }
      for (const a of jogo.armas) if (ARMAS[a.id].tipo === 'aura') circulo(j.x, j.y, raioAura(a), '#73eff7', true);
    }
    if (c.alcance) {
      const vistos = new Set();
      for (const a of jogo.armas) {
        const def = ARMAS[a.id];
        let r = 0;
        if (def.tipo === 'golpe') r = alcanceGolpe(a);
        else if (def.tipo !== 'aura' && def.tipo !== 'mina' && def.tipo !== 'orbita' && def.alcance) r = def.alcance + jogo.atrib.alcance;
        r = Math.round(r);
        if (!r || vistos.has(r)) continue;
        vistos.add(r);
        circulo(j.x, j.y, r, def.tipo === 'golpe' ? '#ef7d57' : '#41a6f6', true);
        rotulo(`${nomeArma(a)} ${r}`, sx(j.x), sy(j.y - r) - 2 * d, def.tipo === 'golpe' ? '#ef7d57' : '#41a6f6');
      }
    }
    if (c.hitbox) {
      circulo(j.x, j.y, 18, '#ffcd75');
      for (const e of jogo.inimigos) circulo(e.x, e.y, e.raio, e.acelerado ? '#c9b0ff' : '#f4f4f4');
      for (const t of jogo.tirosInimigos) circulo(t.x, t.y, t.raio || 6, '#e43b44');
    }
    if (c.vida) {
      for (const e of jogo.inimigos) {
        const x = sx(e.x), y = sy(e.y - e.raio) - 4 * d, w = 30 * d;
        ctx.fillStyle = '#333c57'; ctx.fillRect(x - w / 2, y, w, 3 * d);
        ctx.fillStyle = '#a7f070'; ctx.fillRect(x - w / 2, y, w * Math.max(0, e.vida / e.vidaMax), 3 * d);
        const estados = (e.gelo > 0 ? ' gelo' : '') + (e.acelerado ? ' rápido' : '');
        rotulo(`${PRAGAS[e.id].nome} ${Math.ceil(Math.max(0, e.vida))}${estados}`, x, y - d, '#f4f4f4');
      }
    }
    if (c.spawn) {
      for (const a of jogo.avisos) {
        circulo(a.x, a.y, PRAGAS[a.id].raio, '#e43b44', true);
        rotulo(`${PRAGAS[a.id].nome} ${fmt(a.t)}s`, sx(a.x), sy(a.y - PRAGAS[a.id].raio) - 2 * d, '#e43b44');
      }
    }
    ctx.restore();
  }

  return { ativo: true, passos, quadro, desenharMundo, evento };
})();
