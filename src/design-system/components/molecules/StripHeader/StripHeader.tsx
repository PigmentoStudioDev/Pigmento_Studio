import type { CycledCandyFamily } from "../../../theme/candy";
import { Heading, type HeadingLevel } from "../../atoms/Heading/Heading";
import { ScrollHighlight } from "../../layout/ScrollHighlight/ScrollHighlight";
import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import { SectionHead } from "../../layout/SectionHead/SectionHead";
import { Prose } from "../../atoms/Prose/Prose";
import styles from "./StripHeader.module.scss";

/**
 * La cabecera de un bloque de pagina: el titular, una etiqueta y la entradilla.
 *
 * Se saca a una pieza propia en cuanto tuvo el segundo consumidor. La banda de dos
 * columnas con el hueco central vacio no es una casualidad de un bloque — es como
 * empiezan todos los de esta pagina — y mantenida dos veces se separa a la tercera
 * edicion: primero el filete, luego el aire, y acaban pareciendose sin ser iguales.
 *
 * El hueco de la izquierda esta vacio a proposito: es lo que hace que el ojo baje del
 * titular a lo que viene sin tropezar con un parrafo por el camino.
 *
 * **`align="center"` apila los tres al medio.** No es una preferencia: lo pide el
 * bloque que tiene debajo. Una cabecera partida en dos columnas entrega a una lista o
 * a una rejilla que empieza por la izquierda; sobre una corona de tarjetas, que es
 * simetrica y nace del centro, la misma cabecera deja el titular en una esquina y la
 * entradilla en la otra, apuntando a un eje que abajo no existe.
 *
 * Los tres textos entran por scroll y no todos igual: el titular y la entradilla por
 * LINEAS —el gesto de leer— y el rotulo por PALABRAS. La diferencia no es decorativa:
 * el rotulo son dos o tres palabras en una sola linea, y un revelado por lineas sobre
 * una sola linea es un bloque que sube. Partido por palabras se lee como lo que es,
 * una etiqueta que se escribe sola.
 *
 * Sigue siendo server component: lo que cruza al navegador es el envoltorio del gesto,
 * una vez, no este componente ni su contenido.
 */
export interface StripHeaderProps {
  title: string;
  /**
   * La etiqueta corta de la columna izquierda, en la voz de metadato del sitio.
   * Opcional: centrada sobre un titular que ya nombra el bloque, sobraba.
   */
  label?: string;
  /**
   * El parrafo que presenta el bloque. Opcional: un bloque cuyo titular ya dice lo que
   * hay debajo no necesita una segunda frase que lo repita.
   */
  intro?: string;
  /**
   * Ancla del titular. `Section labelledBy` lo necesita para convertir su <section>
   * en un landmark con nombre, y sin un id en el titular esa prop no tiene a quien
   * apuntar.
   */
  titleId?: string;
  /** El trozo del titular que se resalta con el scroll. */
  titleHighlight?: string;
  /** De que familia candy es ese resalte. Sin valor, el azul del tema. */
  highlightFamily?: CycledCandyFamily;
  /**
   * El resalte se rellena con el scroll. Sin la bandera llega ya puesto: un estudio
   * tiene UN momento atado al scroll por pagina, y con todos los titulares rellenandose
   * igual ninguno destacaba. Lo pide la llamada final.
   */
  highlightOnScroll?: boolean;
  /**
   * Como se reparte. `split` —el de siempre— deja el titular a la izquierda y la
   * entradilla en la columna derecha; `center` apila los tres al medio, para los
   * bloques que debajo son simetricos.
   */
  align?: "split" | "center";
  /**
   * La cabecera de la pagina About: filete y el titulo como etiqueta, sin titular grande
   * ni resalte. Mantiene el titulo en el DOM como h2 para el landmark.
   */
  quiet?: boolean;
  /** El hueco del titular en el esquema. Solo cambia cuando el bloque ES la pagina. */
  titleLevel?: HeadingLevel;
}

export function StripHeader({
  title,
  label,
  intro,
  titleId,
  titleHighlight,
  highlightFamily,
  highlightOnScroll = false,
  align = "split",
  quiet = false,
  titleLevel = 2,
}: StripHeaderProps) {
  if (quiet) {
    return (
      <div>
        <SectionHead label={title} id={titleId} />
        {intro ? (
          <div className={styles.quietIntro}>
            <ScrollReveal inner>
              <div className={styles.introGroup}>
              <Prose text={intro} className={styles.intro} />
            </div>
            </ScrollReveal>
          </div>
        ) : null}
      </div>
    );
  }

  const centered = align === "center";
  const heading = (
    <ScrollReveal>
      <Heading level={titleLevel} size="heading" id={titleId} highlight={titleHighlight} highlightFamily={highlightFamily}>
        {title}
      </Heading>
    </ScrollReveal>
  );

  return (
    <div className={centered ? styles.centered : undefined}>
      {highlightOnScroll ? <ScrollHighlight>{heading}</ScrollHighlight> : <div className={styles.settled}>{heading}</div>}

      <div className={styles.band}>
        {label ? (
          <ScrollReveal by="words">
            <p className={styles.label}>{label}</p>
          </ScrollReveal>
        ) : null}

        {intro ? (
          <ScrollReveal inner>
            <div className={styles.introGroup}>
              <Prose text={intro} className={styles.intro} />
            </div>
          </ScrollReveal>
        ) : null}
      </div>
    </div>
  );
}
