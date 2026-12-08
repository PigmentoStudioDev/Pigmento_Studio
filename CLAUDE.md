@AGENTS.md

# Pigmento Studio

Sitio del estudio. Next 16 (App Router, Turbopack) + React 19 + IBM Carbon v11 + Sass.

## El concepto: papel, pigmento y trazo

El nombre ya es la idea: pigmento es color depositado sobre un soporte. El sitio tiene
tres capas y cada pieza nueva se mide contra ellas (decision de Karen, 2026-10-26).

- **Papel — el borrador.** El soporte en reposo: el papel WebGL quieto y su pulso lento.
  Las superficies del tema van lisas, sin grano CSS (decision de Karen, 2026-12-07:
  el ruido agrisaba todo lo claro; limpieza como zapiensdesign.com). Es FONDO, nunca contenido, y no tiene color propio:
  toma la tinta de su zona. El pulso es papel y no trazo, porque late sin que nadie
  actue.
- **Pigmento — la marca.** Las familias candy. Se DEPOSITA, no se vierte: resalte de un
  titular, una tarjeta que destaca, la huella de un gesto. Nunca de relleno plano en
  un area grande; un bloque entero de color es pintura, no pigmento.
- **Trazo — la tecnica.** Lo que responde a la persona: la estela y los anillos del
  papel, el cursor, la cortina entre paginas. Solo existe si alguien actua; lo que se
  mueve solo no es trazo, y por eso los bucles se paran en cuanto nadie los mira.

El pigmento no se le pone al trazo por defecto: la estela de la placa de contacto
solo hunde la tinta del papel, sin color (decision de Karen, 2026-10-26).

## La idea del design system

**Carbon es una plantilla de tokens por capas, y solo eso.** No autoramos primitivas
ni compilamos con Style Dictionary: Carbon ya aporta las tres capas — primitivas
(`@carbon/colors`, `@carbon/layout`, `@carbon/type`, `@carbon/motion`), 235 tokens
semanticos y 77 de componente. Encima va una capa de marca que se construye token a
token.

Lo que **no** es: nuestra libreria de componentes. Los atomos son de Pigmento. De
Carbon no entra ni una regla de CSS de sus componentes ni un solo import de su JS.

```
@carbon/*                     upstream, no se toca
  └─ _brand.scss              primitivas nuestras (acentos, radios, contenedores)
     └─ _theme.scss           delta semantico por grupo (dark / light)
        └─ index.scss         unico punto de emision
           └─ _component-tokens.scss   puente a la 3a capa para los atomos
```

### Emision delgada

`index.scss` **no hace `@use '@carbon/react'`**. Registra a mano los cinco grupos de
tokens de componente con `theme.add-component-tokens()` — la misma llamada que Carbon
hace dentro del modulo de cada componente, junto a su CSS — y asi se queda con la capa
entera sin arrastrar una sola regla suya.

Medido: **938kb raw / 96kb gzip → 129kb / 12kb**. Y el JS, **1226kb / 358kb → 611kb /
188kb**, porque importar `{ Theme } from '@carbon/react'` metia el barrel completo en
el bundle: aparecian `flatpickr`, `TreeView` y `MultiSelect` por pedir un componente
que concatena un string. `design-system/theme/zone.ts` lo sustituye por lo que era.

Los tokens de componente **solo existen como variable de Sass dentro de la unidad de
compilacion que llamo a `add-component-tokens()`**, y esa es `index.scss`. Cada
`.module.scss` es su propia unidad, asi que un atomo los pide por
`_component-tokens.scss`, que resuelve contra los mapas de Carbon: un nombre inventado
es error de compilacion, no una custom property huerfana que no pinta nada.

Dos familias dejaron de emitirse a proposito, `grid-*` y `layout-*`: no salen del mapa
de tema, las declaran sueltas las utilidades que viajan con el CSS de componentes. El
test las excluye por nombre y dice por que.

Los valores de marca de hoy son **placeholders** con `TODO(brand)`: azules de Carbon.
Se iran sustituyendo poco a poco. Los tests existen precisamente para eso — para que
cada override sucesivo no rompa algo que Carbon daba por sentado.

## Reglas duras

Cada una existe porque su fallo YA ocurrio, y cada una tiene un test que se verifico
en rojo reintroduciendo el bug. `pnpm test` antes de dar nada por bueno.

1. **`theme.theme()` recibe SIEMPRE un tema de fabrica sin mezclar**, y la marca como
   segundo argumento: `theme.theme(themes.$g100, pigmento.$overrides-dark)`. Carbon
   resuelve sus 76 tokens de componente con `matches()`, que exige igualdad exacta
   contra un tema de fabrica. Con el tema ya mezclado el match falla y los 76 caen al
   fallback del tema *white* — fondos claros con texto claro. **Un solo override basta
   para tirarlos todos.**

2. **Todo entry de Sass empieza por `@use '.../carbon-config';`**. Cada `.scss` que
   Next compila es una unidad de compilacion independiente: la configuracion de
   `index.scss` no alcanza a los demas. Un entry sin el partial emite el literal
   `'IBM Plex Sans'`, que `next/font` no registra bajo ese nombre, y la tipografia se
   pierde sin ningun error de build. `@forward ... with` es lo que permite COMPARTIR
   configuracion; un `@use ... with` en el entry no se puede compartir.

3. **El mecanismo de tema es el de Carbon: las clases `.cds--white|g10|g90|g100`**,
   que pone `<Theme>` y lee `useTheme()`. `index.scss` re-emite las cuatro con la capa
   de marca encima. No inventar atributos propios (`data-theme` y similares): ningun
   componente de Carbon los lee. Hubo un `data-theme` y se retiro por esto.

4. **Cero valores literales.** Color, spacing, tipografia y motion salen de tokens de
   Carbon. Un literal no re-tematiza y rompe la premisa entera de la capa de marca.

5. **Una clase que use algo fuera de `preview/` va en `_app.scss`**, no en
   `preview/preview.scss`: esa hoja solo se carga en `/ds`. Precedente: `.pg-landing`
   se definio alli y la home la usaba, asi que renderizaba sin estilo.

## El modelo atomico de componentes

**Los atomos son nuestros.** Ni uno de Carbon. Su lenguaje visual es de UI de producto
— esquina recta, retmica fija en rem, densidad de aplicacion — y el de Pigmento no. Un
atomo nuestro consume la tercera capa de la plantilla (`button-primary`,
`tag-background-gray`: los mismos nombres de token que usaria el suyo) y pone encima la
forma, el radio y el motion de la marca.

```
layout/       primitivas de COMPOSICION: ritmo vertical, ancho, zona de tema
atoms/        Button, Tag, Logo — sobre la 3a capa de tokens
molecules/    una pieza, un trabajo (NavToggle, NavLinkList, NavBanner)
organisms/    una seccion de pagina = UN bloque de Payload (SiteHeader, Hero)
templates     el renderer de bloques (cms/), cuando entre Payload
pages         App Router
```

La correspondencia **organismo ↔ bloque de Payload es la regla central**: cada bloque
que marketing pueda soltar en una pagina tiene exactamente un organismo que lo
renderiza. El modelo atomico aqui no es una convencion de carpetas, es el contrato
entre el CMS y el frontend — y por eso el grafo entre capas es una regla ejecutable
(`modularity-contract.json`), no un acuerdo verbal.

Carpeta por componente (`Section/Section.tsx` + `.module.scss` + `.test.tsx`), named
exports, y **sin barriles `index.ts`**: un barril arrastra capas enteras al bundle y
quien lo nota es `budgets`, tarde y sin nombrar la causa.

### Props serializables

Los componentes reciben datos planos: `string`, `number`, `boolean`, arrays y objetos
de esos. Es lo que sostiene a Payload — un organismo con props serializables se
alimenta 1:1 desde un bloque del CMS. En cuanto un `Hero` pide `children: ReactNode`,
el adaptador tiene que COMPONER en vez de MAPEAR y la equivalencia se rompe.

Quien conoce `payload-types` es el adaptador en `cms/`, nunca el DS: el contrato de
modularidad ya exige que el design system pueda salir de este repo entero.

La regla vigila **lo que alimenta el CMS**. Dos cosas quedan fuera y estan escritas
para que no se usen como rendija:

- **`layout/` recibe `children: ReactNode`.** Esa capa compone, no mapea contenido.
- **Un componente interactivo recibe callbacks** (`onToggle`, `onNavigate`). Payload
  no alimenta un manejador de eventos, asi que no hay nada que serializar. Lo que si
  sigue en pie es que el resto de sus props sean datos planos.

### Estilos: `*.module.scss`, y por defecto ninguno

Con CSS Modules la clase entra en el TSX como `styles.root` y no como literal `pg-`,
asi que la regla `globalClasses` no se dispara y `_app.scss` se queda en chrome de
pagina en vez de crecer hasta el tope de 800 lineas.

El default es **no** tener hoja: una molecula que compone Carbon ya viene estilada. El
archivo se crea cuando hay algo que decir, y entonces empieza por `carbon-config` como
cualquier otro entry (regla 2 — el gate de fuentes ya recorre `design-system/` entero).

### Section: el ritmo vertical es de la pagina, no del organismo

`layout/Section` pone el padding-block, el ancho de contenedor y la zona de tema. Los
organismos no llevan margenes externos ni deciden su tema: si lo hicieran, el hueco
entre dos bloques dependeria de cuales sean y no del orden que arme la pagina.

Sin `theme` no se envuelve en `<Theme>`, y no es un atajo: `<Theme>` es componente de
cliente (`usePrefix`) y anade SIEMPRE `cds--layer-one`, que reinicia la capa aunque no
haya cambio de tema.

`theme` es una **asignacion por modo**, no un rol que se invierte:
`theme={{ light: "dark", dark: "dark" }}` es oscura en los dos modos, y el modo que se
omite sigue al sitio. El modo oscuro no le da la vuelta a ninguna seccion; lo que se ve
en cada modo es lo que la pagina escribio para ese modo.

Con `theme`, ademas, **publica `data-theme-light` / `data-theme-dark`**. Es el contrato
con la cabecera, que los observa para adoptar el tema de la seccion que tiene debajo.
Atributos propios y no las clases `.cds--*`: esas son de Carbon y pueden cambiar en
cualquier minor, y la cabecera no debe conocer ninguna seccion concreta.

### La pila alterna por CAPAS de superficie, no por colores

Tres y no mas: base, `raised`, e imagen a sangre. Una banda cada dos o tres secciones.
La home llego a trece bloques con solo las dos primeras y se leia como una sola
superficie con un escalon; `ImageBand` es la tercera, y va donde se acaba un acto —hoy
entre el proceso y los valores, que es la tirada mas larga sin corte.

**La banda admite UNA frase abajo y nada mas** (`title`, decision de Karen 2026-10-09).
Sin ella es el caso por defecto y lo que era la regla entera: nada que procesar entre
dos bloques que piden atencion. Lo que no admite —y es lo que la separaria de ser una
pausa— es un segundo elemento: una entradilla, un boton o una cifra obligan a decidir
que se lee primero, y ahi ya es la seccion siguiente. El velo va atado al titular por
la misma logica: garantiza contraste bajo texto, asi que sin texto solo apaga la foto.
Va a sangre y sin aire por ningun lado, porque con fondo distinto la banda ES la
separacion. Su alto es un MINIMO desde que puede llevar texto, no un valor fijo.

Como las bandas de ruta y los gradientes candy, **no re-tematiza**: la foto es la misma
en claro y en oscuro.

### El trabajo vuelve, y nunca en el mismo formato

Una home de estudio que enseña el trabajo una vez y despues argumenta seis secciones
sin una imagen se lee como un documento. El trabajo vuelve, pero **en otro formato**:
`WorkRows` pasa dieciocho portadas sin detenerse en ninguna y `FeaturedCase` se para
en una y enseña sus piezas. Un segundo bloque del mismo formato no es que vuelva el
trabajo, es que se repite.

El material del segundo sale de lo que el CMS YA tiene y no se ve: la `gallery` de
cada proyecto y su `summary`. **El texto de un caso es el del CMS**, nunca uno escrito
para la home: la prosa de un estudio funciona cuando cuelga de un caso con nombre, y
suelta se lee como relleno.

Sin galeria el bloque no se pinta, y no es cortesia: con la portada sola es el strip
otra vez.

### Nada de capas que cubren la ventana para devolver el puntero mas adentro

Un contenedor a pantalla completa con `pointer-events: none` que va re-habilitando el
puntero pieza a pieza convierte cada hijo nuevo en candidato a quedarse sin clics, y
el sintoma no se ve: el elemento esta ahi, se pinta y no responde.

`SiteHeader` ocupa lo que mide — la barra, y la barra mas el panel al abrirse. El unico
que cubre la ventana es el fondo oscuro, y con el panel cerrado esta en
`visibility: hidden`, que ya no recibe clics. Lo detecto el test del organismo, que no
pudo ni pulsar su propio boton.

### El patron de test de componente

Todo componente nuevo trae: **contrato publico** (las props producen el DOM accesible
que prometen, consultado por rol y nombre — nunca por clase), **accesibilidad**
(`jest-axe`, ya cableado en `src/test/setup.ts`) y **comportamiento** solo si es
interactivo.

Los que tienen `.module.scss` cierran ademas el circuito TS ↔ Sass: que cada clase que
el componente pone en el DOM exista de verdad en su hoja. Se cuenta ademas de
comprobar pertenencia, y esa es la parte que importa — si un mapa apunta a una clase
que el Sass no declara, `styles.x` es `undefined` y `join(' ')` lo convierte en cadena
vacia, no en la palabra "undefined": la clase no sale rota, sale ausente. Comprobar
solo pertenencia pasa verde. El hueco unicamente se ve contando.

Esto depende de `css.modules.classNameStrategy: 'non-scoped'` en `vitest.config.mts`:
sin procesar el CSS, Vitest devuelve un proxy que responde a cualquier clave y un
test no puede distinguir un mapa correcto de uno con un typo.

Y por encima de los tests de componente, `__tests__/module-contract.test.ts` lo
comprueba **estatico y para todos los modulos a la vez**, en los dos sentidos: que
toda clase que pide un TSX exista en su hoja, y que toda clase de la hoja la use
alguien. Es el gate que faltaba cuando `SiteHeader` referenciaba un `styles.isClosed`
que nunca llego a declararse — el estado cerrado del navbar estuvo sin su clase una
tarde entera de trabajo sobre ese mismo componente.

### Radios

La escala esta **calcada de la referencia de diseno**, que no tiene tokens pero si
sistema: sus radios
van en dieciseisavos — 2/16, 3/16, 4/16, 6/16, 8/16, 12/16, 16/16, 24/16. Vive en
`_brand.scss` porque Carbon v11 no define ninguno: su lenguaje visual es de esquina
recta.

En **rem y no en em**, unica desviacion deliberada del original: el spacing de Carbon
es rem, y un radio que escala con la tipografia junto a un padding que no rompe la
concentricidad en cuanto alguien toca un `font-size`.

**Una pildora no es un escalon de la escala.** Es la leccion que costo una iteracion:
en la referencia las pildoras son de los CONTROLES — botones, tags — y las superficies
llevan
un escalon; su propia barra de navegacion usa 4/16, el radio mas pequeno que tienen.
Un mismo valor grande aplicado a una caja baja y a una alta da dos formas que no se
parecen, y eso es exactamente lo que se lee como incoherente.

- `$radius-full` — cajas cuya altura decide su contenido y el CSS no conoce. El
  navegador recorta a la mitad del lado corto.
- `$radius-header` — pildora EXACTA de la barra, derivada de su alto. Un radio
  recortado no interpola: la transicion no se ve hasta que el valor declarado baja
  del recorte, y entonces salta.
**Mismo rol, mismo radio.** Que cada radio sea un escalon no basta: las fotos del
hero iban a 2px, las del equipo a 8 y las del trabajo a 12. Los roles viven en
`_brand.scss` y suben con el tamano de la superficie:

- `$radius-piece` (12) — toda pieza de imagen: tira, reticula, rueda, vista previa.
- `$radius-card` (16) — tarjeta de contenido o columna destacada.
- `$radius-plate` (24) — placa de seccion: la llamada final, el panel abierto.
- `$radius-mark` (12) — el resaltado de los titulares, por trozo de linea.

La **concentricidad** — una caja dentro de otra lleva radio exterior menos la
separacion, como el `calc(0.125em - 2px)` del original — es la regla. La primera
superficie anidada es la etiqueta sobre las piezas de trabajo: pieza 12 menos 8 de
hueco, 4 (`$radius-03`).

Lo vigila `__tests__/radius-contract.test.ts`, sobre el CSS compilado y con los dos
gates verificados en rojo: **todo radio de un componente es un escalon de la escala**,
y **la pildora solo la usan los controles**. Un radio incoherente no rompe nada — no
hay error ni aviso, la pieza se pinta y lo unico que pasa es que el conjunto deja de
parecer del mismo sistema.

### Gradientes candy

El fondo de las tarjetas que se **destacan**. Viene del sistema de propuestas de
Pigmento y se conserva tal cual: es un patron, no siete colores sueltos.

**La forma es lo que lo hace patron.** `linear-gradient(150deg, clara 0%, media 52%,
saturada 100%)`, las tres paradas de UNA misma familia. Un gradiente entre dos tonos
distintos se lee como efecto; uno que solo gana saturacion hacia la esquina se lee
como luz sobre un material. El texto va en la misma familia, casi negra, nunca en el
gris del tema.

| Familia | 0% | Media | 100% | Texto |
|---|---|---|---|---|
| `periwinkle` | `#d9c4ff` | `#a7b6ff` 52% | `#6f8cff` | `#171a52` |
| `orchid` | `#e7cef5` | `#c08fee` 50% | `#8a4fe6` | `#260b52` |
| `tangerine` | `#ffd9b0` | `#ff9d5c` 52% | `#ff7a33` | `#5a2408` |
| `pink` | `#ffd2ec` | `#ff9ecb` 52% | `#ff5fa8` | `#52102f` |
| `lime` | `#ddf2a8` | `#b9e85f` 52% | `#93d62f` | `#2c4014` |
| `cyan` | `#bdeffe` | `#7fd6f4` 52% | `#33b6ec` | `#0a3a52` |
| `amber` | `#ffe7b0` | `#ffbf5c` 52% | `#ff9a33` | `#5a3408` |

- **Donde vive:** los colores en `_brand.scss` (`$candy-families`, `$candy-angle`), la
  forma en `_candy.scss`. Un componente nunca escribe su `linear-gradient`: usa
  `@include candy.surface($family)`, que pone fondo Y texto juntos.
- **No re-tematiza.** Es igual en claro y en oscuro, por lo mismo que las bandas de
  ruta: fondo fijo, primer plano fijo.
- **El pigmento son cuatro familias, una por servicio** (decision de Karen,
  2026-10-26): branding `pink`, motion `periwinkle`, web `lime`, marketing
  `tangerine` (`app/pigment.ts`). Cada color nombra una disciplina y juntos son la
  marca: la baldosa de un servicio, los resaltes y el formulario de su pagina llevan
  su color; lo que habla del estudio entero —los valores, la home— recorre los
  cuatro con `candyAt`. Cian, ambar y orquidea quedan fuera del sitio. La forma
  distingue y el color nombra. En las props viaja el NOMBRE de la familia.
- **El resalte es gradiente** (`highlight.pigment`), con la tinta de su familia. Se
  reinicia en cada linea de la marca partida, a proposito: cada trozo es un trazo.
- **Orquidea no entra en el ciclo.** Su esquina saturada no llega a 4.5:1 con ningun
  texto — ni el negro —, asi que solo admite texto grande.
- **Nunca como fondo de seccion** ni debajo de texto corrido largo: siete familias a
  pantalla completa dejan de destacar nada.

**Lo que se reutiliza es la FORMA, no siempre el tono.** `candy.shape()` es el unico
sitio donde se escribe el `linear-gradient`, y tiene dos consumidores:

| | Tarjetas (`candy.surface`) | Control primario (`candy.control`) |
|---|---|---|
| Paradas | las tres de la familia | `$control-ink-light` → `-mid` → `-dark` (gray-80 → gray-90 → carbon) |
| Tono | el de la familia | ninguno |
| Texto | el casi negro de la familia (`candy.ink`) | blanco fijo (`$text-on-control-ink`) |

El color se queda en las tarjetas a proposito. Un control pequeno relleno de color se
lee como una etiqueta, y encima compite con lo que tiene alrededor, que es justo lo
que el boton tiene que ganar. Lo que el patron le presta es el cuerpo: a 44px de alto
un negro plano se lee como un rectangulo, y el gradiente que solo gana profundidad
hacia la esquina se lee como un material.

- El hover **aclara la placa entera** en vez de cambiarle el color. Los tokens
  `button-primary-hover/-active` se quedan fuera: sustituirle el color a un gradiente
  de tres paradas lo convierte en otro material a medio gesto.
- `control` va SIN el texto, al reves que `surface`: en una tarjeta fondo y primer
  plano son el mismo nodo; en el control son dos, porque la placa escala al hover y la
  etiqueta no.
- Apagar un control pide `background-image: none`. El color de deshabilitado es un
  `background-color` y va por DEBAJO del gradiente, asi que sin eso el boton apagado
  sigue pintado.

Lo vigila `__tests__/candy-contract.test.ts`, verificado en rojo: cada familia del
ciclo existe en la hoja y aguanta texto normal en las tres paradas, todas aguantan al
menos texto grande, y —sobre el CSS COMPILADO del mixin— el blanco de la placa aguanta
en sus tres paradas. Ese ultimo salta al aclarar la parada de arriba para que el
gradiente "se note mas": a partir de gray-50 el blanco ya no llega, y el sintoma es una
etiqueta que se lee peor solo en un extremo del boton.

### Cursores

Un solo cursor para todo el sitio, montado una vez en el layout (`layout/CustomCursor`).
Lo que cambia su forma es un **atributo** del elemento que tiene debajo, no el
componente: un bloque de servidor pide su cursor sin cruzar al navegador.

| Atributo | Efecto |
|---|---|
| (ninguno) | `default`: la flecha, que gira hacia donde se mueve y crece sobre `a`, `button` y `[role=button]` |
| `data-cursor="scramble"` | Pastilla con texto que cambia con ScrambleText; se voltea a la izquierda en el borde derecho |
| `data-cursor="drag"` | Disco centrado en el puntero, con dos flechas y la etiqueta del gesto; se aprieta con el boton abajo |
| `data-cursor-text="Ver caso"` | El texto de la variante |
| `data-cursor="default"` | Vuelve a la flecha dentro de un bloque que pida otra |

- Gana el ancestro con `data-cursor` mas cercano. Un valor que no es variante deja la flecha.
- En componentes, `cursorAttributes("scramble", texto)` de `motion/cursor.ts`.
- **`scramble` promete navegacion y `drag` promete un gesto.** La pastilla cuelga a la
  derecha del puntero porque nombra el destino de un enlace; el disco va centrado porque
  ES el agarre de lo que se va a mover, y por eso el borde derecho no lo voltea. En una
  superficie que se arrastra, el disco es la unica pista del gesto para quien usa raton:
  la mano del sistema (`cursor: grab`) se scopea con `:root:not([data-custom-cursor])`
  para no dar dos pistas a la vez.
- El disco deriva su circulo de su lado declarado (`$cursor-disc-size` /
  `$radius-cursor-disc`), no de `$radius-full`: se aprieta al pulsar, y un radio que el
  navegador recorta saltaria en ese gesto. El gate de radios lo vigila.
- **Toma el tema de lo que tiene debajo** con el mismo contrato que la cabecera
  (`data-theme-light` / `data-theme-dark`): se pone la zona de Carbon que toca y sus
  colores son tokens.
- Solo con `(hover: hover) and (pointer: fine)` y sin reduced-motion. Mientras esta a la
  vista marca `<html data-custom-cursor>`, que esconde el del sistema salvo en campos de
  texto.
- **Esconder el del sistema y pintar el propio son el mismo instante**, y para pintarlo
  hace falta saber donde esta el puntero, que solo llega en un evento. El hook apunta la
  posicion desde el mount —la rueda tambien cuenta: trae coordenadas sin mover el raton—
  para que el cambio ocurra en el primer gesto y no en el primero POSTERIOR a que cargue
  gsap. Lo que queda, a proposito: si nadie ha movido el raton ni hecho scroll desde la
  carga, el del sistema sigue ahi, porque esconderlo sin poder dibujar el nuestro deja la
  pantalla sin cursor.
- **Agregar una variante:** su nombre en `CURSOR_VARIANTS`, su capa en `CustomCursor.tsx`,
  su estilo en la hoja (que se ve por `[data-cursor-variant]` en la raiz del componente) y
  su estado en `useCustomCursor`. Una capa con texto solo necesita su
  `[data-cursor-text-target]`: el hook escribe todos a la vez y no sabe cual se ve.

### Motion

**El navbar de la referencia no toca GSAP.** Se comprobo en su fuente: su coreografia
es CSS
puro sobre atributos de estado, y GSAP se reserva para el motion de PAGINA — reveals,
cursor, slider, marquee. Copiar su navbar no necesita una dependencia; ese es el orden
correcto y no al reves.

**Las duraciones y la curva salen de `_brand.scss`, no de Carbon.** El registro de
Carbon es productivo: 70-700ms y cuatro curvas discretas, hechas para que un control
responda sin llamar la atencion. Un panel que se despliega en 240ms no se lee como un
gesto, se lee como un salto.

La escala es de RATIO sobre una base — cuarto, media, una, una y media, doble — y no
una lista de pasos con nombre, porque ese parentesco es lo que permite desfasar dos
gestos y que suenen juntos. Un desfase se escribe como MULTIPLOS de un paso
(`calc($duration-quarter * 3)`), no como sumas: sumando, el tercero deja de leerse como
el tercero y reafinar el ritmo obliga a recalcular cada suma a mano.

**Una curva por ROL, y todas de la marca.** `$ease-default` para los gestos que se
miran, `$ease-natural` para lo que acompana (el brillo del rodado), `$ease-exit` para la
SALIDA, `$ease-click` y `$ease-focus` para la pulsacion y el anillo de los atomos, y
`$ease-follow` para lo que persigue al puntero (cursor, vista previa): se reapunta en
cada movimiento, y una curva que arranca lenta, reapuntada a cada frame, no llega nunca
— el cursor se rompio asi. `$ease-reveal` para el revelado a pantalla completa (la
cortina entre paginas): sale rapida y frena largo, porque la pagina nueva ya espera
detras. Nada fuera de esas siete: tambien los micro-gestos, donde un
hover usa el cuarto de la escala y no el registro productivo de Carbon. Dos curvas para
el mismo rol son dos sensaciones distintas, y eso se nota aunque no se sepa nombrar.

**La salida es mas corta que la entrada, y se escribe en la regla BASE.** Lo que se va
no se mira: mirarlo irse cuesta lo mismo que mirarlo llegar y no dice nada. En CSS el
reparto cae solo — la regla base gobierna el camino de vuelta al estado cerrado y la
regla de estado (`.isOpen`, `[data-open]`) gobierna la ida —, asi que la base lleva
`$ease-exit` y un escalon menos de la escala, y el estado abierto redeclara la suya. No
hace falta un token de duracion nuevo: la escala es de ratio, y lo que abre en `base`
cierra en `half`. Las propiedades que sirven a DOS gestos distintos se quedan fuera del
reparto —el `inset` de la placa de la cabecera, que es a la vez abrir y hacer scroll— y
eso va escrito al lado.

**Toda cola escalonada lleva tope** (`$stagger-cap`), escrito como
`min(indice * paso, tope)`. Un desfase se suma indice a indice: lo que en cinco piezas
es ritmo, en veinte es espera — una etiqueta de catorce letras acababa de rodar 0.94s
despues de entrar el puntero. Pasado el tope, las piezas restantes arrancan juntas.

**Un bucle infinito se puede parar** (`motion/pauseOnIntent.ts`). WCAG 2.2.2 es nivel A
y `prefers-reduced-motion` no lo cubre: el criterio habla de quien NO declaro la
preferencia. El puntero encima o el foco dentro paran el bucle y lo reanudan donde
estaba, nunca lo reinician. Lo que queda fuera —tactil, que no tiene ninguna de las
dos— esta escrito como `HACK:` en ese archivo, con su disparador de subida.

**GSAP usa los mismos tokens, leidos y no copiados.** `_app.scss` publica la escala,
los desfases y la curva de marca como `--pg-duration-*`, `--pg-stagger-*` y
`--pg-ease-default`; `motion/tokens.ts` los lee (`duration("half")`,
`duration("quarter", 3)`, `stagger("slice")`) y `loadMotion()` registra las curvas
como `BRAND_EASE` y `FOLLOW_EASE` con CustomEase. Lo que va atado al scroll o a una velocidad constante usa
`EASE_LINEAR`. Antes cada hook escribia lo suyo: cinco duraciones fuera de la escala
y siete curvas de gsap, incluidos rebotes, junto a una sola de marca.

Lo vigilan tres gates, cada uno verificado en rojo:

- `__tests__/motion-contract.test.ts` — **reduced-motion obligatorio** en toda hoja que
  anime, comprobado sobre el CSS COMPILADO y exigiendo que el bloque ponga
  `transition`/`animation` a `none`. Un `@media` presente pero vacio pasaria una
  comprobacion de presencia sin apagar nada. Se apaga TODO, no se acorta: quien pide
  reduced-motion no esta pidiendo prisa.
- el mismo archivo — **toda duracion de un componente esta en la escala**, leyendo los
  tokens del propio Sass para que la lista no se desincronice cuando la marca sustituya
  los placeholders.
- `tsx-contract.json` → `motion-literal` y `gsap-import` — el mismo gate que en Sass,
  por la otra puerta, sobre `.tsx` **y `.ts`**. Solo miraba `.tsx`, y los hooks son
  `.ts`: los comentarios `conformance-exempt` de la linea de arriba no eximian nada
  porque nada los estaba leyendo. La valvula cuenta solo en la MISMA linea.
- `motion/gsap.test.ts` — la curva de marca queda registrada. Si el registro falla,
  gsap no avisa: cae a su curva por defecto y el sitio se mueve distinto sin un error.

**`loadMotion()` recalcula ScrollTrigger una sola vez para toda la pagina**, cuando
`document.fonts.ready` resuelve: las fuentes son locales con `display: swap`, el texto
cambia de ancho despues del primer pintado y los triggers que midieron antes apuntan a
posiciones que ya no existen. Va tras un `if (document.fonts)`, que ademas de ser de
donde sale el aviso distingue un navegador de jsdom.

Y va en la forma **diferida**, `refresh(true)`. La inmediata recalcula dentro de la
microtarea de la promesa, que cae en cualquier instante —incluido el que un efecto de
React esta usando para crear sus triggers—, y ScrollTrigger recorre ahi su lista sin
defenderse de un hueco: el sintoma era un `fromTo` reventando con "reading 'end'" desde
un hook sin ningun fallo. La diferida lo pasa al ticker de gsap y lo agrupa.

**`ScrollTrigger.config()` no se llama.** Estuvo ahi por `ignoreMobileResize`, que gsap
ya deja en ese mismo valor al iniciarse, asi que no cambiaba nada; lo que si hacia es
perder el handle del intervalo de sincronia de ScrollTrigger —sin `syncInterval`, la
llamada deja `_syncInterval` en `undefined`—, y ese intervalo ya no lo para nadie. Era
el temporizador que despertaba con el entorno de pruebas desmontado.

**Un ScrollTrigger no se cuelga de una linea de tiempo.** Se crea aparte, con la linea
ya poblada y en pausa, y se la arranca desde `onEnter` (`useNumberRoll`); si el gesto es
uno solo, se queda en un tween con sus `scrollTrigger` vars (`useMarquee`). Colgado de
una linea de tiempo, gsap aplaza su primer refresh un tick —la linea puede no estar
poblada— y lo deja en su lista con el final sin calcular; el siguiente trigger que nazca
en ese hueco fuerza ese refresh desde su propio bucle, el refresh acaba en `update()`, y
un `once` que ya quedo atras se mata a si mismo ahi dentro. gsap recorre esa lista sin
defenderse del hueco que deja, asi que con dos muertos en la misma pasada lee fuera del
array: "reading 'end'" desde el `fromTo` de quien acababa de nacer, y la pagina entera
caida. Pasaba con las cuatro cifras de la seccion de cifras y la pagina cargada ya por
debajo de ellas —lo que hace el navegador al recargar—: 4 de 4 recargas.

**Toda seccion entra con el scroll, cabecera y contenido.** `ScrollReveal` es el
estandar: `lines`/`words` para texto, `block` para cajas, `inner` para listas (el
envoltorio no puede ir dentro de un `<ul>`). Una cabecera que entra sobre una lista
que aparece de golpe se lee como un bloque a medio cargar. Los heros de primera
pantalla usan `Reveal` por pasos, y el chrome (barra, cabecera, preloader) su
keyframe con `$duration-base` + `$ease-default`.

Unica exencion de reduced-motion, con el motivo escrito en el propio test:
`preview/preview.scss`, que ES la demo de los tokens de motion — apagarla dejaria un
cuadro quieto que no explica nada.

### Lenguaje visual

Las reglas que no son de un componente sino de todos. Cada una tiene su gate.

- **Lineas** (`line-contract.test.ts`): `$border-subtle` separa, `$border-strong`
  senala (cabecera de tabla, indicador apagado). Nunca los numerados (`-01`): escritos
  a mano salen con el respaldo literal del tema blanco y no re-tematizan.
- **Pesos** (`type-contract.test.ts`): de `$weight-*`, nunca un numero. Se lee el
  fuente, porque `600` y `$weight-semibold` compilan igual.
- **Foco** (`focus-contract.test.ts`): 2px en `$focus` (o `$focus-inverse` sobre
  superficie invertida), por dentro (-2px) en filas y superficies a sangre, por fuera
  (2px) en controles con borde propio, o con `box-shadow` en Button e IconButton.
- **Conmutadores** (`toggle-contract.test.ts`): tema e idioma son hermanos —
  mismo cuerpo, mismo hover que invierte placa E icono. El icono de un control mide
  `$control-icon-size`, uno solo.
- **Hover de una superficie**: el `layer-hover` de SU capa (`-01` sobre `$layer-01`,
  `-02` sobre `$layer-02`). El contextual `$layer-hover` no sirve aqui: sin las clases
  de capa de Carbon vale siempre `-01`, y sobre una superficie `-02` oscurece en vez
  de aclarar en modo oscuro. Los controles llevan el hover de su atomo; los gestos de
  fila (rodado, etiqueta, pista) son de cada organismo, como su motion.
- **Sin caja alta** (`type-contract.test.ts`): ninguna hoja pone mayusculas.
- **Radios por rol**: ver Radios.

### Los deltas que traeran Payload y Resend

Ninguno esta puesto todavia; se anaden en el diff que traiga cada uno, a proposito:

- **`cms/` entra en `importableFrom` de `organisms/`** — hoy la lista es `app/`,
  `organisms/` y `preview/`, asi que el primer renderer de bloques falla el gate hasta
  que alguien declare la frontera.
- **`design-system/` no puede importar `cms/`** — se anade a su `mayNotImport`.
- **`payload-types.ts` a `exemptFiles` de longitud**, como `tokens.generated.ts`.
- **El admin de Payload** (`app/(payload)/`) es cliente entero pero es codigo generado:
  va a `exemptFiles`, no a `clientBoundary.allow`.
- **`budgets` habra que reescribirlo**: el CSS del admin cae en `.next/static` y
  reventaria el limite midiendo algo que ningun visitante del sitio descarga.
- **`emails/` no importa `design-system/`** — el HTML de correo no lee `var(--cds-*)`
  ni hojas externas. Los valores de marca llegan resueltos, generados aparte.

La frontera de cliente se declara **archivo a archivo** en `clientBoundary.allow`,
nunca un directorio en bloque: cada componente que se muda al navegador tiene que ser
una linea visible en el diff. Ayuda que `@carbon/react` ya trae `"use client"` en su
propio barrel — una molecula que solo compone Carbon se queda server component.

## El MCP del CMS

El CMS se puede poblar desde Claude Code o cualquier cliente MCP: `POST /api/mcp`, sobre
el plugin oficial `@payloadcms/plugin-mcp` (misma version pinneada que Payload). Que
expone y con que reglas vive en `src/mcp/`; el programa entero en la rama `context` (`.context/specs/mcp/`).

- **Superficie**: `find/create/update/delete` de `media`, `projects`, `proposals` y
  `team-members`, y
  `find/create/update` de `legal` —sin borrar: un legal borrado es un 404 en una URL
  indexada— (los nombres los pone el plugin: `findProjects`, `createMedia`...), la tool propia
  `pigmento_upload_media` (URL https o base64 → R2, con alt en `es` y `en`) y dos
  resources: `pigmento://cms/guia` (como esta modelado el CMS) y `pigmento://cms/media`
  (reglas de los assets). `users` y la coleccion de keys quedan fuera a proposito.
- **Auth**: una API key creada en `/admin`, grupo **MCP → API Keys**, ligada a tu propio
  usuario. Cada llamada corre como ese usuario con `overrideAccess: false`: lo que el
  panel no deja hacer, el MCP tampoco. Cada key lleva toggles por operacion, tool y
  resource, asi que `delete` se apaga desde el panel sin deploy.
- **Conectar**: `.mcp.json` ya declara el servidor; solo hace falta
  `export PIGMENTO_MCP_KEY=<la key>` antes de abrir Claude Code en este repo. A mano:
  `claude mcp add --transport http pigmento-cms http://localhost:3000/api/mcp --header "Authorization: Bearer <key>"`.
- **Claude web** (claude.ai → Conectores → personalizado) solo acepta una URL, sin headers:
  la key va en la query, `https://<host>/api/mcp?key=<key>`. Es una key APARTE, solo para
  el chat, con los toggles que el chat necesite: un secreto en la URL puede quedar en logs
  y en el historial, y asi se revoca desde el panel sin tocar la de Claude Code. Sin `key`
  en la query el plugin lee `Authorization` como siempre.
- **Verificar**: `MCP_API_KEY=<key> node scripts/mcp-oraculo.mjs` contra `pnpm dev`
  (o `MCP_URL=...` contra otro). Compara la superficie con `scripts/mcp/tools.baseline.json`
  y hace el round-trip de un PNG: subida a R2, alt en ingles, borrado. Sale con 2 sin
  key. Si la superficie cambia a proposito: `--capturar` y subir `SERVER_INFO.version`.
- **Dos reglas duras**, con gate cada una en `payload-contract.json › mcp`: toda
  llamada a la Local API en `mcp/` lleva `overrideAccess: false`; y las tools
  `experimental` del plugin no se encienden — escriben archivos de coleccion y editan
  `payload.config.ts` en disco, un agente reescribiendo el repo por un canal sin diff.
- Una colección o global nuevo se añade a `MCP_COLLECTIONS` en su propio diff. Cada
  tool o resource propio añade un checkbox a la coleccion de keys: `migrate:create`.

## `/ds` es herramienta de desarrollo

La pagina de preview no es una pagina del sitio. Queda **exenta de i18n** (decision de
Karen) y no se amplia con previews de cada componente. Del gate de tokens no se exenta.

Los nombres de estilos y espaciados se **generan** desde los mapas de Carbon
(`scripts/generate-preview-tokens.mjs`), no se escriben a mano. Tras subir Carbon:
`pnpm gen:tokens`.

## Como se verifica

Un solo entrypoint: **`./scripts/gates.sh`**. Cinco gates, y falla el conjunto si
falla uno.

| Gate | Que | Por que ahi |
| --- | --- | --- |
| 1 build | `pnpm build` | va primero porque `budgets` mide sobre `.next/`; sin build no mide, solo avisa |
| 2 estatico | secretos + `pnpm lint` | ESLint es quien entiende AST: hooks y core-web-vitals |
| 3 contrato | `node scripts/conformance.mjs` | las reglas de la casa |
| 4 payload | `node scripts/payload-build-check.mjs` | mide artefactos del build: tipos, importMap y migraciones al dia |
| 5 tests | `pnpm test` | contrato del tema y de las fuentes, sobre el Sass real |

El contrato del gate 3 **es data**: las reglas viven en `conformance/*.json` y el
runner es tonto. Relajar una ley obliga a editar ese directorio, y eso se ve en el
diff; un literal enterrado en un `.scss` no se ve. Siete secciones, ejecutables por
separado con `pnpm conformance <seccion>`:

- `style` / `tsx` — cero literales de color, spacing, tipografia y motion.
- `react` — `any`, `console`, `React.FC`, `dangerouslySetInnerHTML`; que
  `'use client'` sea la primera sentencia; que la frontera de cliente este declarada;
  que el `export default` este en los archivos de ruta y solo ahi.
- `structure` — cada entry de Sass carga `carbon-config`; las clases usadas fuera de
  `preview/` estan en `_app.scss`.
- `budgets` — peso del CSS **y del JS** que viajan al navegador.
- `payload` — la frontera con el CMS: ningun secreto literal, lo generado sigue
  generado, `payload-types` solo en `cms/`, el panel fuera del proxy de idioma, las
  dos listas de locales en sintonia, y **cada lectura de la Local API con lo que su
  coleccion exige** — `overrideAccess: false` por defecto; en `proposals`, que es
  privada con pagina publica anonima, el filtro por token y el `limit: 1`.
- `modularity` — longitud (400 aviso, 800 tope) y grafo de imports: el DS no depende
  de `app/`, `preview/` solo lo importa `/ds`, `tokens.generated` solo `preview/`, y
  el modelo atomico va en un solo sentido — `layout/` no conoce a nadie, `atoms/` no
  sube a `molecules/`, `molecules/` no sube a `organisms/`, y un organismo solo lo
  monta una ruta.

**Las reglas de hooks no estan en el contrato** y no se van a meter: necesitan AST y
ya las cubre `eslint-config-next/core-web-vitals` en el gate 2. Un gate de regex que
finge entender scope cierra en verde sin cubrir la forma real del codigo.

Valvulas, en orden de menos a mas grueso: `// conformance-exempt: <por que>` en la
linea, `exemptFiles` en el contrato, `baseline` para deuda medida. Ninguna cuenta sin
el motivo escrito. **El baseline de este repo esta vacio a proposito**: el proyecto
nacio sin deuda, asi que anadir una entrada para hacer pasar un cambio propio es una
decision consciente y visible en el diff.

Regla para reglas nuevas: **se verifica en ROJO reintroduciendo su bug**, y en verde
al quitarlo. Un gate que no falla contra su bug conocido no es un gate.

## Comandos

```bash
pnpm dev              # localhost:3000 · el preview del DS en /ds
pnpm test             # contrato del tema y de las fuentes
pnpm build            # Turbopack
pnpm lint
pnpm conformance      # el contrato entero (o una seccion: style|tsx|react|structure|modularity|budgets)
pnpm gen:tokens       # regenera la lista de tokens del preview desde Carbon
./scripts/gates.sh    # compliance completo: los cuatro gates
```

## Cosas del stack que sorprenden

- **`proxy.ts`, no `middleware.ts`** — Next 16 lo renombro.
- **`.npmrc` hoistea `@carbon/*` y `@ibm/*`**: Sass no resuelve el arbol anidado de
  pnpm, y `@carbon/react` hace `@forward '@carbon/styles'`.
- **Plex entra por `next/font`, no por Carbon.** Su `$font-path` es `~@ibm/plex`: el
  prefijo tilde es de webpack, y aun quitandolo, `resolve-url-loader` reescribe el
  `url()` relativo al `.scss` de origen dentro de `node_modules` y lo rompe igual.
- **Los `postinstall` de `@carbon/*` y `@ibm/*` estan bloqueados a proposito** en
  `pnpm-workspace.yaml`: son telemetria de IBM.
- **`AGENTS.md` lo regenera `next dev`.** No editarlo a mano; las reglas del proyecto
  van en este archivo.
