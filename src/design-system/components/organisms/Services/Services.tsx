"use client";

import Image from "next/image";
import type { CycledCandyFamily } from "../../../theme/candy";
import { useWorkCases } from "../../../motion/useWorkCases";
import { Heading } from "../../atoms/Heading/Heading";
import { SectionChip } from "../../atoms/SectionChip/SectionChip";
import { Subheading } from "../../atoms/Subheading/Subheading";
import { ScrollHighlight } from "../../layout/ScrollHighlight/ScrollHighlight";
import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import styles from "./Services.module.scss";

/**
 * Las cuatro disciplinas en las tarjetas de "Design Principles" de zapiensdesign.com/us
 * (extract del 2026-12-07, medidas del mirror): la imagen cuadrada arriba y debajo el
 * indice y el nombre en una linea, con el texto al pie. Alla la imagen es un dibujo de
 * lineas; aqui es una pieza real del portfolio de esa disciplina (decision de Karen,
 * 2026-12-07), con la cortina y el parallax de Trabajo destacado.
 *
 * Abre con la cabecera del hero —chip, titular con resalte y entradilla, al centro—
 * para que las dos piezas grandes de la home hablen igual.
 */
export interface ServiceImage {
  src: string;
  width: number;
  height: number;
}

export interface ServiceItem {
  key: string;
  name: string;
  text: string;
  /** Sin foto la tarjeta se queda con su texto: no se rellena con un marcador. */
  image?: ServiceImage;
}

export interface ServicesProps {
  label?: string;
  title: string;
  /** El trozo del titular que se resalta con el scroll, como en el hero. */
  titleHighlight?: string;
  highlightFamily?: CycledCandyFamily;
  intro?: string;
  services: ServiceItem[];
  titleId?: string;
}

/** Media columna de la medida en escritorio; en movil, toda. */
const PIECE_SIZES = "(max-width: 42rem) 100vw, 40vw";

export function Services({ label, title, titleHighlight, highlightFamily, intro, services, titleId }: ServicesProps) {
  const rootRef = useWorkCases<HTMLDivElement>({ columnLead: false });

  if (services.length === 0) return null;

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
      </header>

      <ol className={styles.list}>
        {services.map((service, index) => (
          <li key={service.key} className={styles.card} data-case-card="">
            {service.image ? (
              <span className={styles.frame} data-case-frame="" aria-hidden="true">
                <span className={styles.drift} data-case-drift="">
                  <Image className={styles.image} src={service.image.src} alt="" fill sizes={PIECE_SIZES} />
                </span>
              </span>
            ) : null}

            <div className={styles.body} data-case-line="">
              <div className={styles.head}>
                <span className={styles.index}>[{String(index + 1).padStart(2, "0")}]</span>
                <h3 className={styles.name}>{service.name}</h3>
              </div>
              <p className={styles.text}>{service.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
