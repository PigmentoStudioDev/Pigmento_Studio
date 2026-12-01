import { Link } from "@/i18n/navigation";
import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import styles from "./AboutClose.module.scss";

/**
 * El cierre de About: una frase y un enlace a contacto. Sin formulario: la pagina de
 * contacto ya lo tiene, y repetirlo aqui duplicaria el mismo gesto.
 */
export interface AboutCloseProps {
  text: string;
  linkLabel: string;
  href: string;
  titleId?: string;
}

export function AboutClose({ text, linkLabel, href, titleId }: AboutCloseProps) {
  return (
    <div className={styles.root}>
      <ScrollReveal by="lines">
        <p id={titleId} className={styles.text}>
          {text}
        </p>
      </ScrollReveal>
      <ScrollReveal by="block">
        <Link className={styles.link} href={href}>
          {linkLabel} →
        </Link>
      </ScrollReveal>
    </div>
  );
}
