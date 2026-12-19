# <img src="brocolator.svg" width="28" alt=""> Brocolator

[English](README.md) · [简体中文](README.zh.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md)

En este juego de arena, Brocolator, un brócoli guerrero, defiende el huerto de oleadas de plagas. Las armas disparan solas. Muévete, recoge semillas (experiencia y dinero) y mejora a tu héroe entre oleadas.

## Cómo jugar

Abre el `index.html` en el navegador. No tiene que instalar nada.

El idioma estándar es el inglés. Elija uno de los diez idiomas del menú inicial. La preferencia se guarda en `brocolator-idioma`. Seleccione el héroe y luego el lugar de despliegue. **Aleatorio** evita repetir el último escenario. También puedes elegir Horta, Clareira, Hielo, Otoño o Bosque Lunar. La elección es válida para la partida y sus repeticiones. Al reabrir la selección de lugar, el patrón vuelve a ser aleatorio.

- **Mover:** WASD o flechas · **Pausa:** Esc · **Sonido:** M (entrar y desconectar todo)
- **El volumen:** La música y los efectos tienen volúmenes separados en la pantalla de Pausa y el botón **Sonido** de la pantalla de inicio (se guardan en el navegador)
- **En el móvil o tablet:** arrastra el dedo en la arena; donde el dedo se incline se convierte en el centro de la mancha. Funciona de pie y de cama. Los botones en la esquina superior conectan el sonido y se detienen.
- 15 ondas. La última tiene la **Reina Oruga**Si el tiempo le deja vivo, se enfurece.
- Después de ganar, se puede dejar **seguir en el modo infinito**, y cada victoria libera el siguiente nivel de **Peligro**.
- Al final de cada ola, todo lo que queda en el suelo (semillas y tomates) vuela hasta el Brocolator.
- Entre las olas: elige una mejora por nivel ganado y compra armas y artículos en el **Feria de la Horta**.

## Las ondas

La campaña tiene 15 ondas. Cada especie gana vida y daño por onda según la tabla `PRAGAS` en `src/jogo.js`. La Feria muestra la próxima ola. El juego sortea los encuentros al principio de la partida y mantiene el resultado al intercambiar ofertas.

| Peligro | Vida y daño adicional | Las novedades acumuladas a partir de este nivel |
| --- | --- | --- |
| 0 | 0% | Pulga, Lagarta, Lesma, Besouro, Vespa y una Reina en la ola 15 |
| 1 | 0% | Enfermería en la 7 y Casulo en la 12 |
| 2 | 0% | Elite o horda en la onda 9 |
| 3 | 12% | Mariposa en el 10 |
| 4 | 26% | Joaninha en el 3, Casulo en el 5 y Mariposa en el 7. Encuentros en las ondas 7, 10 y 13 |
| 5 | 40% | Dos reinas en la onda 15 |

La Joana cura una plaga común herida a la vez. Casulo libera dos pulgones al morir, respetando el límite global. La Mariposa acelera las plagas comunes próximas en un 30%. Las auras superpuestas no acumulan velocidad.

- **Horda** tres ataques de pulgas en orden sorteado, sin repetición. El Cerco deja una salida ancha, el Pinza deja dos salidas opuestas y Tres Frentes deja tres pases.
- **Elite** La segunda fase comienza con un 60% de vida o después de 25 segundos de combate, lo que venga primero. La Lesma Gigante intercambia invocaciones de lasmas por pozos de gusma, el Besor Blindado dispara dos golpes y el Grillo Saltigo encaña dos saltos. Sobrevivir es suficiente para avanzar. Abater a la élite garantiza un objeto legendario sin penalidades al final de la ola.
- **La cosecha** Mejoras de nivel y el Saco de Adubo aumentan este atributo. Cada punto da una semilla y un XP al final de la ola. Después del pago, la cosecha aumenta un 5%, redondeando la ganancia durante la campaña.
- **Modo infinito** la vida de las plagas comunes aumenta un 18% por ola. La reina vuelve cada cinco ondas con 1.560 vidas base por regreso. Las hordas y las élites siguen restringidas al peligro 2 o superior. La cosecha sigue pagando sin crecimiento automático.

## Feria de la Horta

Entre las olas el Brocolator Salga de la arena y va a la feria, una pantalla propia: las cuatro ofertas (tres para el Mascate) arriba, sus artículos y armas en cuadros abajo, los atributos y conjuntos en una columna a la derecha y, en la esquina, el botón de ir a la siguiente ola. Tocar un arma abre su **Fusionar** e **Vender**Tocar un objeto muestra lo que hace.

- **Encierro:** La oferta bloqueada no sale cuando cambias los artículos y regresas a la feria siguiente.
- **Juntar:** dos armas iguales del mismo nivel vieron una, un nivel superior (hasta IV), y liberan un espacio. Con los espacios llenos, comprar una arma igual a la que tienes juntada a la hora.
- **Vender:** devuelve el 35% del precio base de la arma. El Mascate recupera lo que pagó por las armas compradas. No se puede vender la última.
- **Raridad** (Común, Incomún, Raro, Legendario): vale para los artículos, las mejoras de nivel y el nivel de las armas ofrecidas (I a IV). Las posibilidades de salir mejor crecen con la ola y con la suerte (`chancesRaridade`). La rareza multiplica el efecto y el precio de los artículos de atribución.
- Al subir de nivel se puede **cambiar de opciones** pagando por las semillas.

## Contenido

- **Armas (hasta 6)** El tirador de Pea, Lanza de zanahoria, Pimenta caliente (perforación), Fabricante de palomitas de maíz (abanico), El aliento del ajo (aura), Algodón explosivo (área). Golpean en un arco frontal y reciben la mitad del bono de alcance — Azada, La Espiga de la Cosecha (arco amplio), Club de arándano (empuje).
- **Plagas** El áfido, Caterpillar, El coño (tanque), Escarabajos (ataque a distancia), Las avispas (embestida), Reina Oruga.
- **Objetos de atributos** 14 (cualquier rareza) — La lata de regar, Rayo solar, El espantoso, El gusano vampiro, Caja de herramientas…
- **Estructura:** 7 objetos que se montan en la arena al comienzo de cada ola y trabajan solos (tabla abajo).
- **Artículos únicos:** 10, cada uno con su propia regla y sólo una por partida.

| Artículo único | Raridad | Regla |
| --- | --- | --- |
| Plantas de tomate | Poco común | Los tomates caen tres veces más y curan el doble |
| Cláver de cuatro hojas | Poco común | +5 Sorto; el primer cambio de cada feria es gratis |
| Levadura | Poco común | Explosiones 35% más grandes |
| Concha de compost | Poco común | Al final de la ola, rinde el 10% de las semillas guardadas (hasta 15) |
| Barca gruesa | Raro | Ignora el primer golpe de cada ola |
| Cubo de mercado | Raro | Todo en la feria cuesta un 12% menos |
| Corona de espinas | Raro | El plaga que se inclina lleva a 10 de daño (aumenta con Dano %) |
| El cactus aguja | Raro | Todo proyectil perforado +1 plaga |
| Salsa caliente | Legendario | Los críticos causan ×3 en lugar de ×2 |
| Granja de gusanos | Legendario | +3% Daño por cada ola ganada |

## Las estructuras

Cada estructura comprada se convierte en una pieza en la arena, montada alrededor del centro al comienzo de cada ola; se puede tener varias de la misma. Salieron en cualquier rareza, que multiplica el daño (o la curación, o el ritmo) y el precio. El daño aumenta con el atributo **% de ingeniería** (Casa de herramientas, Almanaque de la horta, mejora de nivel, clase Inventor) y no con Dano %; estructura no da crítico ni roba vida. Agua de Cacto y Fermento son válidos para sus disparos y explosiones.

| Estructura | Lo que hace (Común) |
| --- | --- |
| Torreta de girasol | Arroja semillas a la plaga más cercana: 4 de daño |
| Torreta de pimienta | Especer pepino que atraviesa 3 plagas: 5 daños |
| El mortero de calabaza | Lanza calabazas que explotan: 10 daños en el área |
| Alcachofa enterrada | Enterra una mina cerca de Brocolator a cada 7 s (hasta 5): 14 de daño en el área |
| Abella de la guardia | Vuelo tras plagas y hierro: 4 de daño |
| Plantas de menta | Cure una vida cada tres segundos de quien está cerca |
| Parche de tomate | Se brota un tomate cada 16 segundos |

## El progreso

El progreso se encuentra en el navegador (`localStorage`, llave `brocolator-progresso`): logros, récords por clase, Perigo liberado y la última clase elegida. El panel **Logros** muestra todo y tiene el botón para borrar. Las recompensas están en la tabla `CONQUISTAS`.

| Conquista | ¿Cómo | Liberación |
| --- | --- | --- |
| Las manos sin poder | Llega a la onda 10. | El Weeder |
| El jardín salvado | Derrota a la Reina de las Mariposas. | Vendedor |
| Gran juego | Derrotar a una élite. | Club de arándano + El artillero |
| Exterminador | Derrotar 500 plagas en todas las carreras. | La Espiga de la Cosecha + Compositores |
| huevo de cuello | Ahorre 150 semillas. | Concha de compost + El equipo de montaje |
| El Arsenal completo | Equipa a 6 armas a la vez. | El cactus aguja + El agricultor de chile |
| Conjunto de juego | Equipa 4 armas de la misma clase. | Levadura + El remolque |
| Tomador de riesgos | Ganemos con el peligro 1 o superior. | Salsa caliente + Cactus |
| Pelle gruesa | Ganamos en el peligro 3 o superior. | Corona de espinas |
| No hay hora de acostarse | Llega a la onda 20 en modo infinito. | Granja de gusanos |
| El injerto | Combine dos armas. | El injerto |
| Resistencia | Llega a la onda 5. | Corredor |
| Polen | Llega a la onda 8 como el Inventor. | Polinizador |
| Culturas únicas | Ganamos como el sembrador. | Monoculturalista |
| Cuidado | Ganamos como el Guardián. | El espantoso |
| El grupo | Ganamos como el Inventor. | Apicultor |
| Buenas ofertas | Ganamos como el vendedor. | Vendedor de mercancías |
| Frente Frío | Ganamos en Frost. | El guardabosques |
| Tormenta de trueno | Ganamos en la limpieza. | El Rayo del Rayo |
| Luna llena | Ganamos en el bosque llunar. | El búho nocturno |

## Las clases

Elija una de las 24 clases antes de jugar. La clase se mantiene fija hasta el final de la partida, incluso en modo infinito. Los filtros separan el ataque, la supervivencia, la economía y el engenio. Los nuevos perfiles comienzan con Jardiner, Reaper, Sower, Guardian, Catator e Inventor. Seleccione una cerradura para ver el desafío. Las clases ya seleccionadas o registradas en los registros de la versión anterior siguen disponibles. Si el progreso antiguo tiene varias clases, vale la primera válida y liberada. Los antiguos registros siguen siendo visibles. Sin una opción salvada, el juego comienza con el Jardiner.

| Clasificación | Habilidad | El límite | Arma inicial |
| --- | --- | --- | --- |
| Jardinero | Cure 2 HP por cada 20 semillas recogidas | -Dameno del 10% | El tirador de Pea |
| Reaper | Cada quinto golpe es crítico | -4 HP máximo | La Espiga de la Cosecha |
| Sementes | Cada cuarto disparo dispara dos veces | -40 rango | Fabricante de palomitas de maíz |
| El guardián | Bloqueo de un golpe cada 12s | -15% de velocidad | El aliento del ajo |
| Recolector | Recoger desde lejos y ganar 1 HP máximo por cada 40 semillas recogidas | -15% velocidad de ataque | Magnético de semillas |
| El agricultor de chile | Los golpes críticos provocan la ignición de plagas cercanas | -3 HP máximo | Pimenta caliente |
| El artillero | 35% de radio de explosión mayor | - 20% de velocidad de ataque | Algodón explosivo |
| El inventor | Comience con un girasol y ganad 5 ingeniería por estructura | -25% daño por arma | Coiles de cobre |
| El Weeder | Cure 1 HP cuando golpea 3 plagas en una sola huelga | Sólo armas de Melee | Azada |
| Vendedor | La primera compra en cada tienda es a la mitad del precio | -15% de daño | El tirador de Pea |
| El injerto | La fusión de armas otorga un daño permanente del 3% | Sólo 4 ranuras de armas . | Lanza de zanahoria |
| Monoculturalista | La arma inicial se eleva a nivel en las ondas 4, 8 y 12. +120% de velocidad de ataque | Sólo el arma de arranque | Club de arándano |
| El remolque | Hasta nueve armas. Comienza con dos | -4% de daños por arma equipada | El tirador de Pea |
| Polinizador | Los golpes marcan una plaga cercana para tomar la mitad de los daños | - 20% de daños directos | Banana Boomerang |
| El espantoso | Quédate quieto durante 1s para obtener 6 armaduras y doble radio de aura | -25% de daños durante el movimiento | El aliento del ajo |
| Corredor | Disparar una explosión circular cada 5 segundos de correr | Detener la carga de los resets | Lanza de zanahoria |
| Apicultor | Cada estructura genera una abeja que persigue plagas | Sólo 3 ranuras de armas | Alcol de abejas |
| Compositores | Obtenga 3 semillas adicionales por cada 10 plagas envenenadas | Los artículos cuestan un 15% más | El hongo venenoso |
| El equipo de montaje | +5% de daño por 20 semillas guardadas, hasta +50% | - 20% de daño en la base | Fabricante de palomitas de maíz |
| El guardabosques | Congelar las plagas cercanas cuando se lastimen, una vez cada 5 años | - 20% de velocidad de ataque | La menta de helado |
| Cactus | Retorna el armadura 3 veces en daño de área al ser alcanzado. Comienza con 4 de armadura | No hay regeneración pasiva | Las espinas de cactus |
| Vendedor de mercancías | Primero intercambio de ofertas gratuitas. Reventa al precio completo de la compra | Sólo 3 ofertas a la vez | Banana Boomerang |
| El Rayo del Rayo | El rayo salta a una plaga extra por estructura, hasta 4 extra | -35% de daños no eléctricos | Coiles de cobre |
| El búho nocturno | Por debajo de la mitad de HP, doble velocidad de ataque y ganan 8% de robos de vida | Capacitación limitada al 60% de HP máximo | La Espiga de la Cosecha |

El Imán de Semillas es una variante del Tirador de Ervillas y se puede combinar con él. El bono de recogida pertenece al catador y sigue activo si vende el imán. La Foice y la Porrete pueden ser armas iniciales antes de que sus conquistas liberen la compra en la feria.

## Armas y conjuntos

Hay 36 armas y siete conjuntos. La mayoría de las clases tienen seis espacios. Cuando hay una arma equipada elegible para la fusión, cada sorteo de armas tiene un 30% de probabilidad de priorizar una copia del mismo nivel. Cada arma cuenta para todos los conjuntos indicados en la feria. Los bonos comienzan en dos armas y dejan de crecer en seis. Aumentar el nivel de una arma mejora su daño sin aumentar la cantidad de piezas del conjunto.

| Conjunto | Las armas | Bonos con 2 / 3 / 4 / 5 / 6 |
| --- | --- | --- |
| Ingeniería | Alcol de abejas, Coiles de cobre, El gusano mecánico, Plantas carnívoras, Potata explosiva | +10 / 20 / 30 / 40 / 50 % de ingeniería |
| Granos | Arrasto de oliva, Arma de la máquina de lenteja, Cano de sandía, Flor solar, Cláver de oro, Florez orbital, La Espiga de la Cosecha, El tirador de Pea, Fabricante de palomitas de maíz | +6 / 12 / 18 / 24 / 30 Velocidad de ataque % |
| Raíz | Hacha de madera, Martillo de coco, Guantes de espina, La cebolla tóxica, Las espinas de cactus, Azada, Lanza de zanahoria, El aliento del ajo | +1 / 2 / 3 / 4 / 5 Armadura |
| Especias | El hongo venenoso, La menta de helado, Péprica fantasma, Limón eléctrico, La cebolla tóxica, Alga de vampiro, Pimenta caliente, El aliento del ajo | +5 / 10 / 15 / 20 / 25 % de daños |
| Perforación | Fork de jardín, Banana Boomerang, Arco de espárragos, El gusano mecánico, Lanza de zanahoria, Pimenta caliente | +20 / 40 / 60 / 80 / 100 Rango de trabajo |
| Explosión | Martillo de coco, Cano de sandía, Lanzador de tomate, Potata explosiva, Club de arándano, Fabricante de palomitas de maíz, Algodón explosivo | +4 / 8 / 12 / 16 / 20 % de probabilidad crítica |
| Cuchillo | Hacha de madera, Fork de jardín, La vigna, Las cortas de corte, Plantas carnívoras, Florez orbital, Azada, La Espiga de la Cosecha, Club de arándano | +1 / 2 / 3 / 4 / 5 % de la vida robada |

## Desarrollo

Abre con `?debug` en la URL (ex: `index.html?debug`). Sin el parámetro, nada de eso existe.

- **F3** muestra o oculta el panel de estado: FPS y tiempo de cuadro, partida, spawn (horda/elite, próximo grupo, plagas vivas y límite), entidades, recarga de armas, jugador y poderes de clase, y los últimos eventos.
- **F4** conecta las capas en el mundo: hitboxes, alcance de las armas, auras, vida y nombre de plagas y spawns programados (cada uno tiene una caja en el panel).
- **P** congela la lógica, **N** Avanza un cuadro y **V** alterna la velocidad entre 1x, 2x y 0,5x.

Las opciones se guardan en el navegador (clave) `brocolator-debug`). El código se encuentra en `src/debug.js`.

## Código

Canvas 2D, sin dependencias ni build:

- `src/idioma.js` preferencia de idioma, textos fijos de HTML y función `trad` usada para el juego.
- `src/jogo.js` Reglas, ondas, tienda y dibujo. El mundo se diseña en una pantalla pequeña (1 pixel = 1 pixel de sprite) y se amplía por un factor entero para que los píxeles sean nítidos.
- `src/arte.js` sprites en pixel art (grados de letras + paleta Sweetie 16) y el suelo de la huerta.
- `src/som.js` efectos y música sintetizados con Web Audio (tecla) **M** en/desarrollado). Son cinco bandas (tabla) `FAIXAS`) sorteadas sin repetir, una por onda, más la de la Reina; en la feria la música sigue ahogada.

Los fuentes pixelados (Press Start 2P y VT323) provienen de Google Fonts; sin Internet, cae en una fuente monospacial. Para ajustar el balance, vea las tablas `ARMAS`, `ITENS` (con las estructuras), `PRAGAS`, `CLASSES`, `CLASSES_ARMA`, `PERIGOS`, `CONQUISTAS`, los multiplicadores de raridad (`MULT_*`) y las funciones `escalaVida`, `escalaDano`, `chancesRaridade` e `atualizarSpawn`.
