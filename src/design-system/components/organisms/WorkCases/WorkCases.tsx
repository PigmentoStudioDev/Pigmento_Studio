"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { CycledCandyFamily } from "../../../theme/candy";
import { cursorAttributes } from "../../../motion/cursor";
import { useWorkCases } from "../../../motion/useWorkCases";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { StripHeader } from "../../molecules/StripHeader/StripHeader";
import styles from "./WorkCases.module.scss";

/**
 * Trabajo destacado: una portada por caso en la galeria editorial de
 * obscurastudio.webflow.io (2026-12-07): doce columnas, piezas de 7 y 5 con la misma
 * altura, una a sangre entre las dos parejas. Debajo, el nombre, la disciplina y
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
  /** "Ver caso": el enlace de cada tarjeta y lo que dice el cursor sobre la foto. */
  caseLabel: string;
  titleId?: string;
  highlightFamily?: CycledCandyFamily;
}

/** De media a toda la ventana segun su hueco en la galeria; en movil, toda. */
const PIECE_SIZES = "(max-width: 42rem) 100vw, 60vw";

/**
 * Velocidad de scroll de cada hueco del ciclo de cinco, en la escala de
 * data-animate-prx-s de mont-rural (80-120, 100 es quieto). La pieza a sangre va
 * quieta: es el ancla entre las dos parejas que se desacompasan. 110 y 90, que son
 * 11 de sus 13 piezas: a 120 una pieza se montaba 40px sobre la de arriba.
 */
const CASE_SPEEDS = [90, 110, 100, 110, 90];

/** El texto sube y su copia entra desde abajo al pasar el puntero, como los enlaces de obscura. */
function SlideLabel({ text }: { text: string }) {
  return (
    <span className={styles.slide}>
      <span className={styles.slideText}>{text}</span>
      <span className={styles.slideClone} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

export function WorkCases({
  header = "strip",
  title,
  titleHighlight,
  label,
  intro,
  cases,
  ctaLabel,
  ctaHref,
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
          <h2 id={titleId} className={styles.sectionTitle}>
            {title}
          </h2>
          <Link className={styles.link} href={ctaHref}>
            <SlideLabel text={ctaLabel} />
            <span className={styles.linkIcon} aria-hidden="true">
              <Icon name="arrow-right" />
            </span>
          </Link>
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
        {cases.map((item, index) => (
          <li
            key={item.href + item.client}
            className={styles.case}
            data-case-card=""
            data-case-speed={CASE_SPEEDS[index % CASE_SPEEDS.length]}
          >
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
              {/* El nombre empieza por el texto visible: quien dicta "Ver caso" lo encuentra. */}
              <Link className={styles.link} href={item.href} aria-label={`${caseLabel}: ${item.client}`}>
                <SlideLabel text={caseLabel} />
                <span className={styles.linkIcon} aria-hidden="true">
                  <Icon name="arrow-right" />
                </span>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
