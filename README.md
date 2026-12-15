# 🥦 Brocolator

Jogo de arena por ondas: o Brocolator, um brócolis guerreiro, enfrenta as pragas da horta. As armas atiram sozinhas;
você só se move, coleta sementes (XP + dinheiro) e monta o seu personagem entre as ondas.

## Como jogar

Abra o `index.html` no navegador. Não precisa instalar nada.

- **Mover:** WASD ou setas · **Pausa:** Esc · **Som:** M
- **No celular ou tablet:** arraste o dedo na arena; onde o dedo encosta vira o centro do manche. Funciona em pé e deitado. Os botões do canto de cima ligam o som e pausam.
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

## Classes

**Classes do Brocolator** (tabela `CLASSES`): na tela inicial dá para combinar quantas quiser, ou nenhuma.
Os bônus e as penalidades somam, a arma inicial é a da primeira classe escolhida e cada classe além da
primeira deixa a feira 10% mais cara (`PRECO_POR_CLASSE_EXTRA`).

| Classe | Efeito | Arma inicial |
| --- | --- | --- |
| Jardineiro | +4 Vida máx., +2 Regeneração, −10% Dano | Atirador de Ervilha |
| Ceifador | +20% Dano, +5% Crítico, −4 Vida máx. | Lança de Cenoura |
| Semeador | +20% Vel. ataque, −40 Alcance | Pipoqueira |
| Guardião | +3 Armadura, +3 Vida máx., −10% Velocidade | Bafo de Alho |
| Catador | +60 Coleta, +15 Sorte, −10% Vel. ataque | Atirador de Ervilha |
| Pimenteiro | +4% Roubo de vida, +10% Dano, −3 Vida máx. | Pimenta Ardida |
| Artilheiro | +60 Alcance, +8% Crítico, −12% Vel. ataque | Abóbora Explosiva |

Cada classe tem a sua arte: uma peça que o Brocolator veste (chapéu de palha, foice, girassol, escudo,
cesto, lenço, óculos). Cada peça fica num lugar do corpo, então dá para combinar todas; elas aparecem nas
cartas, no Brocolator da tela inicial e dentro do jogo. Os desenhos estão em `ACESSORIOS`, em `src/arte.js`.

**Classes das armas** (tabela `CLASSES_ARMA`): cada arma tem uma ou duas classes e conta para todas.
Com 2 ou mais armas da mesma classe o conjunto dá bônus, que cresce até 6 armas. Subir o nível de uma arma
não conta como arma a mais. A feira mostra as classes de cada arma e os conjuntos ativos.

| Classe | Armas | Bônus com 2 / 3 / 4 / 5 / 6 |
| --- | --- | --- |
| Grão | Atirador de Ervilha, Pipoqueira | +6 / 12 / 18 / 24 / 30% Vel. ataque |
| Raiz | Lança de Cenoura, Bafo de Alho | +1 / 2 / 3 / 4 / 5 Armadura |
| Tempero | Pimenta Ardida, Bafo de Alho | +5 / 10 / 15 / 20 / 25% Dano |
| Perfurante | Lança de Cenoura, Pimenta Ardida | +20 / 40 / 60 / 80 / 100 Alcance |
| Estouro | Pipoqueira, Abóbora Explosiva | +4 / 8 / 12 / 16 / 20% Crítico |

## Código

Canvas 2D, sem dependências nem build:

- `src/jogo.js` — regras, ondas, loja e desenho. O mundo é desenhado numa tela pequena (1 pixel = 1 pixel de sprite) e ampliado por um fator inteiro, para os pixels ficarem nítidos.
- `src/arte.js` — sprites em pixel art (grades de letras + paleta Sweetie 16) e o chão da horta.
- `src/som.js` — efeitos e música sintetizados com Web Audio (tecla **M** liga/desliga).

As fontes pixeladas (Press Start 2P e VT323) vêm do Google Fonts; sem internet, cai numa fonte monoespaçada. Para ajustar o balanceamento, veja as tabelas
`ARMAS`, `ITENS`, `PRAGAS`, `CLASSES`, `CLASSES_ARMA` e as funções `escalaVida`, `escalaDano` e `atualizarSpawn`.
