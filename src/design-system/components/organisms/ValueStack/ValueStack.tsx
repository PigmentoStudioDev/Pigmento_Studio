"use client";

import { Link } from "@/i18n/navigation";
import { useWorkCases } from "../../../motion/useWorkCases";
import { Icon } from "../../atoms/Icon/Icon";
import { SlideLabel } from "../../molecules/SlideLabel/SlideLabel";
import styles from "./ValueStack.module.scss";

/**
 * Como trabaja el estudio, en las tarjetas apiladas de thelonelypixel.co.uk/pricing
 * (extract del 2026-12-07, reglas del mirror): cada tarjeta se pega arriba y la
 * siguiente sube encima, solo con `position: sticky`. Dentro, el bloque de
 * zapiensdesign.com/services: indice y nombre a la izquierda, el texto a la derecha.
 *
 * La cabecera es la linea de las secciones de encima.
 */
export interface ValueItem {
  title: string;
  text: string;
}

export interface ValueStackProps {
  title: string;
  values: ValueItem[];
  cta: { label: string; href: string };
  titleId?: string;
}

export function ValueStack({ title, values, cta, titleId }: ValueStackProps) {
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
          <li key={value.title} className={styles.card} data-case-card="">
            <div className={styles.head} data-case-line="">
              <span className={styles.index}>[{String(index + 1).padStart(2, "0")}]</span>
              <h3 className={styles.name}>{value.title}</h3>
            </div>
            <p className={styles.text}>{value.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
