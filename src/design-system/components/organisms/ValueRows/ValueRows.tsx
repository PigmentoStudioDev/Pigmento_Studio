"use client";

import { Link } from "@/i18n/navigation";
import { useWorkCases } from "../../../motion/useWorkCases";
import { Icon } from "../../atoms/Icon/Icon";
import { SlideLabel } from "../../molecules/SlideLabel/SlideLabel";
import styles from "./ValueRows.module.scss";

/**
 * Como trabaja el estudio, en filas separadas por un filete como el "Latest" de
 * sylvain.co (2026-12-07): indice y titulo a la izquierda, el texto en la columna
 * derecha de la rejilla de Trabajo destacado. Sustituye a la rueda de tarjetas, que
 * hablaba otro idioma (giro, radio 16, centrado) y ocupaba 860px para cinco frases.
 *
 * La cabecera es la linea de las secciones de encima, y la entrada del texto la misma.
 */
export interface ValueRow {
  title: string;
  text: string;
}

export interface ValueRowsProps {
  title: string;
  values: ValueRow[];
  cta: { label: string; href: string };
  titleId?: string;
}

export function ValueRows({ title, values, cta, titleId }: ValueRowsProps) {
  const rootRef = useWorkCases<HTMLDivElement>({ columnLead: false });

  if (values.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.sectionLine}>
        <h2 id={titleId} className={styles.sectionTitle}>
          {title}
        </h2>
        <Link className={styles.link} href={cta.href}>
          <SlideLabel text={cta.label} />
          <span className={styles.linkIcon} aria-hidden="true">
            <Icon name="arrow-right" />
          </span>
        </Link>
      </div>

      <ol className={styles.list}>
        {values.map((value, index) => (
          <li key={value.title} className={styles.row} data-case-card="">
            <div className={styles.line} data-case-line="">
              <div className={styles.head}>
                <span className={styles.index}>[{String(index + 1).padStart(2, "0")}]</span>
                <h3 className={styles.name}>{value.title}</h3>
              </div>
              <p className={styles.text}>{value.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
