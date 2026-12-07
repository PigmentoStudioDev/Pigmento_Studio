"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { CycledCandyFamily } from "../../../theme/candy";
import { cursorAttributes } from "../../../motion/cursor";
import { useWorkCases } from "../../../motion/useWorkCases";
import { Button } from "../../atoms/Button/Button";
import { Heading } from "../../atoms/Heading/Heading";
import { StripHeader } from "../../molecules/StripHeader/StripHeader";
import { ScrollHighlight } from "../../layout/ScrollHighlight/ScrollHighlight";
import styles from "./WorkCases.module.scss";

/**
 * Trabajo destacado: una portada por caso en dos columnas parejas, como el Portafolio
 * de Naomi Greene (2026-12-07). Una sola forma (cuadrada): la simetria es lo que
 * calma la seccion; el juego lo pone el scroll. Debajo, el nombre, la disciplina y
 * "Ver caso".
 *
 * El movimiento (cortina, parallax y desfase de columna) lo pone useWorkCases; sin JS
 * o con reduced-motion la rejilla se ve entera y quieta.
 */
export interface WorkCaseImage {
  src: string;
  alt?: string;
  width: number;
  height: number;
}

export interface WorkCase {
  client: string;
  /** Ya traducida: "Branding", "Desarrollo web". */
  discipline?: string;
  href: string;
  image: WorkCaseImage;
}

export interface WorkCasesProps {
  /**
   * `strip`, la cabecera de las demas secciones; `line`, una sola linea con el nombre
   * y el atajo, como el "Featured" de sylvain.co: para cuando la frase de encima ya
   * hace de titular de la seccion.
   */
  header?: "strip" | "line";
  title: string;
  titleHighlight?: string;
  label: string;
  intro: string;
  cases: WorkCase[];
  ctaLabel: string;
  ctaHref: string;
  /** El cierre bajo la rejilla, al mismo destino que `ctaHref`: quien llega al final ya no ve el de arriba. */
  closingLabel?: string;
  /** "Ver caso": el enlace de cada tarjeta y lo que dice el cursor sobre la foto. */
  caseLabel: string;
  titleId?: string;
  highlightFamily?: CycledCandyFamily;
}

/** Media ventana en escritorio; en movil, toda. */
const PIECE_SIZES = "(max-width: 42rem) 100vw, 50vw";


export function WorkCases({
  header = "strip",
  title,
  titleHighlight,
  label,
  intro,
  cases,
  ctaLabel,
  ctaHref,
  closingLabel,
  caseLabel,
  titleId,
  highlightFamily,
}: WorkCasesProps) {
  const rootRef = useWorkCases<HTMLDivElement>();

  if (cases.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.root}>
      {header === "line" ? (
        <div className={styles.sectionLine}>
          <ScrollHighlight>
            <Heading level={2} size="lead" id={titleId} highlight={titleHighlight} highlightFamily={highlightFamily}>
              {title}
            </Heading>
          </ScrollHighlight>
          <Button href={ctaHref} icon="arrow-right">
            {ctaLabel}
          </Button>
        </div>
      ) : (
        <div className={styles.header}>
          <StripHeader
            title={title}
            titleHighlight={titleHighlight}
            label={label}
            intro={intro}
            titleId={titleId}
            highlightFamily={highlightFamily}
          />
          <div className={styles.cta}>
            <Button href={ctaHref} size="lg" icon="arrow-right">
              {ctaLabel}
            </Button>
          </div>
        </div>
      )}

      <ul className={styles.cases}>
        {cases.map((item) => (
          <li key={item.href + item.client} className={styles.case} data-case-card="">
            {/* La foto repite el destino del enlace de abajo: fuera del tabulador y del
                arbol de accesibilidad, para no anunciar dos enlaces iguales. */}
            <Link
              className={styles.photo}
              href={item.href}
              tabIndex={-1}
              aria-hidden="true"
              {...cursorAttributes("scramble", caseLabel)}
            >
              <span className={styles.frame} data-case-frame="">
                <span className={styles.drift} data-case-drift="">
                  <Image className={styles.image} src={item.image.src} alt="" fill sizes={PIECE_SIZES} />
                </span>
              </span>
            </Link>

            <div className={styles.line} data-case-line="">
              <span className={styles.client}>{item.client}</span>
              {item.discipline ? <span className={styles.discipline}>{item.discipline}</span> : null}
              <Button
                className={styles.caseCta}
                href={item.href}
                size="sm"
                icon="arrow-right"
                accessibleName={`${caseLabel}: ${item.client}`}
              >
                {caseLabel}
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {closingLabel ? (
        <div className={styles.closing}>
          <Button href={ctaHref} size="lg" icon="arrow-right">
            {closingLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
