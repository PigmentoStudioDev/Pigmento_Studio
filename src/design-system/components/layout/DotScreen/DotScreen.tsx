import styles from "./DotScreen.module.scss";

/**
 * La pantalla de puntos sobre toda la ventana, calcada de thelonelypixel.co.uk (.crt):
 * un punto de 1px cada 4px, fijo, encima de todo y sin puntero. Es lo que hace que
 * ninguna banda se lea como un plano solido. Se monta una vez en el layout.
 */
export function DotScreen() {
  return <div aria-hidden="true" className={styles.root} />;
}
