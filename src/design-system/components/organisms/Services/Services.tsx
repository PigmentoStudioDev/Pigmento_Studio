"use client";

import type { CycledCandyFamily } from "../../../theme/candy";
import { useWorkCases } from "../../../motion/useWorkCases";
import { Heading } from "../../atoms/Heading/Heading";
import { SectionChip } from "../../atoms/SectionChip/SectionChip";
import { Subheading } from "../../atoms/Subheading/Subheading";
import { ScrollHighlight } from "../../layout/ScrollHighlight/ScrollHighlight";
import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import styles from "./Services.module.scss";

/**
 * Las cuatro disciplinas en las tarjetas apiladas de thelonelypixel.co.uk/pricing
 * (extract del 2026-12-07, reglas del mirror): cada tarjeta se pega arriba y la
 * siguiente sube encima, solo con `position: sticky`. Dentro, el bloque de
 * zapiensdesign.com/services: nombre y frase en dos tonos, el texto abajo y, a la
 * derecha, lo que se contrata en placas.
 *
 * La columna fija de Zapiens se quito (decision de Karen, 2026-12-07): la seccion abre
 * con la cabecera del hero —chip, titular con resalte y entradilla, al centro— para
 * que las dos piezas grandes de la home hablen igual.
 */
export interface ServiceItem {
  key: string;
  name: string;
  /** La frase del servicio, la del hero de su pagina. Va detras del nombre, en gris. */
  claim?: string;
  text: string;
  /** El color del servicio. */
  family: CycledCandyFamily;
  /** Lo que se contrata: las lineas de la oferta de su pagina. */
  deliverables: string[];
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
        {services.map((service) => (
          <li key={service.key} className={styles.card} data-case-card="">
            <div className={styles.copy} data-case-line="">
              <h3 className={styles.heading}>
                {service.name}.
                {service.claim ? <span className={styles.claim}> {service.claim}</span> : null}
              </h3>
              <p className={styles.text}>{service.text}</p>
            </div>

            {service.deliverables.length > 0 ? (
              <ul className={styles.plates}>
                {service.deliverables.map((item) => (
                  <li key={item} className={styles.plate}>
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
