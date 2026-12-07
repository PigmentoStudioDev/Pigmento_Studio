import styles from "./SlideLabel.module.scss";

/**
 * El texto de un enlace que sube y deja paso a su copia al pasar el puntero, como los
 * enlaces de obscurastudio.webflow.io (setupSlideUpHover). Va DENTRO del enlace: el
 * gesto lo dispara el hover del `a` que lo envuelve, y la copia no se anuncia.
 */
export interface SlideLabelProps {
  text: string;
}

export function SlideLabel({ text }: SlideLabelProps) {
  return (
    <span className={styles.root}>
      <span className={styles.text}>{text}</span>
      <span className={styles.clone} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
