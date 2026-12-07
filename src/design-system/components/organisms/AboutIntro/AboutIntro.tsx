import type { CycledCandyFamily } from "../../../theme/candy";
import { withHighlight } from "../../atoms/Heading/Heading";
import { ScrollHighlight } from "../../layout/ScrollHighlight/ScrollHighlight";
import styles from "./AboutIntro.module.scss";

/**
 * La apertura de About: el titular en dos tonos —la segunda linea en gris— y las
 * columnas de parrafo bajo el, una por parrafo en la reticula de cuatro.
 */
export interface AboutIntroProps {
  title: string;
  /** La segunda linea, en el tono secundario. */
  subtitle: string;
  /** El trozo del titular que se resalta con el scroll, como en el resto de secciones. */
  titleHighlight?: string;
  highlightFamily?: CycledCandyFamily;
  paragraphs: readonly string[];
  titleId?: string;
}

export function AboutIntro({ title, subtitle, titleHighlight, highlightFamily, paragraphs, titleId }: AboutIntroProps) {
  return (
    <div className={styles.root}>
      <ScrollHighlight>
        <h1 id={titleId} className={styles.title}>
          <span>{withHighlight(title, titleHighlight, highlightFamily)}</span>
          <span className={styles.subtitle}>{subtitle}</span>
        </h1>
      </ScrollHighlight>
      <div className={styles.columns}>
        {paragraphs.map((text) => (
          <p key={text} className={styles.text}>
            {text}
          </p>
        ))}
      </div>
    </div>
  );
}
