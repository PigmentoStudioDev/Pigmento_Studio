import { Link } from "@/i18n/navigation";
import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import styles from "./ClientList.module.scss";

/**
 * Las marcas con las que trabaja el estudio, en lista tipografica: nombre a la
 * izquierda, disciplina a la derecha y un filete entre filas. Sin logos ni tarjetas;
 * el nombre es lo unico que se lee, como en la lista de clientes de Gareis.
 *
 * Cada fila lleva al caso del cliente.
 */
export interface ClientListItem {
  name: string;
  /** Ya traducida: "Branding". Opcional: un cliente sin disciplina publicada sale solo con nombre. */
  discipline?: string;
  href: string;
}

export interface ClientListProps {
  items: readonly ClientListItem[];
}

export function ClientList({ items }: ClientListProps) {
  if (items.length === 0) return null;

  return (
    <ScrollReveal by="block" inner>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.name} className={styles.item}>
            <Link className={styles.row} href={item.href}>
              <span className={styles.name}>{item.name}</span>
              {item.discipline ? <span className={styles.discipline}>{item.discipline}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </ScrollReveal>
  );
}
