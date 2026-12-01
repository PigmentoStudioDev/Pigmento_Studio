/**
 * pigmento://cms/guia — como esta modelado el CMS, en una pagina.
 *
 * Se escribe a mano y no se lee del CMS porque el CMS no tiene un documento que
 * lo diga: el criterio vive en CLAUDE.md y en cada coleccion. Lo que un campo
 * SIGNIFICA no cabe en su tipo, y es lo que un modelo necesita antes de escribir.
 */
export const GUIA_URI = 'pigmento://cms/guia';

export const guia = `# Como esta modelado el CMS de Pigmento

## Idiomas
- Dos locales: \`es\` (por defecto) y \`en\`, con fallback al español.
- Los campos de texto que se leen (\`title\`, \`summary\`, \`alt\`, los textos de una
  propuesta) se localizan: se escriben una vez por locale, pasando \`locale\` en la tool.
- \`slug\` NO se localiza: una direccion es una direccion. Es unico e indexado.

## Colecciones
### media
Los archivos que el sitio pinta, servidos desde R2 bajo el prefijo \`pigmento/media\`.
Payload guarda \`width\` y \`height\` y el sitio los usa para reservar el hueco. El
archivo entra por la tool de subida; crear un \`media\` por JSON solo registra
metadatos. Reglas de los assets: \`pigmento://cms/media\`.

### projects — el portfolio
- \`title\` (localizado, obligatorio), \`slug\` (unico), \`client\`, \`year\`,
  \`discipline\` (branding | web | motion | marketing), \`summary\` (localizado, texto plano:
  los organismos reciben cadenas, no rich text).
- \`discipline\` es UNA, la principal: la etiqueta que pinta cada fila del sitio.
  \`categories\` son TODAS las que se trabajaron, de una lista cerrada: branding |
  packaging | motion | web | ecommerce | producto (UX/UI) | marketing | redes. Motion
  cubre motion branding y motion graphics; ecommerce, diseno y desarrollo de tienda.
  No se localizan: se guarda la clave y el sitio traduce la etiqueta.
- \`cover\` (obligatorio) y \`gallery[].image\` son ids de \`media\`.
- \`featured\`: aparece en el escaparate del menu y en el manifiesto.
- \`order\`: menor primero; empata por fecha de creacion.
- Tiene borradores (\`_status\`: draft | published). El sitio solo pinta lo publicado.
  Crea con \`draft: true\` y deja que la persona publique.

### team-members — el equipo
- \`name\` (obligatorio, NO se localiza: un nombre no se traduce), \`role\` y \`bio\`
  (localizados, texto plano), \`photo\` (obligatorio, id de \`media\`, retrato vertical).
- \`group\`: direccion | diseno | desarrollo | estrategia. Es lo que filtran las pastillas
  de la franja; solo aparecen las pastillas de grupos con alguien publicado.
- \`links[]\`: \`network\` (linkedin | instagram | behance | x | web) y \`url\`, solo https.
- \`order\`: menor primero. Tiene borradores y el sitio solo pinta lo publicado: publicar
  a una persona es decision de esa persona, no se publica sin confirmarlo.
- Sin nadie publicado, la seccion del equipo no se pinta.

### Capitulos de un caso (projects.chapters) — escribir con pigmento_set_chapters_locale
- \`chapters\` es un ARRAY NO localizado: cada capitulo tiene \`key\` (introduccion | desarrollo
  | resultado), y \`title\` y los \`paragraphs[].text\` se localizan.
- NO se escriben con \`updateProjects\`: el plugin rechaza el \`id\` de cada fila y, sin el, el
  texto del otro idioma se pierde. Se escriben con \`pigmento_set_chapters_locale\`, UN idioma
  por llamada. Pasa \`slug\`, \`locale\` y los capitulos completos en orden.
- Si el caso ya tiene capitulos, manda la misma estructura: las mismas claves y el mismo
  numero de parrafos por capitulo. Si el otro idioma ya tiene texto y la estructura cambia, la
  tool rechaza la llamada: cambiarla borraria ese texto.
- Sin \`publish\` el cambio queda como borrador; con \`publish: true\` se publica el caso.

### proposals — cotizaciones privadas
- Contenido no publico. Su URL publica lleva un \`accessToken\` que acuña el SERVIDOR al
  crear: no lo mandes ni lo inventes; lo que mandes se ignora.
- Nace con \`status: borrador\`; cambiar el estado es decision de la persona.
- Dinero en centavos enteros en campos \`*Cents\` (\`amountCents\`, \`amountMaxCents\`), con
  \`currency\` MXN | USD. Nunca decimales.
- La comparativa se apoya en \`criteria\` (declarados una vez) y \`packages[].values\`
  (un valor por criterio, en el mismo orden). Al guardar, el servidor alinea la matriz
  y acuña las claves de \`findings\`: no las escribas.
- \`notes\` es interno y nunca llega a la pagina.

### legal — los textos legales
- Una entrada por documento: aviso de privacidad, terminos, cookies. \`slug\` unico y NO
  localizado; \`title\`, \`intro\` y \`tocTitle\` si se localizan.
- \`effectiveDate\` es desde cuando rige esta version, y va arriba del documento.
- El cuerpo es \`sections\`, una LISTA, no un bloque de texto: la pagina lleva un indice al
  lado y ese indice sale de aqui. Cada seccion tiene \`heading\`, \`level\` (2 seccion, 3
  subseccion), \`body\` con un parrafo por bloque separados por linea en blanco, y \`items\`
  para una lista opcional.
- \`anchor\` lo acuña el SERVIDOR desde el encabezado al CREAR: no lo escribas, y lo que
  mandes ahi se sanea igual, asi que no sirve para meter nada.
- Al ACTUALIZAR, devuelve en cada seccion el \`anchor\` tal cual lo leiste. Una fila que
  llega sin el se trata como nueva y su ancla se recalcula desde el encabezado nuevo, lo
  que rompe un enlace que puede estar pegado en un correo. No es un capricho: estas tools
  no admiten el \`id\` de una fila, asi que el ancla es lo unico que la identifica.
- Tiene borradores y no se puede borrar por aqui. Publicar un legal es decision de la
  persona.

### services — las paginas de servicio
- Cuatro documentos, uno por \`slug\` (branding | motion | marketing | web). El slug es unico y no
  se traduce. No hay borrado por MCP: una pagina indexada no se quita desde aqui.
- Los textos se localizan (\`title\`, \`description\`, \`hero.title\`, parrafos, preguntas...). Cada
  lista de parrafos es una lista de filas \`{ text }\`; las preguntas y las fases son filas con
  sus campos.
- Crea en \`es\` con \`draft: true\` y deja que la persona publique. Para el otro idioma usa
  \`pigmento_set_service_locale\`: manda la pagina completa en plano y conserva los ids de las filas.
- Si la pagina ya tiene listas, manda el mismo numero de filas en el mismo orden. Si el otro idioma
  ya tiene texto y el numero cambia, la tool rechaza la llamada (\`structure_mismatch\`).
- Las secciones opcionales (filosofia, forma de trabajar, tecnologia, casos, cierre) se pintan solo
  si traen titulo. Sin \`publish\` el cambio queda como borrador.

## Lo que no existe
- Usuarios: se dan de alta en el panel, no por aqui.
- Globals de navegacion y pie: todavia no estan en el CMS.
- Rich text: ningun campo lo lleva; los parrafos van en \`textarea\`, separados por
  linea en blanco.
`;
