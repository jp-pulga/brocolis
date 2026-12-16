# <img src="brocolator.svg" width="28" alt=""> Brocolator

Jogo de arena por ondas: o Brocolator, um brócolis guerreiro, enfrenta as pragas da horta. As armas atiram sozinhas;
você só se move, coleta sementes (XP + dinheiro) e monta o seu personagem entre as ondas.

## Como jogar

Abra o `index.html` no navegador. Não precisa instalar nada.

- **Mover:** WASD ou setas · **Pausa:** Esc · **Som:** M (liga e desliga tudo)
- **Volume:** a música e os efeitos têm volumes separados, na tela de Pausa e no botão **Som** da tela inicial (ficam salvos no navegador)
- **No celular ou tablet:** arraste o dedo na arena; onde o dedo encosta vira o centro do manche. Funciona em pé e deitado. Os botões do canto de cima ligam o som e pausam.
- 15 ondas. A última tem a **Lagarta-Rainha**; se o tempo acabar com ela viva, ela fica furiosa.
- Depois de vencer dá para **seguir no modo infinito**, e cada vitória libera o próximo nível de **Perigo**.
- No fim de cada onda, tudo o que ficou no chão (sementes e tomatinhos) voa até o Brocolator.
- Entre as ondas: escolha uma melhoria por nível ganho e compre armas e itens na **Feira da Horta**.

## Ondas

As 15 ondas seguem um roteiro (tabela `ONDAS` em `src/jogo.js`): duração, ritmo, quais pragas e o quanto
elas são fortes. Cada praga estreia numa onda (lagarta na 2, lesma na 4, besouro na 6, vespa na 8), e há ondas especiais:

- **Horda** (ondas 5, 10 e 14): três ataques de pulgões em ordem sorteada, sem repetição. O Cerco deixa uma saída larga, a Pinça deixa duas saídas opostas e Três frentes deixa três passagens. A mesma regra vale para as hordas do modo infinito.
- **Elite** (ondas 8 e 12): Lesma Gigante (invoca pulgões) e Besouro Blindado (atira em leque). Largam muitas sementes e um tomate.
- **Final** (onda 15): a Lagarta-Rainha.

A feira mostra o que vem na próxima onda.

**Perigo** (tabela `PERIGOS`): seis níveis, de 0 a 5, escolhidos na tela inicial. Cada um multiplica a vida, o dano,
a velocidade e o ritmo das pragas; do 3 em diante as elites têm mais vida, e no 5 vêm duas Rainhas.
Vencer num nível libera o seguinte.

**Modo infinito** (`ondaInfinita`): depois da onda 15 as ondas são geradas, 18% mais duras a cada uma.
A cada cinco a Rainha volta, 60% mais forte; no meio do caminho há hordas e elites.

## Feira da Horta

Entre as ondas o Brocolator sai da arena e vai para a feira, uma tela própria: as quatro ofertas em cima,
os seus itens e armas em quadradinhos embaixo, os atributos e os conjuntos numa coluna à direita e, no canto,
o botão de ir para a próxima onda. Tocar numa arma sua abre **Juntar** e **Vender**; tocar num item mostra o que ele faz.

- **Travar:** a oferta travada não sai quando você troca os itens e volta na feira seguinte.
- **Juntar:** duas armas iguais do mesmo nível viram uma, um nível acima (até IV), e liberam um espaço.
  Com os 6 espaços cheios, comprar uma arma igual a uma que você tem junta na hora.
- **Vender:** devolve 35% do preço base da arma. Não dá para vender a última.
- **Raridade** (Comum, Incomum, Raro, Lendário): vale para os itens, para as melhorias de nível e para o nível
  das armas oferecidas (I a IV). A chance de sair coisa melhor cresce com a onda e com a Sorte (`chancesRaridade`).
  A raridade multiplica o efeito e o preço dos itens de atributo.
- Ao subir de nível dá para **trocar as opções** pagando sementes.

## Conteúdo

- **Armas (até 6):** Atirador de Ervilha, Lança de Cenoura, Pimenta Ardida (perfura), Pipoqueira (leque),
  Bafo de Alho (aura), Abóbora Explosiva (área) e três de **corpo a corpo**, que acertam todas as pragas dentro
  de um arco na frente: Enxada, Foice de Colheita (arco largo) e Porrete de Nabo (arremessa as pragas).
  O alcance do corpo a corpo cresce só com metade do atributo Alcance.
- **Pragas:** Pulgão, Lagarta, Lesma (tanque), Besouro (atira de longe), Vespa (investida) e a Lagarta-Rainha.
- **Itens de atributo:** 14 (Adubo, Regador, Raio de Sol, Espantalho, Minhoca Vampira, Caixa de Ferramentas…), em qualquer raridade.
- **Estruturas:** 7 itens que são montados na arena no começo de cada onda e trabalham sozinhos (tabela abaixo).
- **Itens únicos:** 10, cada um com uma regra própria e só um por partida.

| Item único | Raridade | Regra |
| --- | --- | --- |
| Pé de Tomate | Incomum | Tomatinhos caem 3× mais e curam o dobro |
| Trevo de 4 Folhas | Incomum | +5 Sorte; a primeira troca de cada feira é grátis |
| Fermento | Incomum | Explosões 35% maiores |
| Composteira | Incomum | No fim da onda, rende 10% das sementes guardadas (até 15) |
| Casca Grossa | Raro | Ignora o primeiro golpe de cada onda |
| Cupom da Feira | Raro | Tudo na feira custa 12% menos |
| Coroa de Espinhos | Raro | Praga que encostar leva 10 de dano (cresce com Dano %) |
| Agulha de Cacto | Raro | Todo projétil perfura +1 praga |
| Molho Ardido | Lendário | Críticos causam ×3 em vez de ×2 |
| Minhocário | Lendário | +3% Dano a cada onda vencida |

## Estruturas

Cada estrutura comprada vira uma peça na arena, montada em volta do centro no começo de cada onda; dá para ter
várias da mesma. Saem em qualquer raridade, que multiplica o dano (ou a cura, ou o ritmo) e o preço. O dano cresce
com o atributo **Engenho %** (Caixa de Ferramentas, Almanaque da Horta, melhoria de nível, classe Inventor) e não com
Dano %; estrutura não dá crítico nem rouba vida. Agulha de Cacto e Fermento valem para os tiros e explosões delas.

| Estrutura | O que faz (Comum) |
| --- | --- |
| Sentinela Girassol | Atira sementes na praga mais próxima: 4 de dano |
| Sentinela Ardida | Cospe pimenta que atravessa 3 pragas: 5 de dano |
| Morteiro de Abóbora | Lança abóboras que explodem: 10 de dano em área |
| Batata Enterrada | Enterra uma mina perto do Brocolator a cada 7 s (até 5): 14 de dano em área |
| Abelha de Guarda | Voa atrás das pragas e ferroa: 4 de dano |
| Pé de Hortelã | Cura 1 de vida a cada 3 s de quem fica por perto |
| Canteiro de Tomate | Brota um tomatinho a cada 16 s |

## Progresso

O progresso fica no navegador (`localStorage`, chave `brocolator-progresso`): conquistas, recordes por
combinação de classes, Perigo liberado e a última escolha de classes. A tela **Conquistas** mostra tudo e
tem o botão para apagar. Cada conquista (tabela `CONQUISTAS`) libera uma coisa:

| Conquista | Como | Libera |
| --- | --- | --- |
| Calo na mão | Chegue à onda 10 | Classe Capinador |
| Horta salva | Derrote a Lagarta-Rainha | Classe Feirante |
| Caça grande | Derrote uma elite | Arma Porrete de Nabo |
| Dedetizador | Elimine 500 pragas, somando as partidas | Arma Foice de Colheita |
| Pé-de-meia | Tenha 150 sementes guardadas | Item Composteira |
| Arsenal completo | Tenha 6 armas ao mesmo tempo | Item Agulha de Cacto |
| Tudo combinando | Tenha 4 armas da mesma classe | Item Fermento |
| Gosto pelo risco | Vença no Perigo 1 ou maior | Item Molho Ardido |
| Casca dura | Vença no Perigo 3 ou maior | Item Coroa de Espinhos |
| Sem hora para parar | Chegue à onda 20 no modo infinito | Item Minhocário |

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
| Inventor | +30% Engenho, −15% Dano; começa com uma Sentinela Girassol | Atirador de Ervilha |
| Capinador (conquista) | +3% Roubo de vida, +1 Armadura, −30 Alcance | Enxada |
| Feirante (conquista) | +20 Sorte, +2 Vida máx., −8% Dano, feira 10% mais barata | Atirador de Ervilha |

Cada classe tem a sua arte: uma peça que o Brocolator veste (chapéu de palha, foice, girassol, escudo,
cesto, lenço, óculos, chave de boca, galochas, avental). Cada peça fica num lugar do corpo, então dá para combinar todas; elas aparecem nas
cartas, no Brocolator da tela inicial e dentro do jogo. Os desenhos estão em `ACESSORIOS`, em `src/arte.js`.

**Classes das armas** (tabela `CLASSES_ARMA`): cada arma tem uma ou duas classes e conta para todas.
Com 2 ou mais armas da mesma classe o conjunto dá bônus, que cresce até 6 armas. Subir o nível de uma arma
não conta como arma a mais. A feira mostra as classes de cada arma e os conjuntos ativos.

| Classe | Armas | Bônus com 2 / 3 / 4 / 5 / 6 |
| --- | --- | --- |
| Grão | Atirador de Ervilha, Pipoqueira, Foice de Colheita | +6 / 12 / 18 / 24 / 30% Vel. ataque |
| Raiz | Lança de Cenoura, Bafo de Alho, Enxada | +1 / 2 / 3 / 4 / 5 Armadura |
| Tempero | Pimenta Ardida, Bafo de Alho | +5 / 10 / 15 / 20 / 25% Dano |
| Perfurante | Lança de Cenoura, Pimenta Ardida | +20 / 40 / 60 / 80 / 100 Alcance |
| Estouro | Pipoqueira, Abóbora Explosiva, Porrete de Nabo | +4 / 8 / 12 / 16 / 20% Crítico |
| Lâmina | Enxada, Foice de Colheita, Porrete de Nabo | +1 / 2 / 3 / 4 / 5% Roubo de vida |

## Código

Canvas 2D, sem dependências nem build:

- `src/jogo.js` — regras, ondas, loja e desenho. O mundo é desenhado numa tela pequena (1 pixel = 1 pixel de sprite) e ampliado por um fator inteiro, para os pixels ficarem nítidos.
- `src/arte.js` — sprites em pixel art (grades de letras + paleta Sweetie 16) e o chão da horta.
- `src/som.js` — efeitos e música sintetizados com Web Audio (tecla **M** liga/desliga). São cinco faixas (tabela `FAIXAS`) sorteadas sem repetir, uma por onda, mais a da Rainha; na feira a música segue abafada.

As fontes pixeladas (Press Start 2P e VT323) vêm do Google Fonts; sem internet, cai numa fonte monoespaçada. Para ajustar o balanceamento, veja as tabelas
`ARMAS`, `ITENS` (com as estruturas), `PRAGAS`, `CLASSES`, `CLASSES_ARMA`, `PERIGOS`, `CONQUISTAS`, os multiplicadores de raridade (`MULT_*`)
e as funções `escalaVida`, `escalaDano`, `chancesRaridade` e `atualizarSpawn`.
