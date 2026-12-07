import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { CaseFrame, CaseFramedPiece, CasePiece } from "../../molecules/CaseMedia/CaseMedia";
import { Icon } from "../../atoms/Icon/Icon";
import { CaseVideo } from "../../molecules/CaseMedia/CaseVideo";
import styles from "./CaseSplit.module.scss";

/**
 * Un caso partido en dos, calcado del caso de zapiensdesign.com (ronda 3 de Pigmento,
 * 2026-12-07): a la izquierda todo el trabajo en una rejilla, a la derecha un panel fijo
 * con la ficha y el texto del caso en desplegables. La imagen manda y el texto acompana
 * al scroll sin cortarlo.
 *
 * Los desplegables son `<details>` nativos: abren sin JS, el texto cerrado sigue
 * apareciendo al buscar en la pagina y el buscador lo indexa. Sin encabezados dentro
 * del `summary`: los lectores de pantalla lo exponen como boton y los descartan.
 *
 * La primera pieza es la LCP: va con `preload`, como la portada del hero.
 */
export interface CaseSplitFact {
  term: string;
  value: string;
}

export interface CaseSplitSection {
  key: string;
  title: string;
  paragraphs: string[];
  points: Array<{ title: string; text: string }>;
}

export interface CaseSplitProps {
  titleId: string;
  title: string;
  /** La frase corta bajo el nombre. Un resumen largo va en `summary`, dentro del panel. */
  tagline?: string;
  /** El resumen del caso: abre la ficha. */
  summary?: string;
  back: { label: string; href: string };
  /** Cada fila es una pieza a lo ancho o dos a medias. */
  rows: CaseFramedPiece[][];
  facts: CaseSplitFact[];
  factsLabel: string;
  sections: CaseSplitSection[];
  /** Nombres del panel y de la rejilla para el lector de pantalla. */
  panelLabel: string;
  galleryLabel: string;
  /** El siguiente caso, al pie del panel fijo: el caso termina empujando a otro. */
  next?: { label: string; title: string; href: string; image: CasePiece };
}

const FRAME: Record<CaseFrame, string> = {
  wide: styles.frameWide,
  classic: styles.frameClassic,
  portrait: styles.framePortrait,
  square: styles.frameSquare,
};

function Piece({ piece, half, first }: { piece: CaseFramedPiece; half: boolean; first: boolean }) {
  return (
    <div className={`${styles.piece} ${FRAME[piece.frame]}`}>
      {piece.video ? (
        <CaseVideo className={styles.media} src={piece.src} label={piece.alt} width={piece.width} height={piece.height} />
      ) : (
        <Image
          className={styles.media}
          src={piece.src}
          alt={piece.alt}
          width={piece.width}
          height={piece.height}
          preload={first}
          // Tres cuartos de la ventana en pantalla grande; en una columna, toda.
          sizes={half ? "(max-width: 66rem) 50vw, 38vw" : "(max-width: 66rem) 100vw, 75vw"}
        />
      )}
    </div>
  );
}

function Chevron() {
  return (
    <span className={styles.arrow} aria-hidden="true">
      <Icon name="chevron" />
    </span>
  );
}

export function CaseSplit({
  titleId,
  title,
  tagline,
  summary,
  back,
  rows,
  facts,
  factsLabel,
  sections,
  panelLabel,
  galleryLabel,
  next,
}: CaseSplitProps) {
  return (
    <div className={styles.root}>
      <header className={styles.head}>
        <Link href={back.href} className={styles.back}>
          ← {back.label}
        </Link>
        <h1 id={titleId} className={styles.title}>
          {title}
        </h1>
        {tagline ? <p className={styles.tagline}>{tagline}</p> : null}
      </header>

      <div className={styles.split}>
        <aside className={styles.panel} aria-label={panelLabel}>
          <div className={styles.sticky}>
            {facts.length > 0 || summary ? (
              <details className={styles.item} open>
                <summary className={styles.summary}>
                  {factsLabel}
                  <Chevron />
                </summary>
                <div className={styles.facts}>
                  {summary ? <p className={styles.summaryText}>{summary}</p> : null}
                  <dl className={styles.factList}>
                    {facts.map((fact) => (
                      <div className={styles.fact} key={fact.term}>
                        <dt className={styles.term}>{fact.term}</dt>
                        <dd className={styles.value}>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </details>
            ) : null}

            {sections.map((section) => (
              <details className={styles.item} key={section.key} id={section.key}>
                <summary className={styles.summary}>
                  {section.title}
                  <Chevron />
                </summary>
                <div className={styles.body}>
                  {section.paragraphs.map((paragraph) => (
                    <p className={styles.paragraph} key={paragraph}>
                      {paragraph}
                    </p>
                  ))}
                  {section.points.map((point) => (
                    <p className={styles.paragraph} key={point.title}>
                      <strong className={styles.pointTitle}>{point.title}</strong> {point.text}
                    </p>
                  ))}
                </div>
              </details>
            ))}

            {next ? (
              <Link href={next.href} className={styles.next}>
                <span className={styles.nextThumb}>
                  <Image
                    className={styles.media}
                    src={next.image.src}
                    alt=""
                    width={next.image.width}
                    height={next.image.height}
                    sizes="8rem"
                  />
                </span>
                <span className={styles.nextText}>
                  <span className={styles.nextLabel}>{next.label}</span>
                  {/* Sin el espacio el nombre del enlace se lee "Siguiente proyectoCalderoni". */}{" "}
                  <span className={styles.nextTitle}>{next.title}</span>
                </span>
              </Link>
            ) : null}
          </div>
        </aside>

        {rows.length > 0 ? (
          <ul className={styles.grid} aria-label={galleryLabel}>
            {rows.map((row, at) => (
              <li key={row.map((piece) => piece.src).join("|")} className={styles.row}>
                {row.map((piece, side) => (
                  <Piece key={piece.src} piece={piece} half={row.length > 1} first={at === 0 && side === 0} />
                ))}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
