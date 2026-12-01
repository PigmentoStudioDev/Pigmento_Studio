import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import styles from "./AboutIntro.module.scss";

/**
 * La apertura de About: el titular a escala de cartel y, al lado, la frase que lo
 * explica. Sin parrafos: el texto del estudio entra en el manifiesto, mas abajo.
 */
export interface AboutIntroProps {
  title: string;
  subtitle: string;
  titleId?: string;
}

export function AboutIntro({ title, subtitle, titleId }: AboutIntroProps) {
  return (
    <div className={styles.root}>
      <ScrollReveal by="lines">
        <h1 id={titleId} className={styles.title}>
          {title}
        </h1>
      </ScrollReveal>
      <ScrollReveal by="block">
        <p className={styles.subtitle}>{subtitle}</p>
      </ScrollReveal>
    </div>
  );
}
