"use client";

import Image from "next/image";
import type { CasePiece } from "../../molecules/CaseMedia/CaseMedia";
import { CaseVideo } from "../../molecules/CaseMedia/CaseVideo";
import { useCaseReel } from "../../../motion/useCaseReel";
import styles from "./CaseReel.module.scss";

/**
 * Las formas de una fila de la galeria. Cada una es un tramo de la retícula de catorce
 * columnas (o la pila de una sola columna en el movil): la orientacion de la pieza no
 * decide nada, la fila si. Quien arma el caso las reparte en orden; aqui solo se dibuja.
 */
export type ReelSlot = "full" | "left" | "right" | "center" | "triptych";

export interface ReelRow {
  slot: ReelSlot;
  pieces: CasePiece[];
}

const SLOT: Record<ReelSlot, string> = {
  full: styles.full,
  left: styles.left,
  right: styles.right,
  center: styles.center,
  triptych: styles.triptych,
};

const SIZES: Record<ReelSlot, string> = {
  full: "(max-width: 66rem) 100vw, 90vw",
  left: "(max-width: 66rem) 100vw, 60vw",
  right: "(max-width: 66rem) 100vw, 60vw",
  center: "(max-width: 66rem) 100vw, 60vw",
  triptych: "(max-width: 66rem) 60vw, 28vw",
};

function Piece({ piece, sizes }: { piece: CasePiece; sizes: string }) {
  return (
    <li className={styles.piece} data-reel-piece>
      <div className={styles.frame} data-reel-frame>
        {piece.video ? (
          <CaseVideo className={styles.media} src={piece.src} label={piece.alt} width={piece.width} height={piece.height} />
        ) : (
          <Image className={styles.media} src={piece.src} alt={piece.alt} width={piece.width} height={piece.height} sizes={sizes} />
        )}
      </div>
    </li>
  );
}

export interface CaseReelProps {
  rows: ReelRow[];
  /** Nombre de la galeria para el lector de pantalla. */
  label: string;
}

export function CaseReel({ rows, label }: CaseReelProps) {
  const rootRef = useCaseReel<HTMLOListElement>();
  if (rows.length === 0) return null;

  return (
    <ol className={styles.root} aria-label={label} ref={rootRef}>
      {rows.map((row, index) => (
        // La fila lleva la posicion: una galeria puede repetir el mismo archivo.
        <li key={index} className={`${styles.row} ${SLOT[row.slot]}`} data-reel-row>
          <ul className={styles.pieces}>
            {row.pieces.map((piece, at) => (
              <Piece key={`${piece.src}-${at}`} piece={piece} sizes={SIZES[row.slot]} />
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
