import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { CycledCandyFamily } from "../../../theme/candy";
import { cursorAttributes } from "../../../motion/cursor";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import { StripHeader } from "../../molecules/StripHeader/StripHeader";
import styles from "./WorkCases.module.scss";

/**
 * Trabajo destacado como lo ordena zapiensdesign.com (2026-12-07): un bloque por caso,
 * con una linea de nombre, disciplina y "Ver caso", y debajo sus piezas en tres
 * columnas fijas. El ritmo lo dan las ALTURAS, con solo tres proporciones; los anchos
 * al azar de los carriles anteriores no caian en ninguna columna de la pagina.
 *
 * Sin JS: las piezas son enlaces al caso y el cursor lo cambia el atributo.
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
  /** Hasta tres: la portada y las primeras de la galeria. */
  images: WorkCaseImage[];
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
  /** "Ver caso": el enlace de cada linea y lo que dice el cursor sobre las piezas. */
  caseLabel: string;
  titleId?: string;
  highlightFamily?: CycledCandyFamily;
}

type Frame = "square" | "wide" | "tall";

/**
 * Las tres filas de la referencia, en su orden: alternan donde cae la pieza alta para
 * que dos casos seguidos no repitan el mismo perfil.
 */
const PATTERNS: Frame[][] = [
  ["square", "wide", "tall"],
  ["tall", "wide", "wide"],
  ["wide", "tall", "square"],
];

const FRAME: Record<Frame, string> = {
  square: styles.frameSquare,
  wide: styles.frameWide,
  tall: styles.frameTall,
};

/** Un tercio de la ventana en escritorio; en movil, toda. */
const PIECE_SIZES = "(max-width: 42rem) 100vw, 33vw";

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
  const filled = cases.filter((item) => item.images.length > 0);
  if (filled.length === 0) return null;

  return (
    <div className={styles.root}>
      {header === "line" ? (
        <div className={`${styles.line} ${styles.sectionLine}`}>
          <h2 id={titleId} className={`${styles.client} ${styles.sectionTitle}`}>
            {title}
          </h2>
          <Link className={styles.link} href={ctaHref}>
            {ctaLabel}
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
        {filled.map((item, caseIndex) => {
          const pattern = PATTERNS[caseIndex % PATTERNS.length];

          return (
            <li key={item.href + item.client} className={styles.case}>
              <ScrollReveal by="block">
                <div className={styles.line}>
                  <span className={styles.client}>{item.client}</span>
                  <span className={styles.discipline}>{item.discipline}</span>
                  {/* El nombre empieza por el texto visible: quien dicta "Ver caso" lo encuentra. */}
                  <Link className={styles.link} href={item.href} aria-label={`${caseLabel}: ${item.client}`}>
                    {caseLabel}
                    <span className={styles.linkIcon} aria-hidden="true">
                      <Icon name="arrow-right" />
                    </span>
                  </Link>
                </div>
              </ScrollReveal>

              <ScrollReveal by="block" inner>
                <div className={styles.pieces}>
                  {item.images.slice(0, 3).map((image, index) => (
                    // La pieza repite el destino de la linea: fuera del orden de tabulacion
                    // y del arbol de accesibilidad, para no anunciar tres enlaces iguales.
                    <Link
                      key={image.src}
                      className={`${styles.piece} ${FRAME[pattern[index]]}`}
                      href={item.href}
                      tabIndex={-1}
                      aria-hidden="true"
                      {...cursorAttributes("scramble", caseLabel)}
                    >
                      <Image className={styles.image} src={image.src} alt="" fill sizes={PIECE_SIZES} />
                    </Link>
                  ))}
                </div>
              </ScrollReveal>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
