# <img src="brocolator.svg" width="28" alt=""> Brocolator

[English](README.md) · [简体中文](README.zh.md) · [हिन्दी](README.hi.md) · [Español](README.es.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md)

Jogo de arena por ondas: o Brocolator, um brócolis guerreiro, enfrenta as pragas da horta. As armas atiram sozinhas; você só se move, coleta sementes (XP + dinheiro) e monta o seu personagem entre as ondas.

## Como jogar

Abra o `index.html` no navegador. Não precisa instalar nada.

O idioma padrão é inglês. Escolha um dos dez idiomas no menu inicial. A preferência fica salva em `brocolator-idioma`. Selecione o herói e depois o local de deploy. **Aleatório** evita repetir o último cenário. Também dá para escolher Horta, Clareira, Geada, Outono ou Bosque Lunar. A escolha vale para a partida e suas repetições. Ao reabrir a seleção de local, o padrão volta a ser Aleatório.

- **Mover:** WASD ou setas · **Pausa:** Esc · **Som:** M (liga e desliga tudo)
- **Volume:** a música e os efeitos têm volumes separados, na tela de Pausa e no botão **Som** da tela inicial (ficam salvos no navegador)
- **No celular ou tablet:** arraste o dedo na arena; onde o dedo encosta vira o centro do manche. Funciona em pé e deitado. Os botões do canto de cima ligam o som e pausam.
- 15 ondas. A última tem a **Lagarta-Rainha**; se o tempo acabar com ela viva, ela fica furiosa.
- Depois de vencer dá para **seguir no modo infinito**, e cada vitória libera o próximo nível de **Perigo**.
- No fim de cada onda, tudo o que ficou no chão (sementes e tomatinhos) voa até o Brocolator.
- Entre as ondas: escolha uma melhoria por nível ganho e compre armas e itens na **Feira da Horta**.

## Expedição

Depois de escolher o herói, o Perigo e o local, clique em **Expedição**. **Jogar** continua iniciando a campanha de ondas. Os dois modos compartilham classes, conquistas, recordes e desbloqueios de Perigo.

- Desça cinco andares de 10 m. O local escolhido é o primeiro e o que vale para as conquistas de local. Os outros quatro são sorteados sem repetição.
- Caminhe até uma passagem aberta com WASD, setas ou o manche. Também dá para clicar ou tocar na passagem. O minimapa mostra apenas as salas visitadas e destaca em verde a sala atual.
- A velocidade base é 288 na Expedição e 230 na campanha de ondas. Os modificadores da classe e dos itens continuam valendo.
- Cada sala de combate começa com um grupo definido de pragas, sem cronômetro ou reforços. A quantidade varia com a profundidade e o Perigo. Elimine todas as pragas para abrir as portas. Limpe os dois ramos a partir da Entrada para liberar o chefe.
- Na Feira, aproxime-se de **Tico** e pressione **E** ou clique/toque nele para caminhar até a banca e negociar. Use **Voltar à sala** para continuar explorando. Você também pode atravessar a sala sem negociar.
- As sementes e a Colheita rendem dinheiro, sem XP ou subida de nível. Os efeitos de coleta das classes continuam ativos. O dano da rajada do Corredor cresce com a profundidade.
- Cada andar sorteia onde ficam a Feira e a sala de Tesouro. Pegue o item gratuito no centro da sala de Tesouro. Ele é incomum nos dois primeiros andares e raro nos outros três. Revisitar a sala não repõe o item.
- A Feira renova as ofertas após cada combate, respeitando os bloqueios. Armas ainda podem ser combinadas e os bônus de conjunto continuam valendo.
- Ao limpar a sala do chefe, você recebe automaticamente um item lendário por chefe derrotado, sem penalidades.
- Derrote o chefe e entre no alçapão central para descer. Armas, itens e sementes seguem para o próximo andar. Aos 50 m, elimine a Rainha (duas no Perigo 5) e as pragas que a acompanham para vencer. O modo infinito é exclusivo da campanha de ondas.

## Ondas

A campanha tem 15 ondas. Cada espécie ganha vida e dano por onda conforme a tabela `PRAGAS` em `src/jogo.js`. A Feira mostra a próxima onda. O jogo sorteia os encontros no início da partida e mantém o resultado ao trocar ofertas.

| Perigo | Vida e dano adicionais | Novidades acumuladas a partir deste nível |
| --- | --- | --- |
| 0 | 0% | Pulgão, Lagarta, Lesma, Besouro, Vespa e uma Rainha na onda 15 |
| 1 | 0% | Joaninha Enfermeira na 7 e Casulo na 12 |
| 2 | 0% | Elite ou horda na onda 9 |
| 3 | 12% | Mariposa na 10 |
| 4 | 26% | Joaninha na 3, Casulo na 5 e Mariposa na 7. Encontros nas ondas 7, 10 e 13 |
| 5 | 40% | Duas Rainhas na onda 15 |

A Joaninha cura uma praga comum ferida por vez. O Casulo solta dois pulgões ao morrer, respeitando o limite global. A Mariposa acelera pragas comuns próximas em 30%. Auras sobrepostas não acumulam velocidade.

- **Horda** — três ataques de pulgões em ordem sorteada, sem repetição. O Cerco deixa uma saída larga, a Pinça deixa duas saídas opostas e Três frentes deixa três passagens.
- **Elite** — a segunda fase começa com 60% de vida ou após 25 segundos de combate, o que vier primeiro. A Lesma Gigante troca invocações de lesmas por poças de gosma, o Besouro Blindado dispara duas rajadas e o Grilo Saltador encadeia dois saltos. Sobreviver basta para avançar. Abater a elite garante um item lendário sem penalidades ao fim da onda.
- **Colheita** — melhorias de nível e o Saco de Adubo aumentam esse atributo. Cada ponto rende uma semente e um XP no fim da onda. Após o pagamento, a Colheita aumenta 5%, arredondando o ganho para cima, durante a campanha.
- **Modo infinito** — a vida das pragas comuns aumenta 18% por onda. A Rainha volta a cada cinco ondas com mais 1.560 de vida base por retorno. Hordas e elites continuam restritas ao Perigo 2 ou superior. A Colheita continua pagando sem crescimento automático.

## Feira da Horta

Entre as ondas o Brocolator sai da arena e vai para a feira, uma tela própria: as quatro ofertas (três para o Mascate) em cima, os seus itens e armas em quadradinhos embaixo, os atributos e os conjuntos numa coluna à direita e, no canto, o botão de ir para a próxima onda. Tocar numa arma sua abre **Juntar** e **Vender**; tocar num item mostra o que ele faz.

- **Travar:** a oferta travada não sai quando você troca os itens e volta na feira seguinte.
- **Juntar:** duas armas iguais do mesmo nível viram uma, um nível acima (até IV), e liberam um espaço. Com os espaços cheios, comprar uma arma igual a uma que você tem junta na hora.
- **Vender:** devolve 35% do preço base da arma. O Mascate recupera o que pagou pelas armas compradas. Não dá para vender a última.
- **Raridade** (Comum, Incomum, Raro, Lendário): vale para os itens, para as melhorias de nível e para o nível das armas oferecidas (I a IV). A chance de sair coisa melhor cresce com a onda e com a Sorte (`chancesRaridade`). A raridade multiplica o efeito e o preço dos itens de atributo.
- Ao subir de nível dá para **trocar as opções** pagando sementes.

## Conteúdo

- **Armas (até 6):** Atirador de Ervilha, Lança de Cenoura, Pimenta Ardida (perfura), Pipoqueira (leque), Bafo de Alho (aura), Abóbora Explosiva (área) e três de **corpo a corpo**, que acertam todas as pragas dentro de um arco na frente: Enxada, Foice de Colheita (arco largo) e Porrete de Nabo (arremessa as pragas). O alcance do corpo a corpo cresce só com metade do atributo Alcance.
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

Cada estrutura comprada vira uma peça na arena, montada em volta do centro no começo de cada onda; dá para ter várias da mesma. Saem em qualquer raridade, que multiplica o dano (ou a cura, ou o ritmo) e o preço. O dano cresce com o atributo **Engenho %** (Caixa de Ferramentas, Almanaque da Horta, melhoria de nível, classe Inventor) e não com Dano %; estrutura não dá crítico nem rouba vida. Agulha de Cacto e Fermento valem para os tiros e explosões delas.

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

O progresso fica no navegador (`localStorage`, chave `brocolator-progresso`): conquistas, recordes por classe, Perigo liberado e a última classe escolhida. A tela **Conquistas** mostra tudo e tem o botão para apagar. As recompensas ficam na tabela `CONQUISTAS`.

| Conquista | Como | Libera |
| --- | --- | --- |
| Calo na mão | Chegue à onda 10 | Classe Capinador |
| Horta salva | Derrote a Lagarta-Rainha | Classe Feirante |
| Caça grande | Derrote uma elite | Arma Porrete de Nabo e classe Artilheiro |
| Dedetizador | Elimine 500 pragas, somando as partidas | Arma Foice de Colheita e classe Composteiro |
| Pé-de-meia | Tenha 150 sementes guardadas | Item Composteira e classe Estoqueiro |
| Arsenal completo | Tenha 6 armas ao mesmo tempo | Item Agulha de Cacto e classe Pimenteiro |
| Tudo combinando | Tenha 4 armas da mesma classe | Item Fermento e classe Ramalhudo |
| Gosto pelo risco | Vença no Perigo 1 ou maior | Item Molho Ardido e classe Cacto |
| Casca dura | Vença no Perigo 3 ou maior | Item Coroa de Espinhos |
| Sem hora para parar | Chegue à onda 20 no modo infinito | Item Minhocário |
| Enxerto | Combine duas armas | Classe Enxertador |
| Fôlego | Chegue à onda 5 | Classe Corredor |
| Pólen | Chegue à onda 8 com o Inventor | Classe Polinizador |
| Safra única | Vença com o Semeador | Classe Monocultor |
| Vigia | Vença com o Guardião | Classe Espantalho |
| Enxame | Vença com o Inventor | Classe Apicultor |
| Bons negócios | Vença com o Feirante | Classe Mascate |
| Frente fria | Vença na Geada | Classe Orvalhista |
| Tempestade | Vença na Clareira | Classe Para-raios |
| Lua cheia | Vença no Bosque Lunar | Classe Noturno |

## Classes

Escolha uma das 24 classes antes de jogar. A classe fica fixa até o fim da partida, inclusive no modo infinito. Os filtros separam Ataque, Sobrevivência, Economia e Engenho. Perfis novos começam com Jardineiro, Ceifador, Semeador, Guardião, Catador e Inventor. Selecione um cadeado para ver o desafio. Classes já selecionadas ou registradas nos recordes da versão anterior continuam disponíveis. Se o progresso antigo tiver várias classes, vale a primeira válida e liberada. Os recordes antigos continuam visíveis. Sem escolha salva, o jogo começa com o Jardineiro.

| Classe | Habilidade | Limitação | Arma inicial |
| --- | --- | --- | --- |
| Jardineiro | Cura 2 de vida a cada 20 sementes coletadas | −10% de dano | Atirador de Ervilha |
| Ceifador | Cada 5º golpe é crítico | −4 de vida máxima | Foice de Colheita |
| Semeador | Cada 4º disparo sai em dobro | −40 de alcance | Pipoqueira |
| Guardião | Bloqueia um golpe a cada 12 s | −15% de velocidade | Bafo de Alho |
| Catador | Coleta de longe e ganha 1 de vida máxima a cada 40 sementes coletadas | −15% de velocidade de ataque | Ímã de Sementes |
| Pimenteiro | Críticos incendeiam pragas próximas | −3 de vida máxima | Pimenta Ardida |
| Artilheiro | Explosões têm raio 35% maior | −20% de velocidade de ataque | Abóbora Explosiva |
| Inventor | Começa com um Girassol e ganha 5 de engenho por estrutura | −25% de dano das armas | Bobina de Cobre |
| Capinador | Cura 1 ao atingir 3 pragas no mesmo golpe | Só usa armas corpo a corpo | Enxada |
| Feirante | Primeira compra de cada feira pela metade do preço | −15% de dano | Atirador de Ervilha |
| Enxertador | Combinar armas dá +3% de dano permanente | Só 4 espaços de arma | Lança de Cenoura |
| Monocultor | A arma inicial sobe de nível nas ondas 4, 8 e 12. +120% de velocidade de ataque | Só pode usar essa arma | Porrete de Nabo |
| Ramalhudo | Até 9 armas. Começa com duas | −4% de dano por arma equipada | Atirador de Ervilha |
| Polinizador | Acertar uma praga marca outra próxima para receber metade do dano | −20% de dano direto | Bumerangue de Banana |
| Espantalho | Parado por 1 s, ganha 6 de armadura e dobra o raio das auras | −25% de dano em movimento | Bafo de Alho |
| Corredor | A cada 5 s correndo, solta uma rajada circular | Perde a carga ao parar | Lança de Cenoura |
| Apicultor | Cada estrutura gera uma abelha que persegue pragas | Só 3 espaços de arma | Colmeia |
| Composteiro | Cada 10 pragas envenenadas rendem 3 sementes extras | Itens custam 15% a mais | Cogumelo Venenoso |
| Estoqueiro | Cada 20 sementes guardadas dão +5% de dano, até +50% | −20% de dano base | Pipoqueira |
| Orvalhista | Congela as pragas ao redor ao perder vida, a cada 5 s | −20% de velocidade de ataque | Hortelã Glacial |
| Cacto | Devolve 3 vezes a armadura em dano de área ao ser atingido. Começa com 4 de armadura | Sem regeneração passiva | Espinhos de Cacto |
| Mascate | Primeira troca de ofertas grátis. Revenda pelo preço cheio da compra | Só 3 ofertas por vez | Bumerangue de Banana |
| Para-raios | Raios saltam para mais uma praga por estrutura, até 4 extras | −35% de dano não elétrico | Bobina de Cobre |
| Noturno | Abaixo de meia vida, dobra a velocidade de ataque e ganha 8% de roubo de vida | Curas só alcançam 60% da vida máxima | Foice de Colheita |

O Ímã de Sementes é uma variante do Atirador de Ervilha e pode ser combinado com ele. O bônus de coleta pertence ao Catador e continua ativo se vender o ímã. A Foice e o Porrete podem ser armas iniciais antes de suas conquistas liberarem a compra na feira.

## Armas e conjuntos

Há 36 armas e sete conjuntos. A maioria das classes tem seis espaços. Quando há uma arma equipada elegível para fusão, cada sorteio de arma tem 30% de chance de priorizar uma cópia do mesmo nível. Cada arma conta para todos os conjuntos indicados na feira. Os bônus começam em duas armas e param de crescer em seis. Aumentar o nível de uma arma melhora seu dano sem aumentar a quantidade de peças do conjunto.

| Conjunto | Armas | Bônus com 2 / 3 / 4 / 5 / 6 |
| --- | --- | --- |
| Engenharia | Colmeia, Bobina de Cobre, Minhoca Mecânica, Planta Carnívora, Batata Explosiva | +10 / 20 / 30 / 40 / 50 Engenho % |
| Grão | Estilingue de Azeitona, Metralhadora de Lentilha, Canhão de Melancia, Girassol Solar, Trevo Dourado, Flor Orbital, Foice de Colheita, Atirador de Ervilha, Pipoqueira | +6 / 12 / 18 / 24 / 30 Vel. ataque % |
| Raiz | Machado de Madeira, Martelo de Coco, Luvas de Espinho, Cebola Tóxica, Espinhos de Cacto, Enxada, Lança de Cenoura, Bafo de Alho | +1 / 2 / 3 / 4 / 5 Armadura |
| Tempero | Cogumelo Venenoso, Hortelã Glacial, Pimenta Fantasma, Limão Elétrico, Cebola Tóxica, Alho Vampiro, Pimenta Ardida, Bafo de Alho | +5 / 10 / 15 / 20 / 25 Dano % |
| Perfurante | Garfo de Jardim, Bumerangue de Banana, Arco de Aspargo, Minhoca Mecânica, Lança de Cenoura, Pimenta Ardida | +20 / 40 / 60 / 80 / 100 Alcance |
| Estouro | Martelo de Coco, Canhão de Melancia, Lançador de Tomate, Batata Explosiva, Porrete de Nabo, Pipoqueira, Abóbora Explosiva | +4 / 8 / 12 / 16 / 20 Crítico % |
| Lâmina | Machado de Madeira, Garfo de Jardim, Chicote de Cipó, Tesoura de Poda, Planta Carnívora, Flor Orbital, Enxada, Foice de Colheita, Porrete de Nabo | +1 / 2 / 3 / 4 / 5 Roubo de vida % |

## Debug

Abra com `?debug` na URL (ex.: `index.html?debug`). Sem o parâmetro, nada disso existe.

- **F3** mostra ou esconde o painel de status: FPS e tempo de quadro, partida, spawn (horda/elite, próximo grupo, pragas vivas e limite), entidades, recarga das armas, jogador e poderes da classe, e os últimos eventos.
- **F4** liga as camadas no mundo: hitboxes, alcance das armas, auras, vida e nome das pragas e spawns agendados (cada uma tem uma caixa no painel).
- **P** congela a lógica, **N** avança um quadro e **V** alterna a velocidade entre 1x, 2x e 0,5x.

As escolhas ficam salvas no navegador (chave `brocolator-debug`). O código fica em `src/debug.js`.

## Código

Canvas 2D, sem dependências nem build:

- `src/idioma.js` — preferência de idioma, textos fixos do HTML e função `trad` usada pelo jogo.
- `src/jogo.js` — regras, ondas, loja e desenho. O mundo é desenhado numa tela pequena (1 pixel = 1 pixel de sprite) e ampliado por um fator inteiro, para os pixels ficarem nítidos.
- `src/expedicao.js` — modo Expedição: salas, portas, minimapa, Tico e descida entre andares. Aqui a ampliação é fracionária, para a sala inteira caber na tela.
- `src/arte.js` — sprites em pixel art (grades de letras + paleta Sweetie 16) e o chão da horta.
- `src/som.js` — efeitos e música sintetizados com Web Audio (tecla **M** liga/desliga). São cinco faixas (tabela `FAIXAS`) sorteadas sem repetir, uma por onda, mais a da Rainha; na feira a música segue abafada.

As fontes pixeladas (Press Start 2P e VT323) vêm do Google Fonts; sem internet, cai numa fonte monoespaçada. Para ajustar o balanceamento, veja as tabelas `ARMAS`, `ITENS` (com as estruturas), `PRAGAS`, `CLASSES`, `CLASSES_ARMA`, `PERIGOS`, `CONQUISTAS`, os multiplicadores de raridade (`MULT_*`) e as funções `escalaVida`, `escalaDano`, `chancesRaridade` e `atualizarSpawn`.
