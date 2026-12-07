import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import { FooterDirectory, type FooterDirectoryProps } from "../../molecules/FooterDirectory/FooterDirectory";
import type { NavLinkItem } from "../../molecules/NavLinkList/NavLinkList";
import { themeZoneClass } from "../../../theme/zone";
import styles from "./SiteFooter.module.scss";

/**
 * El pie del sitio sobre el de armory.framer (extract del 2026-12-07): oscuro en los
 * dos modos, el DIRECTORIO en columnas iguales con filetes —marca, mapa, redes y
 * legales—, debajo el nombre a sangre como su wordmark y, al pie de todo, la firma y
 * la vuelta arriba.
 *
 * El nombre es el cierre de la pagina; la firma va despues porque es letra pequena,
 * como alla el copyright centrado bajo el wordmark.
 *
 * Oscuro FIJO y no por modo: el pie cierra la pagina, y con el tema claro se fundia
 * con la tira de logos de encima sin que se supiera donde acababa una y empezaba el
 * otro. La zona es la de Carbon (`cds--g100`), asi que los tokens del interior
 * resuelven solos en su paleta.
 *
 * Va montado por el layout y NO dentro de un Section: un <footer> dentro de <section>
 * deja de ser el landmark contentinfo.
 *
 * Server component entero; lo que cruza es NavLinkList, que ya cruzaba por su rodado.
 *
 * Props serializables: un bloque de Payload lo alimenta 1:1.
 */
export interface SiteFooterProps {
  /** El mapa del sitio con la marca, las redes y los legales. */
  directory: FooterDirectoryProps;
  /** La linea grande: el destino al que apunta el nombre. */
  handle: NavLinkItem;
  /** Ya compuesta y traducida: "© 2026 Pigmento Studio. Todos los derechos reservados." */
  copyright: string;
  /** La etiqueta visible de la vuelta arriba. */
  backToTop: string;
}

export function SiteFooter({ directory, handle, copyright, backToTop }: SiteFooterProps) {
  return (
    <footer className={`${styles.root} ${themeZoneClass("g100")}`}>
      {/* El directorio entra por bloque y no por lineas: sus columnas son listas de
          enlaces que ya parten su texto para rodarlo. */}
      <div className={styles.measure}>
        <ScrollReveal by="block">
          <FooterDirectory {...directory} />
        </ScrollReveal>
      </div>

      {/* La linea grande entra SIN gesto: es el cierre, no el remate de una entrada. */}
      <p className={styles.line}>
        <a
          className={styles.word}
          href={handle.href}
          aria-label={handle.name}
          target={handle.external ? "_blank" : undefined}
          // noreferrer va con noopener y no en su lugar: el segundo cierra el
          // acceso a window.opener y el primero ademas no filtra de donde viene la
          // visita.
          rel={handle.external ? "noopener noreferrer" : undefined}
        >
          {handle.label}
        </a>
      </p>

      {/* Sin gesto de entrada: es lo ultimo de la pagina y un revelado atado al
          scroll nunca llega a dispararse donde ya no se puede bajar mas. */}
      <div className={`${styles.measure} ${styles.close}`}>
        <p className={styles.copyright}>{copyright}</p>
        {/* `#top` lo entiende el navegador sin ningun elemento con ese id: la vuelta
            arriba funciona aunque el JS falle. */}
        <a className={styles.top} href="#top">
          {backToTop}
        </a>
      </div>
    </footer>
  );
}
