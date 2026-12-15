# 🥦 Brocolator

Jogo de arena por ondas: o Brocolator, um brócolis guerreiro, enfrenta as pragas da horta. As armas atiram sozinhas;
você só se move, coleta sementes (XP + dinheiro) e monta o seu personagem entre as ondas.

## Como jogar

Abra o `index.html` no navegador. Não precisa instalar nada.

- **Mover:** WASD ou setas · **Pausa:** Esc · **Som:** M
- 15 ondas. A última tem a **Lagarta-Rainha**; se o tempo acabar com ela viva, ela fica furiosa.
- No fim de cada onda, tudo o que ficou no chão (sementes e tomatinhos) voa até o Brocolator.
- Entre as ondas: escolha uma melhoria por nível ganho e compre armas e itens na **Feira da Horta**.

## Ondas

As 15 ondas seguem um roteiro (tabela `ONDAS` em `src/jogo.js`): duração, ritmo, quais pragas e o quanto
elas são fortes. Cada praga estreia numa onda (lagarta na 2, lesma na 4, besouro na 6, vespa na 8), e há ondas especiais:

- **Horda** (ondas 5, 10 e 14): três cercos de pulgões em volta do Brocolator, com uma brecha para fugir.
- **Elite** (ondas 8 e 12): Lesma Gigante (invoca pulgões) e Besouro Blindado (atira em leque). Largam muitas sementes e um tomate.
- **Final** (onda 15): a Lagarta-Rainha.

A loja mostra o que vem na próxima onda.

## Conteúdo

- **Armas (até 6):** Atirador de Ervilha, Lança de Cenoura, Pimenta Ardida (perfura), Pipoqueira (leque),
  Bafo de Alho (aura), Abóbora Explosiva (área). Comprar a mesma arma com os espaços cheios sobe o nível dela (até IV).
- **Pragas:** Pulgão, Lagarta, Lesma (tanque), Besouro (atira de longe), Vespa (investida) e a Lagarta-Rainha.
- **Itens:** 12 itens passivos (Adubo, Regador, Raio de Sol, Espantalho, Minhoca Vampira…).

## Código

Canvas 2D, sem dependências nem build:

- `src/jogo.js` — regras, ondas, loja e desenho. O mundo é desenhado numa tela pequena (1 pixel = 1 pixel de sprite) e ampliado por um fator inteiro, para os pixels ficarem nítidos.
- `src/arte.js` — sprites em pixel art (grades de letras + paleta Sweetie 16) e o chão da horta.
- `src/som.js` — efeitos e música sintetizados com Web Audio (tecla **M** liga/desliga).

As fontes pixeladas (Press Start 2P e VT323) vêm do Google Fonts; sem internet, cai numa fonte monoespaçada. Para ajustar o balanceamento, veja as tabelas
`ARMAS`, `ITENS`, `PRAGAS` e as funções `escalaVida`, `escalaDano` e `atualizarSpawn`.
