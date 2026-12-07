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
 * Las cuatro disciplinas como las tarjetas apiladas de thelonelypixel.co.uk/pricing
 * (extract del 2026-12-07, reglas tomadas del mirror): cada tarjeta se pega arriba y
 * la siguiente sube encima, solo con `position: sticky`. A la izquierda la marca de
 * la disciplina, su nombre y su frase en su color, con el numero fantasma de fondo; a
 * la derecha el texto y lo que se contrata, en las pildoras de ese mismo sitio.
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


const FAMILY: Record<CycledCandyFamily, string> = {
  periwinkle: styles.familyPeriwinkle,
  tangerine: styles.familyTangerine,
  pink: styles.familyPink,
  lime: styles.familyLime,
};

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
          <li key={service.key} className={`${styles.card} ${FAMILY[service.family]}`} data-case-card="">
            <div className={styles.lead}>
              <span className={styles.mark} aria-hidden="true" />
              <h3 className={styles.name}>{service.name}</h3>
              {service.claim ? <p className={styles.claim}>{service.claim}</p> : null}
              <span className={styles.ghost} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <div className={styles.body} data-case-line="">
              <p className={styles.text}>{service.text}</p>
              {service.deliverables.length > 0 ? (
                <ul className={styles.pills}>
                  {service.deliverables.map((item) => (
                    <li key={item} className={styles.pill}>
                      <span className={styles.pillDot} aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
