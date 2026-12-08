"use client";

import Image from "next/image";
import { useCallback, useState, useSyncExternalStore } from "react";
import { isPageLoading, markPageReady } from "../../../motion/pageReady";
import { usePreloaderStack } from "../../../motion/usePreloaderStack";
import { themeZoneClass } from "../../../theme/zone";
import styles from "./Preloader.module.scss";

/**
 * El panel de carga: el Stack Loader de Hyperiux Vault sobre carbon, con las portadas
 * del estudio. No es un adorno con tiempo fijo: la pila se queda apilada hasta que sus
 * fotos estan decodificadas, las fuentes listas y el documento cargado, y el contador
 * de abajo es ese progreso (motion/usePreloaderStack.ts).
 *
 * Se pinta en el HTML para tapar desde la primera pintura; la hoja lo esconde salvo
 * que el script de pageReady haya marcado la pagina como `loading`. Las fotos solo se
 * piden cuando el panel va a correr: en la segunda visita no se descarga nada.
 */
export interface PreloaderImage {
  src: string;
  width: number;
  height: number;
}

export interface PreloaderProps {
  images: PreloaderImage[];
  /** Las dos palabras a los lados de la pila. */
  start: string;
  end: string;
}

/** Las que caben en la columna desplegada sin salirse de la pantalla. */
const MAX_IMAGES = 7;
/**
 * `$preloader-stack-size` es clamp(4rem, 6.5vw, 18rem) y la foto de arriba de la pila
 * crece hasta 1.9 veces. sizes no admite clamp() en todos los navegadores: por debajo de
 * 985px manda el suelo de 4rem, y con "18rem" fijo el movil pedia fotos de 1200px para
 * una caja de 64.
 */
const STACK_SIZES = "(max-width: 985px) 8rem, 13vw";

// Oscuro en los dos modos: es un telon, no una seccion que se invierta con el sitio.
const PANEL_ZONE = "g100";

const noSubscribe = () => () => undefined;

export function Preloader({ images, start, end }: PreloaderProps) {
  // En el servidor nunca corre; en el navegador lo decide el script de antes de pintar.
  const loading = useSyncExternalStore(noSubscribe, isPageLoading, () => false);
  const [leaving, setLeaving] = useState(false);
  // Al salir la pagina ya no esta `loading`, y el panel sigue corriendo hasta fundirse.
  const active = loading || leaving;
  const [done, setDone] = useState(false);

  const onReveal = useCallback(() => {
    setLeaving(true);
    markPageReady();
  }, []);
  const onDone = useCallback(() => setDone(true), []);

  const rootRef = usePreloaderStack<HTMLDivElement>(active, { onReveal, onDone });

  if (done) return null;

  const stack = images.slice(0, MAX_IMAGES);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={[styles.panel, themeZoneClass(PANEL_ZONE)].join(" ")}
      data-preloader={leaving ? "leaving" : "entering"}
    >
      <div className={styles.row}>
        <span className={styles.word} data-preloader-word="">
          {start}
        </span>
        <div className={styles.stack} data-preloader-stack="">
          {active
            ? stack.map((image, index) => (
                <div key={`${image.src}-${index}`} className={styles.frame} data-preloader-frame="">
                  <Image className={styles.image} src={image.src} alt="" fill sizes={STACK_SIZES} loading="eager" />
                </div>
              ))
            : null}
        </div>
        <span className={styles.word} data-preloader-word="">
          {end}
        </span>
      </div>
      <span className={styles.count} data-preloader-count="">
        000
      </span>
    </div>
  );
}
