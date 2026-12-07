"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { cursorAttributes } from "../../../motion/cursor";
import { useWorkCases } from "../../../motion/useWorkCases";
import type { WorkGridRow } from "./workGrid";
import styles from "./ProjectGrid.module.scss";

/**
 * El indice de trabajo: filas de tres columnas con el nombre del proyecto dentro de la
 * imagen y una pildora que sube al pasar el cursor. Cada pieza es UN enlace a su caso.
 *
 * El ritmo de las filas lo decide `buildWorkGridRows`; aqui solo se pinta. Las piezas
 * entran y se mueven como las de Trabajo destacado en la home —cortina, foto que se
 * asienta y parallax— y el cursor dice "Ver caso" encima, como alli.
 */
export interface ProjectGridItem {
  slug: string;
  title: string;
  image: { src: string; alt: string; width: number; height: number };
}

export interface ProjectGridProps {
  rows: WorkGridRow<ProjectGridItem>[];
  labels: {
    /** Texto de la pildora de cada pieza. */
    viewCase: string;
  };
}

/** Dos tercios del ancho en la pieza grande y un tercio en el resto; entera en movil. */
const SIZES = "(max-width: 809px) 100vw, 34vw";
const WIDE_SIZES = "(max-width: 809px) 100vw, 67vw";
const HERO_SIZES = "100vw";

export function ProjectGrid({ rows, labels }: ProjectGridProps) {
  // Sin desfase de columna: en filas de tres con piezas anchas no hay "columna derecha".
  const rootRef = useWorkCases<HTMLDivElement>({ columnLead: false });

  return (
    <div className={styles.root}>
      <div ref={rootRef} className={styles.rows}>
        {rows.map((row, rowIndex) => (
          <ul
            key={rowIndex}
            className={styles.row}
            data-kind={row.kind}
            data-wide={row.wide}
            data-count={row.items.length}
          >
            {row.items.map((item, position) => {
              const wide = row.kind === "pair" && (row.wide === "start" ? position === 0 : position === 1);
              const sizes = row.kind === "hero" ? HERO_SIZES : wide ? WIDE_SIZES : SIZES;

              return (
                <li key={item.slug} className={styles.item} data-wide={wide || undefined} data-case-card="">
                  <Link
                    href={`/trabajo/${item.slug}`}
                    className={styles.link}
                    draggable={false}
                    data-case-frame=""
                    {...cursorAttributes("scramble", labels.viewCase)}
                  >
                    {/* El parallax mueve esta capa y la entrada escala la foto: dos nodos. */}
                    <span className={styles.drift} data-case-drift="">
                      <Image
                      className={styles.image}
                      src={item.image.src}
                      // El nombre ya da nombre al enlace: con el alt del CMS el lector
                      // decia la pieza dos veces seguidas.
                      alt=""
                      fill
                      sizes={sizes}
                      preload={rowIndex < 2}
                      />
                    </span>
                    <span className={styles.caption}>
                      <span className={styles.name}>{item.title}</span>
                      <span className={styles.cta} aria-hidden="true">
                        {labels.viewCase}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}
