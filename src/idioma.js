'use strict';

const textosMenu = {
  "As pragas invadiram a horta! Sobreviva a 15 ondas.": "Pests have invaded the garden! Survive 15 waves.",
  "Mover:": "Move:",
  "ou": "or",
  "setas": "arrow keys",
  "· As armas atiram sozinhas · Pausa:": "· Weapons fire automatically · Pause:",
  "· Som:": "· Sound:",
  "arraste o dedo": "drag your finger",
  "na tela · As armas atiram sozinhas": "on the screen · Weapons fire automatically",
  "Perigo, som e conquistas": "Danger, sound and achievements",
  "Perigo": "Danger",
  "Jogar": "Play",
  "Conquistas": "Achievements",
  "Som": "Sound",
  "Conquistas e recordes": "Achievements and records",
  "Recordes por classe": "Records by class",
  "Apagar progresso": "Reset progress",
  "Voltar": "Back",
  "Música": "Music",
  "Efeitos": "Effects",
  "Subiu de nível!": "Level up!",
  "Escolha uma melhoria:": "Choose an upgrade:",
  "Trocar opções ·": "Reroll upgrades ·",
  "Feira da Horta · onda": "Garden Market · Wave",
  "vencida": "cleared",
  "Trocar ·": "Reroll ·",
  "Itens": "Items",
  "Armas (": "Weapons (",
  "Atributos": "Stats",
  "Conjuntos": "Sets",
  "Onda": "Wave",
  "Ir · onda": "Go · Wave",
  "Pausado": "Paused",
  "Continuar": "Resume",
  "Seguir no modo infinito": "Continue in endless mode",
  "Jogar de novo": "Play again",
  "Trocar classe": "Change hero",
  "1/2 · Escolha seu herói": "1/2 · Choose your hero",
  "2/2 · Local de deploy": "2/2 · Deployment location",
  "Escolher local": "Choose location",
  "Volume da música": "Music volume",
  "Volume dos efeitos": "Effects volume",
  "Ligar ou desligar o som": "Toggle sound",
  "Pausar": "Pause",
  "Idioma": "Language"
};

// A troca acontece no menu, antes de criar a partida e as tabelas de conteúdo.
const chaveIdioma = 'brocolator-idioma';
function lerIdioma() {
  const parametro = new URLSearchParams(location.search).get('lang');
  if (parametro === 'en' || parametro === 'pt') return parametro;
  try { return localStorage.getItem(chaveIdioma); } catch { return 'pt'; }
}
const ingles = lerIdioma() === 'en';
function trad(pt, en) { return ingles ? en : pt; }

if (ingles) {
  document.documentElement.lang = 'en';
  for (const img of document.querySelectorAll('.ic-semente')) img.alt = 'seeds';
  const textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (textos.nextNode()) {
    const no = textos.currentNode;
    const chave = no.data.trim();
    if (Object.hasOwn(textosMenu, chave)) no.data = no.data.replace(chave, textosMenu[chave]);
  }
  for (const el of document.querySelectorAll('[aria-label]')) {
    const chave = el.getAttribute('aria-label');
    if (textosMenu[chave]) el.setAttribute('aria-label', textosMenu[chave]);
  }
}
document.getElementById('idioma').onclick = () => {
  const idioma = ingles ? 'pt' : 'en';
  const url = new URL(location.href);
  try {
    localStorage.setItem(chaveIdioma, idioma);
    url.searchParams.delete('lang');
  } catch { url.searchParams.set('lang', idioma); }
  location.replace(url.href);
};
