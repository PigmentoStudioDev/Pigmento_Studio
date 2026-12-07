"use client";

import Image from "next/image";
import type { CycledCandyFamily } from "../../../theme/candy";
import { useWorkCases } from "../../../motion/useWorkCases";
import styles from "./Services.module.scss";

/**
 * Las cuatro disciplinas como los "Design Principles" de zapiensdesign.com
 * (2026-12-07): tarjetas neutras en el gutter de 8, la portada de un proyecto real de
 * esa disciplina arriba, indice y nombre en una fila y el texto debajo. El color del
 * servicio queda en una muestra junto al indice: cuatro placas saturadas juntas no
 * destacaban ninguna.
 *
 * La cabecera es la linea de Trabajo destacado, y el movimiento el mismo
 * (useWorkCases): dos secciones seguidas no pueden entrar de dos maneras.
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
  /** El color del servicio. */
  family: CycledCandyFamily;
  /** La portada de un proyecto de esta disciplina. Sin ella la tarjeta va sin foto. */
  image?: ServiceImage;
}

export interface ServicesProps {
  title: string;
  services: ServiceItem[];
  titleId?: string;
}

const SWATCH: Record<CycledCandyFamily, string> = {
  periwinkle: styles.swatchPeriwinkle,
  tangerine: styles.swatchTangerine,
  pink: styles.swatchPink,
  lime: styles.swatchLime,
};

/** Un cuarto de ventana en escritorio, la mayor parte en el carril de movil. */
const PIECE_SIZES = "(max-width: 42rem) 80vw, 25vw";

export function Services({ title, services, titleId }: ServicesProps) {
  const rootRef = useWorkCases<HTMLDivElement>({ columnLead: false });

  if (services.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.sectionLine}>
        <h2 id={titleId} className={styles.sectionTitle}>
          {title}
        </h2>
      </div>

      <ol className={styles.list}>
        {services.map((service, index) => (
          <li key={service.key} className={styles.item} data-case-card="">
            {service.image ? (
              <span className={styles.frame} data-case-frame="">
                <span className={styles.drift} data-case-drift="">
                  <Image className={styles.image} src={service.image.src} alt="" fill sizes={PIECE_SIZES} />
                </span>
              </span>
            ) : null}

            <div className={styles.body} data-case-line="">
              <div className={styles.head}>
                <span className={styles.index}>
                  <span className={`${styles.swatch} ${SWATCH[service.family]}`} aria-hidden="true" />
                  [{String(index + 1).padStart(2, "0")}]
                </span>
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
