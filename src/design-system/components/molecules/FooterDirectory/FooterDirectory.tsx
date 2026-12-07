import { Link } from "@/i18n/navigation";
import { NavLinkList, type NavLinkItem } from "../NavLinkList/NavLinkList";
import styles from "./FooterDirectory.module.scss";

/**
 * El directorio del pie: la parte CONVENCIONAL de un footer, que es la que faltaba.
 *
 * El pie del sitio es una declaracion —una linea a sangre con el nombre— y eso esta
 * bien como remate, pero no hace el trabajo de un pie: quien llega al final de una
 * pagina sin encontrar lo que buscaba espera ahi el mapa entero del sitio, lo legal y
 * quien firma. Dos filas de cuatro atajos no son un mapa.
 *
 * Va ENCIMA de la linea grande, no debajo: el nombre cierra la pagina. La firma y la
 * vuelta arriba ya no viven aqui: van debajo del nombre, como en armory.framer.
 *
 * Columnas iguales separadas por filetes, como el pie de armory.framer (extract del
 * 2026-12-07): la marca con su frase y, a su lado, un grupo de enlaces por columna.
 *
 * **El titulo de cada columna es un encabezado de verdad** (`h2`) y la lista va
 * nombrada por el: asi quien navega por encabezados encuentra el mapa del sitio sin
 * tener que leerlo entero, que es justo para lo que baja hasta aqui.
 *
 * Props serializables: cada columna es titulo mas enlaces, que es 1:1 lo que guardaria
 * un array de una global de pie en Payload.
 */
export interface FooterColumn {
  title: string;
  links: NavLinkItem[];
}

export interface FooterDirectoryProps {
  /** El nombre que firma, con la frase corta de debajo. */
  brand: string;
  /** A donde lleva la firma: la home, como el logo de la cabecera. */
  homeHref: string;
  tagline: string;
  columns: FooterColumn[];
}

export function FooterDirectory({
  brand,
  homeHref,
  tagline,
  columns,
}: FooterDirectoryProps) {
  return (
    <div className={styles.root}>
      <div className={styles.grid}>
        <div className={styles.brand}>
          <p className={styles.name}>
            <Link href={homeHref} className={styles.home}>
              {brand}
            </Link>
          </p>
          <p className={styles.tagline}>{tagline}</p>
        </div>

        {columns.map((column, index) => {
          /**
           * El id sale de la POSICION y no del titulo. Un id derivado del texto tiene
           * que limpiar acentos para ser un id valido, y entonces "Diseño" y "Diseno"
           * dan el mismo: dos grupos con el mismo nombre accesible y uno de los dos
           * apuntando al titulo del otro. La posicion no puede colisionar.
           */
          const titleId = `pie-columna-${index}`;

          return (
            <nav className={styles.column} key={column.title} aria-labelledby={titleId}>
              <h2 className={styles.columnTitle} id={titleId}>
                {column.title}
              </h2>
              <NavLinkList direction="column" size="small" items={column.links} />
            </nav>
          );
        })}
      </div>

    </div>
  );
}

