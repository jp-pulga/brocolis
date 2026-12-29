'use strict';

// A expedição usa o mesmo roteiro, inventário e progressão das 15 ondas.
function iniciarExpedicao() {
  Som.iniciar();
  novoJogo();
  jogo.expedicao = {
    local: jogo.cenario, // o escolhido no menu: é o que vale para as conquistas de local
    andar: 0,
    retrato: innerHeight > innerWidth,
    restantes: Arte.cenarios.filter((id) => id !== jogo.cenario),
    guardioes: Object.keys(PRAGAS).filter((id) => PRAGAS[id].elite),
    feira: false,
    combates: 0,
  };
  // Mantém a geometria da partida se a tela girar durante um combate.
  if (jogo.expedicao.retrato) MUNDO = { w: ARENA.h, h: ARENA.w };
  redimensionar();
  descerAndar();
}

// Prêmios gratuitos não devem impor penalidades nem duplicar itens únicos.
function sortearPremio() {
  return escolher(ITENS.filter(item => !item.unico && liberado('item', item.id)
    && Object.values(item.efeito || {}).every(valor => valor >= 0)));
}

function entregarPremio(item, raridade) {
  receberItem(item, raridade);
  return item.nome + ' ' + ROMANOS[raridade];
}

function premiarChefe(exp) {
  // Na última sala do Perigo 5 há duas Rainhas.
  const quantidade = jogo.rainhasNaOnda || 1;
  const premios = [];
  for (let i = 0; i < quantidade; i++) premios.push(entregarPremio(sortearPremio(), 4));
  exp.mensagem = premios.join(' · ');
}

function descerAndar() {
  const exp = jogo.expedicao;
  if (exp.andar) {
    jogo.cenario = escolher(exp.restantes);
    exp.restantes.splice(exp.restantes.indexOf(jogo.cenario), 1);
    chaoImg = null;
  }
  exp.andar++;
  exp.pos = 'entrada';
  exp.limpas = new Set(['entrada']);
  exp.tesouro = sortearPremio();
  montarSalas(exp);
  // Se o roteiro sorteou horda na saída, preserve-a na sala anterior.
  const n = exp.andar * 3;
  const saida = ondaInfo(n);
  if (saida.especial === 'horda') {
    ondaInfo(n - 1).especial = 'horda';
    saida.especial = null;
  }
  if (!saida.especial) {
    const id = escolher(exp.guardioes);
    saida.especial = 'elite:' + id;
    if (exp.guardioes.length > 1) exp.guardioes.splice(exp.guardioes.indexOf(id), 1);
    else exp.guardioes = Object.keys(PRAGAS).filter((k) => PRAGAS[k].elite && k !== id);
  }
  exp.grupos = [n - 2, n - 1, n].map((i) => grupoDaSala(i, exp.andar));
  entrarSala('entrada');
}

// As coordenadas são da grade do minimapa. Só salas adjacentes compartilham porta.
function ligarSalas(exp, origem, destino, lado) {
  const [x, y] = exp.pontos[origem];
  const [dx, dy] = DIRECOES[lado];
  exp.pontos[destino] = [x + dx, y + dy];
  exp.portas[origem][lado] = destino;
  exp.portas[destino] ??= {};
  exp.portas[destino][OPOSTA[lado]] = origem;
}

function montarSalas(exp) {
  const leste = escolher(['ninho', 'guarda']);
  const sul = leste === 'ninho' ? 'guarda' : 'ninho';
  const extra = escolher(['feira', 'tesouro']);
  exp.portas = { entrada: {} };
  exp.pontos = { entrada: [0, 0] };
  ligarSalas(exp, 'entrada', leste, 'E');
  ligarSalas(exp, 'entrada', sul, 'S');
  ligarSalas(exp, leste, 'chefe', 'S');
  ligarSalas(exp, sul, 'chefe', 'E');
  ligarSalas(exp, leste, extra, escolher(['N', 'E']));
  ligarSalas(exp, sul, extra === 'feira' ? 'tesouro' : 'feira', escolher(['S', 'W']));
  exp.visitadas = new Set();
  exp.terrenos = {};
}

const DIRECOES = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const OPOSTA = { N: 'S', S: 'N', E: 'W', W: 'E' };
function centroExpedicao() {
  return { x: MUNDO.w / 2, y: MUNDO.h / 2 };
}

function portaTrancada(id) {
  const exp = jogo.expedicao;
  return !exp.livre || (id === 'chefe' && !(exp.limpas.has('ninho') && exp.limpas.has('guarda')));
}

function entrarSala(id, lado) {
  const exp = jogo.expedicao;
  exp.pos = id;
  exp.visitadas.add(id);
  exp.alvo = null;
  exp.transicao = 0.24;
  exp.mensagem = '';
  exp.terrenos[id] ??= randInt(1, 2147483646);
  jogo.sementeTerreno = exp.terrenos[id];
  chaoImg = null;
  const [dx, dy] = lado ? DIRECOES[lado] : [0, 0];
  Object.assign(jogo.jogador, {
    x: centroExpedicao().x - dx * (centroExpedicao().x - 115),
    y: centroExpedicao().y - dy * (centroExpedicao().y - 115),
    olhar: dx || 1,
  });
  if (id === 'feira' || id === 'tesouro') exp.limpas.add(id);
  exp.livre = exp.limpas.has(id);
  if (!exp.livre) {
    exp.combates++;
    return proximaOnda();
  }
  exp.conversar = false;
  explorarSala();
}
function negociarComTico() {
  const exp = jogo.expedicao;
  if (jogo.estado !== 'jogando' || exp.pos !== 'feira' || !pertoDeTico()) return;
  exp.alvo = null;
  exp.conversar = false;

  if (exp.feira) {
    exp.feira = false;
    return abrirLoja();
  }
  jogo.estado = 'loja';
  Som.abafar(true);
  desenharLoja();
  return mostrar('tela-loja');
}
function pertoDeTico() {
  return dist2(jogo.jogador, centroExpedicao()) < 145 ** 2;
}
addEventListener('keydown', (e) => {
  if (!e.repeat && e.key.toLowerCase() === 'e' && jogo?.expedicao?.pos === 'feira' && pertoDeTico())
    negociarComTico();
});
function explorarSala() {
  const exp = jogo.expedicao;
  exp.livre = true;
  jogo.anuncio = null;
  jogo.estruturas = [];
  jogo.minas = [];
  jogo.particulas = [];
  jogo.numeros = [];
  jogo.jogador.invuln = 0;
  // A exploração não roda atualizar(): o que ficou pela metade no combate congelaria.
  jogo.tremor = 0;
  for (const a of jogo.armas) a.golpe = 0;
  // Se o combate terminou sobre o alçapão, só descer após sair e voltar.
  exp.descidaPronta = dist2(jogo.jogador, centroExpedicao()) > 55 ** 2;
  continuar();
}

function centroInterativo(exp) {
  return exp.pos === 'chefe' || (exp.pos === 'tesouro' && exp.tesouro);
}

function apontarPassagem(e) {
  const exp = jogo?.expedicao;
  if (exp?.queda || !exp?.livre || jogo.estado !== 'jogando') return false;
  const r = canvas.getBoundingClientRect();
  const p = {
    x: camX + (((e.clientX - r.left) * canvas.width) / r.width / K) * ART,
    y: camY + (((e.clientY - r.top) * canvas.height) / r.height / K) * ART,
  };
  exp.alvo = null;
  exp.conversar = false;
  if (
    exp.pos === 'feira' &&
    Math.abs(p.x - MUNDO.w / 2) < 120 &&
    p.y > MUNDO.h / 2 - 170 &&
    p.y < MUNDO.h / 2 + 64
  ) {
    if (pertoDeTico()) negociarComTico();
    else {
      exp.alvo = centroExpedicao();
      exp.conversar = true;
    }
    return true;
  }
  for (const [lado, id] of Object.entries(exp.portas[exp.pos])) {
    const [dx, dy] = DIRECOES[lado];
    const alvo = { x: centroExpedicao().x * (1 + dx), y: centroExpedicao().y * (1 + dy) };
    if (!portaTrancada(id) && dist2(p, alvo) < 100 ** 2) {
      exp.alvo = alvo;
      return true;
    }
  }
  if (centroInterativo(exp) && dist2(p, centroExpedicao()) < 80 ** 2) {
    exp.alvo = centroExpedicao();
    return true;
  }
  return false;
}

function atualizarExploracao(dt) {
  const exp = jogo.expedicao,
    j = jogo.jogador;
  if (exp.queda) {
    exp.queda.tempo += dt;
    if (exp.queda.tempo >= 1.5) exp.queda = null;
    return;
  }
  let { dx, dy } = direcaoEntrada();
  if (dx || dy) {
    exp.alvo = null;
    exp.conversar = false;
  }
  if (exp.pos === 'feira' && exp.conversar && dist2(j, centroExpedicao()) < 132 ** 2) return negociarComTico();

  if (exp.alvo) {
    const distancia = Math.hypot(exp.alvo.x - j.x, exp.alvo.y - j.y);
    if (distancia < 5) exp.alvo = null;
    else {
      dx = (exp.alvo.x - j.x) / distancia;
      dy = (exp.alvo.y - j.y) / distancia;
    }
  }
  jogo.tempoOnda += dt; // mantém a Flor Orbital girando
  const { x: cx, y: cy } = centroExpedicao();
  const vaoX = j.x < 90 || j.x > MUNDO.w - 90,
    vaoY = j.y < 90 || j.y > MUNDO.h - 90;
  j.x += dx * velocidadeJogador() * dt;
  j.y += dy * velocidadeJogador() * dt;
  // Dentro da passagem, os batentes seguram o passo lateral.
  if (vaoX) j.y = clamp(j.y, cy - 36, cy + 36);
  if (vaoY) j.x = clamp(j.x, cx - 36, cx + 36);
  if (dx) j.olhar = Math.sign(dx);
  if (dx || dy) j.passo += 12 * dt;
  const portas = exp.portas[exp.pos];
  const aberta = (lado) => portas[lado] && !portaTrancada(portas[lado]);
  const horizontal = j.x < centroExpedicao().x ? 'W' : 'E',
    vertical = j.y < centroExpedicao().y ? 'N' : 'S';
  if (Math.abs(j.y - centroExpedicao().y) > 36 || !aberta(horizontal)) j.x = clamp(j.x, 90, MUNDO.w - 90);
  if (Math.abs(j.x - centroExpedicao().x) > 36 || !aberta(vertical)) j.y = clamp(j.y, 90, MUNDO.h - 90);
  if (j.x <= 30 || j.x >= MUNDO.w - 30) return entrarSala(portas[horizontal], horizontal);
  if (j.y <= 30 || j.y >= MUNDO.h - 30) return entrarSala(portas[vertical], vertical);

  if (exp.pos === 'feira') {
    const x = j.x - cx,
      y = j.y - cy;
    if (Math.abs(x) < 109 && Math.abs(y) < 85) {
      // Quem clicou na porta do outro lado contorna a banca em vez de parar nela.
      const desvio = exp.alvo && !exp.conversar ? velocidadeJogador() * dt : 0;
      if (109 - Math.abs(x) < 85 - Math.abs(y)) {
        j.x = cx + Math.sign(x) * 109;
        if (exp.alvo?.y === cy) j.y += (Math.sign(y) || 1) * desvio;
      } else {
        j.y = cy + (Math.sign(y) || 1) * 85;
        if (exp.alvo?.x === cx) j.x += (Math.sign(x) || 1) * desvio;
      }
    }
  }
  const d = dist2(j, centroExpedicao());
  if (d > 55 ** 2) exp.descidaPronta = true;
  if (exp.pos === 'chefe' && exp.descidaPronta && d < 40 ** 2) return iniciarDescida();
  if (exp.pos === 'tesouro' && exp.tesouro && d < 45 ** 2) {
    exp.mensagem = entregarPremio(exp.tesouro, exp.andar <= 2 ? 2 : 3);
    exp.tesouro = null;
    Som.tocar('clique');
  }
}

function desenharMinimapa(exp) {
  const u = K;
  const x = canvas.width - 45 * u,
    y = toque ? 60 * (window.devicePixelRatio || 1) : 16 * u;
  function bloco(a, b, w, h, cor) {
    ctx.fillStyle = cor;
    ctx.fillRect(Math.round(x + a * u), Math.round(y + b * u), Math.ceil(w * u), Math.ceil(h * u));
  }
  // Em combate fica translúcido, para não esconder pragas e tiros no canto.
  ctx.save();
  if (!exp.livre) ctx.globalAlpha = 0.4;
  bloco(-2, -2, 44, 36, 'rgba(26,28,44,.88)');
  for (const id of exp.visitadas) {
    const [a, b] = exp.pontos[id],
      i = 11 + a * 11,
      j = 9 + b * 9;
    for (const [lado, outro] of Object.entries(exp.portas[id])) {
      if (!exp.visitadas.has(outro)) continue;
      if (lado === 'E') bloco(i + 7, j + 2, 4, 2, '#566c86');
      if (lado === 'S') bloco(i + 3, j + 6, 2, 3, '#566c86');
    }
    bloco(i, j, 8, 6, id === exp.pos ? '#a7f070' : '#94b0c2');
    if (id === exp.pos) bloco(i + 3, j + 2, 2, 2, '#1a1c2c');
  }
  ctx.restore();
}

// O balão usa a resolução cheia: na tela baixa o texto sairia borrado.
function desenharBalaoTico() {
  const msg = pertoDeTico() ? (toque ? trad('Negociar', 'Trade') : trad('E · Negociar', 'E · Trade')) : 'Tico';
  const x = bx(MUNDO.w / 2) * K,
    y = (by(MUNDO.h / 2) - 41) * K;
  ctx.font = `${4 * K}px ${FONTE}`;
  const w = ctx.measureText(msg).width / 2 + 5 * K;
  ctx.fillStyle = '#191927';
  ctx.fillRect(x - w, y - 6 * K, w * 2, 12 * K);
  ctx.fillRect(x - 2 * K, y + 6 * K, 4 * K, 2 * K);
  textoPixel(msg, x, y + K / 2, 4 * K, '#ffcd75', 'center');
}

function desenharPassagens(exp) {
  const c = bctx;
  const cx = MUNDO.w / (2 * ART),
    cy = MUNDO.h / (2 * ART);
  const coords = { W: [6, cy], E: [2 * cx - 6, cy], N: [cx, 6], S: [cx, 2 * cy - 6] };
  c.save();
  c.translate(bx(0), by(0));
  function rect(x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function parede(side) {
    const [a, b] = coords[side],
      w = a === cx ? cx : cy;
    c.save();
    c.translate(a, b);
    c.rotate({ N: 0, S: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[side]);
    c.beginPath();
    c.moveTo(-w, -6);
    c.lineTo(w, -6);
    c.lineTo(w - 22, 16);
    c.lineTo(22 - w, 16);
    c.closePath();
    c.clip();
    rect(-w, -6, w * 2, 22, '#251b24');
    for (let row = 0; row < 3; row++) {
      let v = -5 + row * 6;
      for (let i = -w - row * 8; i < w;) {
        let n = 16 + (Math.abs(i * 17 + row * 3) % 13);
        rect(i, v, n - 1, 6, ['#412632', '#59302a', '#693e29'][row]);
        rect(i + 1, v, n - 3, 1, ['#573135', '#75412e', '#955436'][row]);
        rect(i + 4, v + 3, 4, 1, '#48272a');
        rect(i + n - 6, v + 2, 2, 2, '#49262a');
        i += n;
      }
    }
    for (let j = -w + 11; j < w; j += 19) {
      let h = 2 + (Math.abs(j) % 5);
      rect(j, -6, 14, h, '#294132');
      rect(j + 2, -6, 8, h + 2, '#3b5c39');
      rect(j + 4, -5, 4, 2, '#649d42');
      if (j % 2) {
        rect(j + 6, h - 5, 2, 6, '#38242a');
        rect(j + 8, h, 2, 4, '#38242a');
        rect(j + 5, h, 1, 3, '#38242a');
      }
    }
    c.restore();
  }
  function portal(side, id) {
    let [a, b] = coords[side],
      shut = portaTrancada(id);
    c.save();
    c.translate(a, b);
    c.rotate({ N: 0, S: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[side]);
    for (let y = -6; y < 16; y++) {
      let w = 13 + Math.floor((y + 6) / 4);
      rect(-w - 4, y, w * 2 + 8, 1, '#201923');
      rect(-w, y, w * 2, 1, y < 6 ? '#120f1a' : y < 10 ? '#38242a' : y < 13 ? '#56322a' : '#693e29');
      for (let i of [-w - 3, w]) rect(i, y, 3, 1, y < 1 ? '#583026' : '#965533');
    }
    if (shut) {
      for (let j = -14; j < 14; j += 7) {
        rect(j, 0, 6, 15, '#7a452a');
        rect(j, 1, 1, 13, '#ac6941');
        rect(j + 4, 6, 1, 7, '#583026');
      }
      rect(-16, 6, 32, 5, '#291d24');
      rect(-15, 6, 30, 3, '#c28d5a');
      for (let j of [-13, 11]) rect(j, 7, 2, 2, '#493032');
    }
    for (let j of [-22, 15]) {
      rect(j, -1, 7, 18, '#241a24');
      rect(j + 1, 0, 5, 15, '#855032');
      rect(j + 1, 2, 2, 12, '#bb8052');
      rect(j + 1, 12, 5, 2, '#52332c');
      rect(j + 2, 12, 1, 1, '#94b0c2');
    }
    rect(-20, -5, 40, 7, '#241a24');
    rect(-19, -4, 38, 4, '#995b39');
    rect(-18, -4, 36, 1, '#d19a61');
    for (let j of [-17, 15]) rect(j, -3, 2, 2, '#483142');
    c.restore();
  }

  for (const lado in coords) parede(lado);
  for (const [lado, id] of Object.entries(exp.portas[exp.pos])) portal(lado, id);
  if (exp.pos === 'feira') {
    const pal = {
      k: '#191927',
      b: '#713d33',
      o: '#ae6041',
      t: '#dc915c',
      w: '#ffe3a5',
      y: '#ffcd75',
      r: '#b13e53',
      g: '#38b764',
      l: '#a7f070',
      s: '#257179',
      a: '#73eff7',
    };
    const sprite = [
      '..............kkk....',
      '........kkkkkkglk....',
      '.......kyyyyyglk.....',
      '......kywwyyyyyk.....',
      '......krrrrrrrrk.....',
      '...kkkyyyyyyyyyykkk..',
      '..kywwyyyyyyyyyyyyyk.',
      '...kkkkkkkkkkkkkkkk..',
      '....kbtotttttotobk...',
      '....kkottttttttokk...',
      '.....kokwttttwkok....',
      '.....kokkwwwwkkok....',
      '.....kottkkkkttok....',
      '.....kbotwkkwtobk....',
      '......kbttwwttbk.....',
      '.....kkgkkkkkkgkk....',
      '....kobsglgglgssok...',
      '....ktbsssyysssbtk...',
      '....kkksssyyssskkk...',
    ];
    const salto = Math.round(Math.sin(performance.now() / 390));
    Arte.sombra(c, cx, cy + 15, 67);
    sprite.forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (pal[v]) rect(cx - 21 + i * 2, cy - 30 + j * 2 + salto, 2, 2, pal[v]);
      }),
    );
    rect(cx - 31, cy + 5, 62, 15, pal.k);
    rect(cx - 29, cy + 7, 58, 11, pal.b);
    rect(cx - 30, cy + 6, 60, 3, pal.t);
    rect(cx - 9, cy + 6, 18, 14, pal.r);
    rect(cx - 9, cy + 17, 18, 2, pal.y);
    Arte.sprite(c, 'semente', cx, cy + 12, { escala: 1.5 });
    for (let i of [-22, 22]) {
      rect(cx + i - 4, cy + 10, 8, 6, pal.k);
      rect(cx + i - 3, cy + 11, 6, 4, pal.y);
    }
    Arte.sprite(c, 'arma_cogumelo', cx - 22, cy + 1);
    Arte.sprite(c, 'arma_limao', cx + 22, cy + 1);
  }
  if (exp.livre && exp.pos === 'chefe') {
    rect(cx - 18, cy - 15, 36, 30, '#1a1c2c');
    for (let i = 0; i < 5; i++) rect(cx - 16 + i * 2, cy - 13 + i * 5, 32 - i * 4, 3, '#c28d5a');
  }
  if (exp.pos === 'tesouro' && exp.tesouro) {
    Arte.sombra(c, cx, cy + 9, 15);
    Arte.sprite(c, 'item_' + exp.tesouro.id, cx, cy, { escala: 2 });
  }
  c.restore();
}

// Os encontros dos dois ramos e da saída são definidos uma única vez por andar.
// O índice de combate preserva a escala de atributos, preços e melhorias das classes.
function grupoDaSala(n, andar) {
  const info = ondaInfo(n);
  const grupo = [];
  const especial = info.especial || '';
  if (especial === 'rainha') {
    for (let i = 0; i < (perigo().rainhas || 1); i++) grupo.push('rainha');
    grupo.push('pulgao', 'pulgao', 'pulgao');
  } else if (especial.startsWith('elite:')) {
    const elite = especial.slice(6);
    grupo.push(elite);
    if (elite === 'lesmona') grupo.push('lesma', 'lesma');
  }
  if (n % 3 === 0) return grupo;
  if (info.novo) grupo.push(info.novo);
  const total = 4 + andar + randInt(0, 2) + Math.floor(jogo.perigo / 2);
  if (especial === 'horda') grupo.push('pulgao', 'pulgao', 'pulgao', 'pulgao');
  while (grupo.length < total) grupo.push(sortearPraga(info.mix));
  return grupo;
}

function povoarSala() {
  const exp = jogo.expedicao;
  const grupo = exp.grupos[(exp.combates - 1) % 3];
  jogo.rainhasNaOnda = grupo.filter((id) => id === 'rainha').length;
  // Prefere posições distantes da entrada e das demais pragas, inclusive em retrato.
  for (const id of grupo) {
    const margem = 70 + PRAGAS[id].raio;
    let melhor,
      maior = -Infinity;
    for (let i = 0; i < 40; i++) {
      const ponto = { x: rand(margem, MUNDO.w - margem), y: rand(margem, MUNDO.h - margem) };
      const espaco = Math.min(
        Math.sqrt(dist2(ponto, jogo.jogador)) - 175,
        ...jogo.inimigos.map((e) => Math.sqrt(dist2(e, ponto)) - e.raio),
      );
      if (espaco > maior) {
        maior = espaco;
        melhor = ponto;
      }
    }
    criarPraga(id, melhor.x, melhor.y);
  }
}

function iniciarDescida() {
  const imagem = document.createElement('canvas');
  imagem.width = canvas.width;
  imagem.height = canvas.height;
  imagem.getContext('2d').drawImage(canvas, 0, 0);
  descerAndar();
  jogo.expedicao.queda = { imagem, tempo: 0 };
  jogo.expedicao.transicao = 0;
}

function desenharDescida({ imagem, tempo }) {
  const f = Math.min(1, tempo / 1.5),
    w = canvas.width,
    h = canvas.height;
  const dy = Math.round(f * f * (3 - 2 * f) * h * 2);
  // Move o andar anterior para cima, revelando o próximo sob a camada de terra.
  ctx.drawImage(canvas, 0, 2 * h - dy);
  ctx.drawImage(imagem, 0, -dy, w, h);
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = i % 2 ? '#51302b' : '#38242a';
    ctx.fillRect(0, h + (i * h) / 13 - dy, w, h / 13 + 1);
  }
  if (f > 0.28 && f < 0.72)
    textoPixel(jogo.expedicao.andar * 10 + ' m', w / 2, h / 2, 10 * K, '#ffcd75', 'center');
}
