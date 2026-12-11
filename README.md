# Peyrano 3D

Juego web de exploración 3D de **Peyrano, Santa Fe, Argentina**, hecho con [Three.js](https://threejs.org/) en **ES Modules nativos** (sin paso de compilación obligatorio, compatible directo con GitHub Pages o Vite).

👉 **Jugar online:** https://renzoscollo.github.io/peyrano-3d/

## Controles

### A pie
- **WASD / Flechas:** moverse
- **Shift:** correr
- **Espacio:** saltar (con bunnyhop encadenado)
- **Mouse (clic para capturar):** mover cámara
- **Rueda del mouse:** zoom
- **E:** subir / bajar del vehículo · entrar / salir de la Comuna · abrir el creador de carreras (adentro de la Comuna)
- **M:** abrir mapa completo
- **Esc:** pausa / opciones

### En el celular o la tablet
- Entrando al link desde el celular aparecen **controles táctiles** solos (en Android se pone en pantalla completa; si el celular queda parado o tiene la rotación bloqueada, el juego se gira solo y se juega igual en horizontal).
- **Joystick** a la izquierda (aparece donde apoyás el pulgar): caminar (a fondo corre), doblar el auto o inclinar el helicóptero.
- **Arrastrar el dedo** en el resto de la pantalla mueve la cámara; **pellizcar** con dos dedos hace zoom.
- **Botones a la derecha** según lo que estés haciendo: a pie *Saltar*, *Pegar* (o *Disparar* manteniendo, *Apuntar* y *Recargar* con un arma), *Acción (E)*, *Correr* y *Gestos* (abre la rueda); el inventario se toca en el HUD de abajo; en auto *Acelerar*, *Freno*, *Turbo*, *Freno de mano*, bocina y *Bajar* (y *Volver* en las carreras); en helicóptero *Subir*, *Bajar*, *Girar* y *Bajarse*.
- Arriba a la izquierda: **pausa**, **mapa**, **chat** (en multijugador) y **Salir** de un minijuego. Tocar el cartel de abajo ("E: ...") es lo mismo que apretar E.
- La primera vez, en el celular arranca con gráficos más livianos (se cambian en OPCIONES).

### En auto
- **Autos en la Shell:** en el playón de atrás de la Shell hay 4 plazas interactivas señalizadas para sacar bajo demanda (**E**) la **Kangoo de la Comuna** (básica, sin turbo), el **Renault 12** (suspensión blanda y cola suelta), la **Toyota Supra MK4** (la más rápida, tracción trasera, turbo grande) y la **Ford Ranger 2018** (4x4, pesada, turbo diésel).
- **W / S:** acelerar / frenar y reversa
- **A / D:** doblar
- **Shift:** turbo (solo Supra y Ranger)
- **Espacio:** freno de mano (derrape)
- **H:** bocina
- **A / D (volcado):** rolar el auto para volver a ponerlo sobre las ruedas, como en el GTA V
- **F:** cargar nafta (en la Shell)
- **E:** subir / bajar del auto

### En moto
- **Afuera del taller de Mario** (Monguillot) hay tres motos paradas: acercate y apretá **E**. Cuando alguien se lleva una, a los 8 segundos aparece otra igual.
- **Honda Wave 110:** la tranquila, 105 km/h. **Yamaha R6:** la más rápida, 250 km/h, pero es de asfalto (en la tierra y el campo patina y no camina). **Honda Tornado 250:** la de off-road, 140 km/h, anda casi igual en tierra y campo.
- **Van hasta 2** (en multijugador): el segundo aprieta **E** al lado de la moto y elige "Atrás". Los dos se ven sentados.
- Se maneja igual que el auto. **Shift** (acelerando): willy. Si chocás fuerte se caen los dos y la moto queda tirada: **E** para levantarla.

### Los Ruanos Custom (taller de la Shell)
- Entrá manejando un auto o una moto por el portón del taller pasante (el del cartel grande en el techo) y apretá **E**. Ahí se **repara** y se **pinta**, con vista previa del color. Es el único lugar donde se pintan autos y motos (el helicóptero se pinta volando, con **C**).
- **↑ ↓** o **W S** mueven, **Enter** elige, **Esc** vuelve, **A D** o arrastrar gira la cámara. También anda con el mouse y con el dedo.
- Si el vehículo está roto o ahogado, subite y apretá **F**: la grúa lo lleva al taller desde cualquier lado (no en carreras ni minijuegos).
- Si ya hay alguien adentro, te atienden en el playón de afuera.

### En helicóptero (controles estilo GTA)
- **W / S:** subir potencia (ascender) / bajar potencia (descender)
- **A / D:** girar sobre su eje (rotor de cola)
- **Flechas (`↑`/`↓`/`←`/`→`) o Numpad (`8`/`5`/`4`/`6`):** inclinar adelante/atrás y ladear izquierda/derecha
- **E:** bajar del helicóptero (frenado o en tierra)

### Modo Admin
- **F2 / º:** abrir panel Admin (pide contraseña; queda desbloqueado hasta cerrar la pestaña). Es una ventana: se arrastra desde la barra de arriba, se minimiza (– o doble click en la barra), se cierra (✕), se agranda tirando de la esquina de abajo y ❐ la vuelve a su lugar; recuerda dónde la dejaste (volar con `V`, noclip con `N`, **Menú de Vehículos con `B`** o botón **Vehículos**, borrar todos los vehículos, ciclo **Día / Tarde / Noche** con barra de hora y pausa, visor de colisiones, teletransporte, reparar vehículos y nafta/vida/turbo infinitos).

### Multijugador P2P (WebRTC)
- Desde el menú principal (o pausa) entrá a **MULTIJUGADOR**, elegí tu nombre, armá tu personaje con **👕 PERSONALIZAR** y elegí un **código de sala** (o compartí el link `?sala=...` con **COPIAR LINK**).
- **Creá tu personaje** (botón 👕 PERSONALIZAR en MULTIJUGADOR): a la izquierda las categorías y a la derecha tu personaje en 3D (arrastrá para girarlo, rueda para acercar). **Cuerpo**: altura, contextura, músculos, panza, tamaño de cabeza, color de piel y tatuajes (brazo, tribal, corazón, ancla). **Cara y pelo**: 12 peinados (afro, trenzas, rodete, flequillo, cresta…), 6 barbas, color de ojos, pecas / cachetes colorados / cara pintada / cicatriz / lunar / lágrima, y 7 anteojos (sol, aviador, antiparras, parche, monóculo…). **Gorros**: 16 opciones (gorra, galera, chef, pirata, vikingo, corona, casco, auriculares, orejas de gato…) y máscaras (barbijo, bandana, luchador, nariz de payaso). **Arriba**: 14 prendas (chomba, hawaiana, campera inflable, chaleco, guardapolvo, delantal, camiseta, saco y corbata, poncho…) con estampados (rayas, cuadros, lunares, escudo, rayo o número en la espalda, del 0 al 99). **Abajo**: jean, jean roto, jogging, cargo, calza, bombacha de campo, short, bermuda o pollera, y 7 calzados (alpargatas, pantuflas…). **Accesorios** (se combinan): cuello (bufanda, cadenita, cadenón de oro rapero con medallón, pañuelo gaucho, moñito, collar de flores, medalla), espalda (mochila, riñonera, capa, guitarra, alas de ángel o de murciélago, tanque de buceo), algo en la mano (mate, termo, choripán, pelota, celular, linterna, paraguas) y guantes (comunes, de boxeo, muñequeras). Hay botón 🎲 aleatorio. Se guarda en el navegador, los demás de la sala te ven igual y cuando caés en ragdoll sos tu mismo personaje con toda la ropa.
- Funciona directo en GitHub Pages sin servidor propio (Trystero/MQTT + WebRTC): sincroniza jugadores a pie, los 4 autos y el helicóptero con colisiones cinemáticas, etiquetas con nombre, marcadores en el minimapa/mapa grande, hora del día y **chat rápido con `T`**.
- **Hasta 12 jugadores por sala.** Si está llena, el juego avisa y propone otro código. Cada jugador manda su posición más seguido a los que tiene cerca y menos a los que están lejos o cuando está quieto.
- **Los autos son de todos** (`src/gameplay/autos_compartidos.js`): cualquiera se sube a cualquier auto libre con `E` y elige asiento (volante, adelante a la derecha, atrás a la izquierda o atrás a la derecha). Ya arriba, `1`–`4` cambia de lugar. Si el que maneja se baja o se va de la sala, los demás siguen sentados y otro puede agarrar el volante.
- **Para que no sea un caos**: hay tope de autos por persona y por sala, los abandonados se limpian solos, al entrar aparecés separado de los demás y con unos segundos de protección, y el chat, la bocina y los gestos tienen límite de repetición.
- **Panel Admin de la sala** (`F2`): abrir o cerrar la armería, permitir o no el daño entre jugadores, traer a todos, borrar los autos vacíos, e ir a, traer o echar a un jugador. No hay servidor: estos permisos los controla cada navegador.

### Penales (con o sin conexión)
- En el área de la **cancha del Club Rivadavia** y de la **cancha del Polideportivo** hay un **círculo verde ⚽ PENALES**. Parado adentro, `E` empieza: si estás solo jugás contra la compu; si hay más gente en el círculo se arman dos equipos (1 contra 1, 2 contra 2… hasta 6 contra 6). Si alguien se va, el partido sigue mientras quede gente en los dos equipos.
- Se patea alternado, 5 por equipo (6 si son 6 contra 6) y después muerte súbita. El arco está dividido en **6 zonas** (arriba y abajo × izquierda, medio y derecha) y cada uno elige la suya en secreto con `A`/`D` y `W`/`S`: el **pateador** mantiene `Espacio` para cargar la fuerza y suelta para confirmar; el **arquero** confirma con `Espacio` a dónde se tira. Cuando eligieron los dos se patea: **si el arquero adivina la zona, ataja; si no, es gol**. Si el pateador se pasa de la marca blanca de fuerza, la pelota se va afuera. `Q` abandona.

### Arroyo del Medio
- El arroyo tiene **agua de verdad en todo su recorrido** (~11 km, traza real de OpenStreetMap): el cauce está hundido con **barrancas**, orillas de barro y arena y bancos en las curvas; el agua corre en su sentido real, con olitas, espuma en la orilla y alrededor de las piedras, y refleja el cielo (también de noche).
- Frente al **Monte de Eucaliptus** es más ancho y hondo: barranca alta con raíces colgando, toscas, troncos de eucalipto caídos al agua, **camalotes** que bajan flotando, juncos y totoras, pajonal amarillo y la **playita** con **muelle** de madera y un **bote** atado.
- **Puente de fierro** del ferrocarril donde las vías cruzan el arroyo: reticulado remachado y oxidado, estribos de ladrillo, durmientes con tablones en el medio y grafitis. Se puede cruzar caminando por las vías o pasar nadando por abajo.
- Te podés meter al agua: en la orilla vadeás y en lo hondo nadás (más lento). Los autos también pueden bajar al arroyo (las barrancas se suben y bajan sin trabarse), pero el agua los frena y **en lo más hondo se les ahoga el motor**: quedan rotos, sin humo, y no arrancan más (se reparan desde el panel Admin). La **Ford Ranger** tiene **snorkel** y cruza el arroyo sin problema. También hay puentes de hormigón en las calles y el de las vías. Sauces llorones en las orillas.

### Monte de Eucaliptus: maleza, sonidos y Sendero del Arroyo
- **Maleza cerrada** (`src/world/maleza.js`): matorrales, renovales y helechos en zonas de 50 m que solo se dibujan cerca de la cámara. Se mueven con el viento y se aplastan entre la cámara y el jugador.
- **Telón de bosque** (`src/gameplay/monte_fx.js`): siluetas pintadas que se estiran hasta el borde real del Monte y tapan el campo. Aparece de a poco recién al pasar los caminos que rodean el Monte, o el alambrado donde no hay camino (`BOSQUE` en `sendero.js`). Ahí adentro el **minimapa se queda sin señal** y en el mapa grande (`M`) no aparece tu posición. También maneja la bruma y las apariciones de noche.
- **Sonidos** (`src/gameplay/monte_audio.js`, sintetizados, volumen "Ambiente"): de día viento en las hojas, chicharras y pájaros; de noche grillos que se callan, pasos que te siguen, ramas que se quiebran, silbidos, susurros y más.
- **El Pomberito** (`src/gameplay/pomberito.js`): el duende de la leyenda guaraní (petiso, peludo, brazos larguísimos, manos de cuatro dedos sin pulgar, pies al revés, sombrero de paja aludo y charuto). Muy de vez en cuando, de noche y a pie bien adentro del Monte (nunca en la hora de La Llorona), se te acerca por atrás silbando: **si el silbido suena cerca es porque está lejos, y si suena lejos (bajito y con eco) es porque está cerca**. Imita pájaros que de noche no cantan, deja huellas que apuntan al revés y dos veces lo ves pasar corriendo entre los arbustos, adelante tuyo. Cuando aparece agachado atrás tuyo: si lo mirás (o tardás mucho), screamer con su cara (`assets/pomberito.webp`) y un chiflido ensordecedor, y te hace perder en otro lado del Monte; si salís corriendo, te deja tranquilo.
- **El Monte es igual para todos** (`src/gameplay/monte_net.js`): en una sala, el de id más bajo entre los que están en el Monte decide dónde y cuándo aparecen La Llorona, el Pomberito, los ojos, la figura del sombrero y cada ruido de noche, y se lo manda a los demás (con semilla, así suenan igual). Cada uno lo ve y lo escucha desde donde está. Si se va, sigue el próximo.
- **Sendero del Arroyo** (`src/world/sendero.js` traza y relieve, `src/blocks/monte_sendero.js` dibujo): huella de tierra de ~920 m por el borde de la barranca, desde Av. 9 de Julio hasta la punta sur del Monte. Todos los caminos internos del Monte usan el mismo estilo, y los pozos y lomos se sienten a pie y en auto.

### Centro Tradicionalista La Posta
Saliendo por el Acceso, al lado de la Virgen de Luján está la tranquera con el cartel. El camino de tierra sigue derecho entre los campos y en el codo baja hasta el predio, entre dos hileras de árboles. Alrededor del predio hay un camino de tierra en anillo, con una arboleda frondosa que le da sombra a casi todo. Adentro está el descampado de las jineteadas: alambrado de 5 hilos, tranquera del lado del galponcito, palenques y palco del locutor. En la esquina está el galponcito principal con las parrillas, la cantina y los tablones; al lado están los baños.

### Rampas
- Además de las rampas de la Kangoo, hay **Lomas de la cava** (montones de tierra en el campo al este de la Av. 9 de Julio, en fila para encadenar saltos) y **Lomadas** al norte, al costado del último camino de tierra.

### Carreras (solo en modo online)
- Hay 5 carreras de punta a punta (no terminan donde empiezan), marcadas con un **círculo brillante** en el piso (y una 🏁 en el minimapa): **Del Poli al Acceso** (Supra: sale del Polideportivo, cruza las vías, zigzaguea por el centro y termina en el portal del Acceso), **De la Estación a la Shell** (Renault 12: Bv. Ferrocarril, Bv. Independencia, Córdoba por la Plaza, Bolívar e Iriondo), **Rally del Este** (Ranger: tierra y ripio por la 9 de Julio, Lavalle y Constitución hasta el Club Rivadavia), **La Vuelta de la Kangoo** (Kangoo de la Comuna: zigzag por el centro cruzando tres veces la avenida) y **Picada del Poli** (Supra: asfalto, el bulevar del Polideportivo y después tierra y ripio por el norte).
- Al entrar al círculo aparece el HUD de la carrera con el recorrido en un mapa, los que están en el círculo y la **tabla de tiempos de la sala**. **LISTO** (o `L`) → elegís el **color del auto** (12 colores: click, o `1`–`9`) → **CONFIRMAR** (`L`). Cuando todos están listos larga la carrera; se puede correr solo.
- La grilla pone dos autos por fila y las filas para atrás; los de adelante largan con menos turbo.
- Cada aro devuelve **25 % de vida** al auto. En las esquinas hay carteles con flechas del otro lado del cruce que marcan hacia dónde doblar. Los jugadores que no están en la carrera (o ya llegaron) se atraviesan y los corredores los ven medio transparentes.
- Seguí los **aros celestes** (la flecha amarilla arriba del auto apunta al próximo; el recorrido se ve en el minimapa). La **meta** es el aro a cuadros. Si te desviás o salteás un aro, el juego avisa: mantené **`R` 3 segundos** para volver al último aro tomado. Bajarte del auto es abandonar.
- **Vueltas a la Plaza** (Renault 12): circuito cerrado de **3 vueltas** alrededor de las plazas del centro.
- **Creá tu carrera** en la **Oficina de Carreras**, adentro de la **Comuna** (`E` en el mostrador del fondo). Marcás la largada, los puntos de control y la llegada tocando el mapa o escribiendo direcciones (`Córdoba 850`), cruces (`Córdoba y San Luis`) o lugares (`Shell`). Cada tramo va **por las calles** o **derecho a campo traviesa** (en esas carreras los alambrados del campo no frenan).
  - Se elige: de punta a punta o circuito (hasta 10 vueltas), hasta 60 puntos con su tamaño de aro, dirección de largada, autos permitidos (cada uno elige o al azar), velocidad, turbo, hora del día, cuenta regresiva, choques, daño, reparación, rebufo, ayuda al último, carteles, color y nombre.
  - **Probar** la corrés solo, también sin conexión (`Q` la termina). **Publicar** la pone en la sala con su círculo (hasta 4 por jugador y 16 por sala).
  - **Código**: cada carrera es un texto `PEY1-…`. No se guarda nada en el juego: copiás el código y lo pegás en la misma oficina, en cualquier otra sala.

### Minijuegos (círculos de colores en el piso, `E` adentro para empezar con todos los del círculo · `Q` abandona)
- **🏃 Mancha** (plazas del centro, 2 o más): el que es mancha toca a otro para pasársela (no hay "tocar de vuelta" por 3 s). En 3 minutos gana el que menos tiempo fue mancha. La mancha se ve en rojo en el mapa.
- **🙈 Escondidas** (las cuatro plazas del centro, 2 o más): el que busca cuenta 35 s con la pantalla negra y después tiene 3 minutos y **corre más rápido**. Durante el juego **no se ven los nombres ni los puntos de los demás en el mapa**. A los que encuentra (de cerca) pasan a buscar con él.
- **💥 Derby de demolición** (descampado, 2 o más): todos con un Renault 12 con **paragolpes de Mad Max** dentro de un círculo de cubiertas. Solo saca vida pegar con la trompa: si le das con la trompa al costado de otro, se daña él y vos no; trompa contra trompa, los dos. Los golpes de costado, de atrás o contra las cubiertas no dañan. Gana el último con el auto andando.
- **⚽ Fútbol con autos** (cancha del Club Rivadavia): Kangoos rojas contra azules con **pelota de playa** gigante y arcos grandes (los arcos chicos de la cancha se sacan mientras se juega), 4 minutos. Los autos no se rompen, van más rápido, tienen **turbo** (`Shift`) y si venís rápido empujás fuerte a los otros. Aceleran (y dan reversa) mucho más rápido, el techo es redondeado así la pelota se cae para los costados, la pelota pica poco y los autos se resbalan entre sí en vez de trabarse. Se puede probar solo.
- **🐇 Carrera a pie** (plaza de la Iglesia): 3 vueltas pasando por los aros; conviene el bunnyhop. Guarda tu récord.
- **🚁 Rescate en helicóptero** (campo de las rampas, solo): 6 tramos contra reloj cargando y entregando paquetes en canchas y campos. Puntos por el tiempo que sobra.

### La plaza (para estar con amigos)
- **Gestos a pie**: apretá `G` y se abre la **rueda de gestos** (mové el mouse hacia uno y hacé click, o apretá su número): saludar, festejar, señalar, aplaudir, reírse y **backflip** (50 % sale perfecto, 50 % te caés de cabeza a mitad de la vuelta en ragdoll). Los ven todos. La **bocina** (`H`) la escuchan los demás.
- **Inventario y HUD**: abajo a la derecha está el HUD con el arma en la mano, las **balas** (cargador / reserva), la **vida** y la **stamina** (correr la gasta; sin stamina no corrés hasta recuperarte). `1` a `5` eligen el lugar del inventario (máximo 5 cosas), el mismo número otra vez o `0` vuelve a los **puños**, `Tab`/`X` cambia rápido, `I` abre el inventario grande con los atributos de cada arma. **Click izquierdo o `F`**: piña, golpe o disparo (las automáticas tiran mientras lo mantenés). **Click derecho (mantener)**: apuntar: la cámara se pone sobre el hombro y hace zoom, la mira se cierra y caminás más lento; el francotirador usa **mira telescópica**. **`R`**: recargar. Los tiros van exactamente a donde está la mira, en primera y en tercera persona, y ahora se puede **mirar bien para arriba y para abajo** en las dos. Los demás ven tu arma apuntando para donde apuntás, las trazadoras y escuchan los tiros.
- **Armería** (arranca **cerrada** y nadie empieza con armas: la abre un admin con `E` en la persiana o desde el panel; al cerrarla se devuelven las armas) en el patio de la **Comisaría** (a la derecha del edificio mirándolo desde Jujuy, se entra por el hueco junto a la pared de los murales): 12 armas flotando sobre la mesada; con `E` agarrás la que tengas al lado (si tenés los 5 lugares llenos, cambia por la que tenés en la mano) y la **caja verde** recarga la munición de todas. Pistola 9 mm, revólver .357, subfusil Uzi (automático), escopeta (9 perdigones), fusil de asalto, ametralladora (100 balas, te hace más lento), rifle de francotirador (headshot mortal), **táser** (el que recibe cae en ragdoll), lanzacohetes, **granadas** (se tiran en arco, rebotan y explotan a los 2,2 s), bate de béisbol y cuchillo. Las balas les sacan vida a los otros jugadores (doble a la cabeza), abollan autos y helicópteros, y los explosivos los revolean.
- **Ragdoll**: si te atropellan, explota algo cerca, te tirás de muy alto o te quedás sin vida, caés en ragdoll hasta tocar el piso; desde ahí, a los 3 segundos te levantás con `Espacio` (y si te habías quedado sin vida, volvés con la vida llena).
- **🧉 Ronda de mate**: mesa con 12 banquitos; `E` para sentarte y para devolver el mate, `Q` para levantarte. El cebador lo va pasando en ronda.
- **🃏 Truco** a 15: hay 5 mesas; `E` en una y, si hay otro jugador al lado juegan 1 contra 1, si no contra la compu. Envido, real envido, falta envido, truco, retruco, vale cuatro y al mazo.
- **🏆 Cartel de récords**: mejores tiempos de cada carrera de la sala y los últimos resultados de los juegos.

## Arquitectura del proyecto

- [`index.html`](./index.html) y [`styles/main.css`](./styles/main.css) — Estructura DOM y estilos del HUD, menú, opciones y minimapa.
- [`src/main.js`](./src/main.js) — Punto de entrada que inicializa el motor y arma la escena en orden.
- [`src/core/engine.js`](./src/core/engine.js) — Motor Three.js, `Flat`, `RoadLayer`, `InstancedMesh`, colisiones AABB/OBB, pisos caminables y helpers (`bx`, `addTree`, `signIn`, `extrudePoly`, `makeCar`, etc.).
- [`src/core/lod.js`](./src/core/lod.js) — Nivel de detalle por distancia a la cámara (edificios, árboles, alambrados, autos y personajes) y mipmaps de las texturas. Se regula en Opciones → **Detalle a distancia**.
- `src/data/` — Datos separados del código: `overture.js` (`REAL_BUILDINGS`), `osm.js` (`OSM`) y `polygons.js` (polígonos de exclusión `*_POLY`, rutas rurales y `CAR_OPEN`).
- `src/world/` — Infraestructura y sistemas: `roads.js`, `plazas.js`, `civic.js`, `arroyo.js` (Arroyo del Medio: cauce hundido, agua animada, puentes), `autofill.js`, `collisions.js` y `daynight.js`.
- `src/blocks/` — Manzanas y cuadras modeladas a mano, **un archivo por sector** para trabajar en equipo sin conflictos en Git:
  - `norte_iriondo_shell.js` · `centro_oeste_brunet.js` · `festival_monguillot.js` · `sur_clubes_diablito.js`
  - `oeste_ferrocarril_rural.js` · `plaza_se_agua.js` · `manzana_amfac_malvinas.js` · `sur_terminal_quinta.js`
- [`src/gameplay/game.js`](./src/gameplay/game.js) — Jugador, auto (vehículo con física real de [cannon-es](https://github.com/pmndrs/cannon-es): cuerpo rígido con ruedas y suspensión, choques con chispas, daño, humo y vuelcos), bunnyhop, interior de la Comuna, opciones, minimapa, mapa grande, modo admin y loop principal.
- [`src/gameplay/motos.js`](./src/gameplay/motos.js) — Motos: modelos, física, tipo de piso y cómo van sentados el conductor y el acompañante.
- [`src/gameplay/juegos.js`](./src/gameplay/juegos.js) — Minijuegos (mancha, escondidas, derby, fútbol con autos, carrera a pie, rescate).
- [`src/gameplay/races.js`](./src/gameplay/races.js) — Carreras. El creador está en `creador_carreras.js`, el código para compartir en `carreras_datos.js` y las direcciones y caminos por las calles en `calles.js`.
- [`src/gameplay/ruanos_custom.js`](./src/gameplay/ruanos_custom.js) — Taller Los Ruanos Custom: menú, cámara, colores y logo. Para sumar una categoría se agrega una entrada en `CATEGORIAS`.
- [`src/gameplay/pomberito.js`](./src/gameplay/pomberito.js) — El Pomberito del Monte. La Llorona está en `llorona.js` y lo que comparten todos en la sala, en `monte_net.js`.
- [`src/gameplay/novedades.js`](./src/gameplay/novedades.js) — Registro de novedades que se ve en el panel Admin (º / F2), con el número de versión. **Cada vez que se sube algo, agregar una línea arriba de todo.**
- [`src/gameplay/social.js`](./src/gameplay/social.js) — Plaza social: gestos, ronda de mate, truco y cartel de récords.

## Ejecutar localmente

Al usar ES Modules nativos, abrilo desde un servidor local (no con doble clic `file://`):

```bash
npx serve .
```

*(o `python -m http.server 8080`, o `npm run vite:dev` si instalás Vite).*
