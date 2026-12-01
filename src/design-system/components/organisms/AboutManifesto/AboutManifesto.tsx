import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import styles from "./AboutManifesto.module.scss";

/**
 * El manifiesto de About, en la composicion de la referencia de Obscura: el primer
 * parrafo es la declaracion a escala de titular y el resto baja a una columna estrecha
 * de cuerpo pequeno, con una etiqueta de numero que dice de que se trata.
 */
export interface AboutManifestoProps {
  /** La declaracion: el primer parrafo del estudio. */
  statement: string;
  /** Etiqueta de la columna de abajo: "01 — El estudio". */
  label: string;
  /** Los parrafos que siguen a la declaracion. */
  paragraphs: readonly string[];
}

export function AboutManifesto({ statement, label, paragraphs }: AboutManifestoProps) {
  return (
    <div className={styles.root}>
      <ScrollReveal by="lines">
        <p className={styles.statement}>{statement}</p>
      </ScrollReveal>
      <div className={styles.columns}>
        <ScrollReveal by="block">
          <p className={styles.label}>{label}</p>
        </ScrollReveal>
        <ScrollReveal by="block" inner>
          <div className={styles.body}>
            {paragraphs.map((text) => (
              <p key={text} className={styles.text}>
                {text}
              </p>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
