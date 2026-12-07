"use client";

import { Link } from "@/i18n/navigation";
import type { CycledCandyFamily } from "../../../theme/candy";
import { useWorkCases } from "../../../motion/useWorkCases";
import { Heading } from "../../atoms/Heading/Heading";
import { Icon } from "../../atoms/Icon/Icon";
import { SectionChip } from "../../atoms/SectionChip/SectionChip";
import { Subheading } from "../../atoms/Subheading/Subheading";
import { ScrollHighlight } from "../../layout/ScrollHighlight/ScrollHighlight";
import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import { SlideLabel } from "../../molecules/SlideLabel/SlideLabel";
import styles from "./ValueStack.module.scss";

/**
 * Como trabaja el estudio, en las tarjetas apiladas de thelonelypixel.co.uk/pricing
 * (extract del 2026-12-07, reglas del mirror): cada tarjeta se pega arriba y la
 * siguiente sube encima, solo con `position: sticky`. Dentro, el bloque de
 * zapiensdesign.com/services: indice y nombre a la izquierda, el texto a la derecha.
 *
 * Abre con la cabecera del hero —chip, titular con resalte y entradilla, al centro—,
 * como servicios y resenas.
 */
export interface ValueItem {
  title: string;
  text: string;
}

export interface ValueStackProps {
  label?: string;
  title: string;
  titleHighlight?: string;
  highlightFamily?: CycledCandyFamily;
  intro?: string;
  values: ValueItem[];
  cta: { label: string; href: string };
  titleId?: string;
}

export function ValueStack({ label, title, titleHighlight, highlightFamily, intro, values, cta, titleId }: ValueStackProps) {
  const rootRef = useWorkCases<HTMLDivElement>({ columnLead: false });

  if (values.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.root}>
      <header className={styles.header}>
        {label ? (
          <ScrollReveal by="block">
            <SectionChip>{label}</SectionChip>
          </ScrollReveal>
        ) : null}

        <div className={styles.title}>
          <ScrollHighlight>
            <ScrollReveal by="lines">
              <Heading level={2} size="heading" id={titleId} highlight={titleHighlight} highlightFamily={highlightFamily}>
                {title}
              </Heading>
            </ScrollReveal>
          </ScrollHighlight>
        </div>

        {intro ? (
          <div className={styles.intro}>
            <ScrollReveal by="lines">
              <Subheading size="lead">{intro}</Subheading>
            </ScrollReveal>
          </div>
        ) : null}

        <ScrollReveal by="block">
          <Link className={styles.link} href={cta.href}>
            <SlideLabel text={cta.label} />
            <span className={styles.linkIcon} aria-hidden="true">
              <Icon name="arrow-right" />
            </span>
          </Link>
        </ScrollReveal>
      </header>

      <ol className={styles.list}>
        {values.map((value, index) => (
          <li key={value.title} className={styles.card} data-case-card="">
            <span className={styles.rail} aria-hidden="true">
              <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
            </span>
            <div className={styles.head} data-case-line="">
              <h3 className={styles.name}>{value.title}</h3>
            </div>
            <p className={styles.text}>{value.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
