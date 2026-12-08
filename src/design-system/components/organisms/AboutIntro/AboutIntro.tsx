import type { CycledCandyFamily } from "../../../theme/candy";
import { Heading } from "../../atoms/Heading/Heading";
import { SectionChip } from "../../atoms/SectionChip/SectionChip";
import { Subheading } from "../../atoms/Subheading/Subheading";
import { ScrollHighlight } from "../../layout/ScrollHighlight/ScrollHighlight";
import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import styles from "./AboutIntro.module.scss";

/**
 * La apertura de Nosotros con la cabecera de la home (Services, ValueStack): chip,
 * titular con resalte y entradilla, al centro. Debajo, los cuatro parrafos del cliente
 * en la reticula de la medida, entre filetes como el texto de las tarjetas.
 *
 * Antes era un titular a la izquierda sobre cuatro columnas de cuerpo sin jerarquia:
 * la unica pagina del sitio que no abria como las demas.
 */
export interface AboutIntroProps {
  label?: string;
  title: string;
  /** La entradilla bajo el titular, en el tono secundario. */
  subtitle: string;
  /** El trozo del titular que se resalta con el scroll, como en el resto de secciones. */
  titleHighlight?: string;
  highlightFamily?: CycledCandyFamily;
  paragraphs: readonly string[];
  titleId?: string;
}

export function AboutIntro({ label, title, subtitle, titleHighlight, highlightFamily, paragraphs, titleId }: AboutIntroProps) {
  return (
    <div className={styles.root}>
      <header className={styles.header}>
        {label ? (
          <ScrollReveal by="block">
            <SectionChip>{label}</SectionChip>
          </ScrollReveal>
        ) : null}

        <div className={styles.title}>
          <ScrollHighlight>
            <ScrollReveal by="lines">
              <Heading level={1} size="heading" id={titleId} highlight={titleHighlight} highlightFamily={highlightFamily}>
                {title}
              </Heading>
            </ScrollReveal>
          </ScrollHighlight>
        </div>

        <div className={styles.intro}>
          <ScrollReveal by="lines">
            <Subheading size="lead">{subtitle}</Subheading>
          </ScrollReveal>
        </div>
      </header>

      <ScrollReveal by="block">
        <div className={styles.columns}>
          {paragraphs.map((text) => (
            <p key={text} className={styles.text}>
              {text}
            </p>
          ))}
        </div>
      </ScrollReveal>
    </div>
  );
}
