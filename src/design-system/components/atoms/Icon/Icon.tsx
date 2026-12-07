import styles from "./Icon.module.scss";

/**
 * Los iconos del sitio, por NOMBRE.
 *
 * El nombre y no el SVG es lo que hace que quien lo use siga teniendo props
 * serializables: una red social que llega de una global de Payload es la cadena
 * "instagram", no un nodo de React. Pasar el dibujo como children obligaria al
 * adaptador del CMS a componer en vez de mapear, y ahi se rompe la equivalencia
 * bloque-organismo que sostiene todo el modelo.
 *
 * Los trazados van en `currentcolor`, nunca con el color con el que vinieron. Un
 * `fill="black"` sobrevive al modo oscuro dibujando un icono negro sobre fondo
 * negro — sin error y sin que nada lo avise.
 *
 * Decorativo por defecto: `aria-hidden`. Un icono acompana a un nombre accesible
 * que pone quien lo envuelve — el enlace, el boton — y nombrarse a si mismo produce
 * dos nombres para un solo control.
 */
export type IconName =
  | "instagram"
  | "facebook"
  | "behance"
  | "linkedin"
  | "x"
  | "sun"
  | "moon"
  | "arrow"
  | "arrow-up-right"
  | "arrow-right"
  | "chevron"
  | "sound"
  | "mute"
  | "check"
  | "dash"
  | "globe"
  | "close";

/**
 * Un icono es una LISTA de trazados: los de marca no son una sola figura. El de
 * Instagram son tres — marco, lente y punto — y aplanarlos a uno los fundiria.
 *
 * Y hay DOS familias de dibujo. Los logotipos son siluetas rellenas; los de
 * interfaz son lineas. Pintar una linea con `fill` la convierte en una mancha, asi
 * que cada icono declara como se pinta en vez de que lo adivine quien lo use.
 */
interface IconDefinition {
  readonly paths: readonly string[];
  /** Dibujado a linea y no a relleno. El grosor va con el, no en quien lo llama. */
  readonly stroke?: boolean;
  /**
   * Lienzo propio, cuando el dibujo no cabe en la reticula de 24.
   *
   * Se declara en vez de reescalar los trazados: reescribir a mano las coordenadas
   * de un trazado para meterlo en otro viewBox es aritmetica sin verificacion — un
   * digito mal y el dibujo sale deformado sin que nada falle. El SVG ya sabe
   * encajar su lienzo en la caja que le den.
   */
  readonly viewBox?: string;
}

const ICONS: Record<IconName, IconDefinition> = {
  instagram: { paths: [
    "M21.94 7.88C21.9206 7.0503 21.7652 6.2294 21.48 5.45C21.2283 4.78181 20.8322 4.17742 20.32 3.68C19.8226 3.16776 19.2182 2.77166 18.55 2.52C17.7706 2.23484 16.9497 2.07945 16.12 2.06C15.06 2 14.72 2 12 2C9.28 2 8.94 2 7.88 2.06C7.0503 2.07945 6.2294 2.23484 5.45 2.52C4.78181 2.77166 4.17742 3.16776 3.68 3.68C3.16743 4.17518 2.77418 4.78044 2.53 5.45C2.23616 6.22734 2.07721 7.04915 2.06 7.88C2 8.94 2 9.28 2 12C2 14.72 2 15.06 2.06 16.12C2.07721 16.9508 2.23616 17.7727 2.53 18.55C2.77418 19.2196 3.16743 19.8248 3.68 20.32C4.17742 20.8322 4.78181 21.2283 5.45 21.48C6.2294 21.7652 7.0503 21.9206 7.88 21.94C8.94 22 9.28 22 12 22C14.72 22 15.06 22 16.12 21.94C16.9497 21.9206 17.7706 21.7652 18.55 21.48C19.2134 21.219 19.816 20.8242 20.3201 20.3201C20.8242 19.816 21.219 19.2134 21.48 18.55C21.7652 17.7706 21.9206 16.9497 21.94 16.12C21.94 15.06 22 14.72 22 12C22 9.28 22 8.94 21.94 7.88ZM20.14 16C20.1327 16.6348 20.0178 17.2637 19.8 17.86C19.6327 18.2913 19.3773 18.683 19.0501 19.0101C18.723 19.3373 18.3313 19.5927 17.9 19.76C17.3037 19.9778 16.6748 20.0927 16.04 20.1C15.04 20.15 14.67 20.16 12.04 20.16C9.41 20.16 9.04 20.16 8.04 20.1C7.38073 20.1148 6.72401 20.0132 6.1 19.8C5.66869 19.6327 5.27698 19.3773 4.94985 19.0501C4.62272 18.723 4.36734 18.3313 4.2 17.9C3.97775 17.2911 3.86271 16.6482 3.86 16C3.86 15 3.8 14.63 3.8 12C3.8 9.37 3.8 9 3.86 8C3.86271 7.35178 3.97775 6.70893 4.2 6.1C4.36734 5.66869 4.62272 5.27698 4.94985 4.94985C5.27698 4.62272 5.66869 4.36734 6.1 4.2C6.70893 3.97775 7.35178 3.86271 8 3.86C9 3.86 9.37 3.8 12 3.8C14.63 3.8 15 3.8 16 3.86C16.6348 3.86728 17.2637 3.98225 17.86 4.2C18.2913 4.36734 18.683 4.62272 19.0101 4.94985C19.3373 5.27698 19.5927 5.66869 19.76 6.1C19.9959 6.7065 20.1245 7.34942 20.14 8C20.19 9 20.2 9.37 20.2 12C20.2 14.63 20.19 15 20.14 16Z",
    "M12 6.86C10.9834 6.86 9.98964 7.16146 9.14437 7.72625C8.2991 8.29104 7.64029 9.0938 7.25126 10.033C6.86222 10.9722 6.76044 12.0057 6.95876 13.0028C7.15709 13.9998 7.64663 14.9157 8.36547 15.6345C9.08431 16.3534 10.0002 16.8429 10.9972 17.0412C11.9943 17.2396 13.0278 17.1378 13.967 16.7487C14.9062 16.3597 15.709 15.7009 16.2738 14.8556C16.8385 14.0104 17.14 13.0166 17.14 12C17.14 10.6368 16.5985 9.32941 15.6345 8.36547C14.6706 7.40153 13.3632 6.86 12 6.86ZM12 15.33C11.3414 15.33 10.6976 15.1347 10.15 14.7688C9.60234 14.4029 9.17552 13.8828 8.92348 13.2743C8.67144 12.6659 8.6055 11.9963 8.73399 11.3503C8.86247 10.7044 9.17963 10.111 9.64533 9.64533C10.111 9.17963 10.7044 8.86247 11.3503 8.73399C11.9963 8.6055 12.6659 8.67144 13.2743 8.92348C13.8828 9.17552 14.4029 9.60234 14.7688 10.15C15.1347 10.6976 15.33 11.3414 15.33 12C15.33 12.4373 15.2439 12.8703 15.0765 13.2743C14.9092 13.6784 14.6639 14.0454 14.3547 14.3547C14.0454 14.6639 13.6784 14.9092 13.2743 15.0765C12.8703 15.2439 12.4373 15.33 12 15.33Z",
    "M17.34 5.46001C17.1027 5.46001 16.8707 5.53039 16.6733 5.66224C16.476 5.7941 16.3222 5.98152 16.2313 6.20079C16.1405 6.42006 16.1168 6.66134 16.1631 6.89411C16.2094 7.12689 16.3236 7.34071 16.4915 7.50853C16.6593 7.67636 16.8731 7.79065 17.1059 7.83695C17.3387 7.88325 17.5799 7.85949 17.7992 7.76866C18.0185 7.67784 18.2059 7.52403 18.3378 7.32669C18.4696 7.12935 18.54 6.89734 18.54 6.66001C18.54 6.34175 18.4136 6.03652 18.1885 5.81148C17.9635 5.58643 17.6583 5.46001 17.34 5.46001Z",
  ] },
  facebook: { paths: [
    "M22.06 11.987C22.0597 10.0644 21.5085 8.18206 20.4717 6.56294C19.4348 4.94383 17.9558 3.6557 16.2096 2.85105C14.4635 2.04641 12.5233 1.75894 10.6188 2.02269C8.71437 2.28643 6.92535 3.09035 5.46358 4.33926C4.00181 5.58817 2.92849 7.22977 2.37071 9.06972C1.81292 10.9097 1.79401 12.8709 2.31623 14.7213C2.83845 16.5717 3.87992 18.2336 5.31735 19.5105C6.75478 20.7873 8.52797 21.6256 10.427 21.926V14.9H7.872V11.987H10.427V9.771C10.3721 9.25334 10.4318 8.72994 10.6017 8.23788C10.7716 7.74581 11.0476 7.29713 11.4101 6.92358C11.7727 6.55004 12.213 6.26079 12.6998 6.0763C13.1865 5.89181 13.7079 5.8166 14.227 5.856C14.9815 5.8675 15.7342 5.93435 16.479 6.056V8.529H15.211C14.9948 8.50024 14.7749 8.52047 14.5676 8.58821C14.3603 8.65594 14.1709 8.76945 14.0134 8.92031C13.8559 9.07118 13.7344 9.25555 13.6578 9.45975C13.5812 9.66396 13.5515 9.88278 13.571 10.1V11.987H16.362L15.915 14.9H13.571V21.93C15.9381 21.5549 18.0937 20.3474 19.6499 18.5247C21.2061 16.7019 22.0607 14.3837 22.06 11.987Z",
  ] },
  behance: { paths: [
    "M7.358 5.125C7.94921 5.11855 8.53936 5.17655 9.118 5.298C9.60303 5.39731 10.0651 5.58694 10.48 5.857C10.8595 6.11488 11.1633 6.46943 11.36 6.884C11.5812 7.38307 11.6878 7.92534 11.672 8.471C11.6928 9.07325 11.5307 9.66768 11.207 10.176C10.8576 10.6678 10.3818 11.0562 9.83 11.3C10.5781 11.484 11.2357 11.9295 11.684 12.556C12.103 13.1984 12.3158 13.9534 12.294 14.72C12.3135 15.3317 12.1845 15.9391 11.918 16.49C11.6696 16.9833 11.3043 17.4083 10.854 17.728C10.3901 18.0518 9.87138 18.2889 9.323 18.428C8.75179 18.5824 8.16271 18.6607 7.571 18.661H1V5.132H7.358V5.125ZM16.584 16.275C16.8095 16.483 17.075 16.6429 17.3644 16.7449C17.6538 16.8468 17.9609 16.8887 18.267 16.868C18.7649 16.8799 19.2542 16.7366 19.667 16.458C19.9959 16.2597 20.2479 15.9558 20.382 15.596H22.755C22.4901 16.6159 21.8731 17.5092 21.013 18.118C20.1674 18.6456 19.1842 18.9104 18.188 18.879C17.4767 18.8898 16.7698 18.7653 16.105 18.512C15.5119 18.2781 14.9745 17.9221 14.528 17.467C14.091 16.999 13.7547 16.4462 13.54 15.843C13.3042 15.1749 13.1885 14.4704 13.198 13.762C13.1921 13.0633 13.3173 12.3696 13.567 11.717C13.7937 11.1057 14.1433 10.5475 14.5943 10.0767C15.0453 9.60594 15.588 9.23268 16.189 8.98C16.8315 8.70345 17.5256 8.56708 18.225 8.58C18.981 8.5592 19.7305 8.72401 20.408 9.06C21.0068 9.36607 21.5275 9.80532 21.93 10.344C22.3396 10.8967 22.6328 11.5268 22.792 12.196C22.9639 12.9101 23.0289 13.6458 22.985 14.379H15.933C15.9068 15.069 16.139 15.744 16.584 16.272V16.275ZM7.139 16.324C7.41824 16.3254 7.69683 16.2969 7.97 16.239C8.21772 16.1893 8.4547 16.0962 8.67 15.964C8.87388 15.8314 9.03858 15.6467 9.147 15.429C9.27504 15.154 9.33474 14.8521 9.321 14.549C9.34564 14.2727 9.3054 13.9945 9.20349 13.7365C9.10157 13.4785 8.94081 13.2479 8.734 13.063C8.27915 12.7512 7.73483 12.5967 7.184 12.623H3.967V16.337H7.139V16.324ZM19.617 11.143C19.415 10.9531 19.1761 10.8069 18.9151 10.7134C18.6541 10.62 18.3766 10.5814 18.1 10.6C17.7313 10.585 17.3644 10.6598 17.031 10.818C16.7674 10.9459 16.5355 11.1307 16.352 11.359C16.1863 11.5613 16.0638 11.7955 15.992 12.047C15.9286 12.2592 15.8874 12.4773 15.869 12.698H20.236C20.2023 12.1272 19.9832 11.5829 19.612 11.148V11.157L19.617 11.143ZM6.974 10.579C7.43934 10.5986 7.89834 10.4655 8.281 10.2C8.45987 10.0529 8.59978 9.86399 8.68838 9.65C8.77697 9.43601 8.81153 9.2035 8.789 8.973C8.79439 8.70605 8.73791 8.44148 8.624 8.2C8.51258 8.00811 8.35519 7.84694 8.166 7.731C7.96187 7.61276 7.73786 7.53278 7.505 7.495C7.25112 7.44764 6.99326 7.42487 6.735 7.427H3.957V10.58L6.974 10.579ZM15.317 6.032H20.79V7.366H15.317V6.032Z",
  ] },

  // Los de las redes del equipo, de Simple Icons (CC0): siluetas rellenas como el resto
  // de logotipos.
  linkedin: { paths: [
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z",
  ] },
  x: { paths: [
    "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932zM17.61 20.644h2.039L6.486 3.24H4.298z",
  ] },

  // De interfaz, a linea. Son los del conmutador de tema: el sol de dia y la luna
  // de noche, dibujados al mismo grosor para que al cruzarse no cambie el peso.
  sun: {
    stroke: true,
    paths: [
      "M15.5355 8.46447C17.4882 10.4171 17.4882 13.5829 15.5355 15.5355C13.5829 17.4882 10.4171 17.4882 8.46447 15.5355C6.51184 13.5829 6.51184 10.4171 8.46447 8.46447C10.4171 6.51184 13.5829 6.51184 15.5355 8.46447Z",
      "M12 4V2",
      "M12 22V20",
      "M18.3599 5.63999L19.0699 4.92999",
      "M4.93018 19.07L5.64018 18.36",
      "M20 12H22",
      "M2 12H4",
      "M18.3599 18.36L19.0699 19.07",
      "M4.93018 4.92999L5.64018 5.63999",
    ],
  },
  /**
   * La flecha del pie. Son DOS figuras y no una: el asta con su punta, y la barra
   * vertical suelta del margen izquierdo — separadas, que es lo que le da el aire
   * de senal y no de simple flecha.
   */
  arrow: {
    viewBox: "0 0 118 115",
    paths: [
      "m76.5346 31.8467 41.4654 41.5767-41.4654 41.5766h-18.429l33.9984-34.0896h-92.0658671v-14.974h92.0658671l-33.9984-34.0897z",
      "m.00000377 80.7447-.00000377-80.74469922 14.6416-.00000078v80.7447z",
    ],
  },

  /**
   * La diagonal de "esto lleva a otro sitio", de Lucide (ISC, trazado copiado como
   * el resto: una dependencia entera por dos lineas de path no se paga).
   *
   * Es la que acompana a una etiqueta dentro de un control, y por eso NO es la
   * `arrow` del pie: esa trae su propio lienzo de 118 y su barra suelta, pensada
   * para leerse grande y sola. Esta cae en la reticula de 24 y al mismo grosor que
   * el resto de los de interfaz, que es lo que la deja emparejar con un texto.
   */
  "arrow-up-right": {
    stroke: true,
    paths: ["M7 7h10v10", "M7 17 17 7"],
  },

  /**
   * La flecha de los controles: avanzar, ver mas, enviar. La senal del pie se leia
   * como "retorno" dentro de una pastilla; esta es la de Lucide (ISC), en la reticula
   * de 24 y al grosor del resto de interfaz.
   */
  "arrow-right": {
    stroke: true,
    paths: ["M5 12h14", "m12 5 7 7-7 7"],
  },

  /**
   * El que abre una fila. Apunta ABAJO en reposo y gira al abrirse: un chevron que
   * ya mira hacia arriba antes de que pase nada promete que la fila esta abierta.
   */
  chevron: {
    stroke: true,
    paths: ["M5 9L12 16L19 9"],
  },

  /** El altavoz con su onda: el sonido de interfaz encendido. */
  sound: {
    stroke: true,
    paths: ["M4 9.5H7L11.5 6V18L7 14.5H4V9.5Z", "M15 9.5C16.3 11 16.3 13 15 14.5"],
  },

  /** El mismo altavoz, callado. La cruz y no una onda tachada: se lee a 16px. */
  mute: {
    stroke: true,
    paths: ["M4 9.5H7L11.5 6V18L7 14.5H4V9.5Z", "M15 10L19 14", "M19 10L15 14"],
  },

  /**
   * Incluido / no incluido, la pareja de la lista y de la comparativa.
   *
   * Son dos dibujos y no uno tachado: una palomita con una raya encima obliga a
   * distinguir dos formas casi iguales, y a 16px eso ya no se ve. La raya sola se
   * lee de un vistazo como ausencia.
   *
   * Ninguno lleva color propio: quien los use decide si el "no" va apagado. Un
   * verde y un rojo aqui dejarian la unica senal en el color, y quien no distingue
   * esos dos ve la misma celda dos veces.
   */
  check: {
    stroke: true,
    paths: ["M5 12.5L9.5 17L19 7.5"],
  },

  dash: {
    stroke: true,
    paths: ["M6 12H18"],
  },

  /** Un sitio propio, sin marca: el globo de Lucide (ISC). */
  globe: {
    stroke: true,
    paths: ["M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12", "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", "M2 12h20"],
  },

  /** Cerrar un panel. La cruz a linea, al grosor del resto: el relleno la volveria un signo. */
  close: {
    stroke: true,
    paths: ["M6 6L18 18", "M18 6L6 18"],
  },

  moon: {
    stroke: true,
    paths: [
      "M18.395 13.027C18.725 12.872 19.077 13.197 18.985 13.55C18.671 14.752 18.054 15.896 17.104 16.846C14.283 19.667 9.77001 19.726 7.02201 16.978C4.27401 14.23 4.33401 9.71601 7.15501 6.89501C8.10501 5.94501 9.24801 5.32801 10.451 5.01401C10.804 4.92201 11.128 5.27401 10.974 5.60401C9.97201 7.74301 10.301 10.305 11.998 12.002C13.694 13.7 16.256 14.029 18.395 13.027Z",
    ],
  },
};

/** Grosor de linea de los iconos de interfaz, en unidades del viewBox de 24. */
const STROKE_WIDTH = 1.5;

/** La reticula de la casa. Solo se sale quien declare la suya. */
const VIEW_BOX = "0 0 24 24";

export interface IconProps {
  name: IconName;
}

export function Icon({ name }: IconProps) {
  const icon = ICONS[name];

  // Las esquinas y los extremos redondeados van con el trazo, no aparte: un sol de
  // nueve rayos con las puntas cuadradas se lee como una rueda dentada.
  const paint = icon.stroke
    ? ({
        fill: "none",
        stroke: "currentcolor",
        strokeWidth: STROKE_WIDTH,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      } as const)
    : ({ fill: "currentcolor" } as const);

  return (
    // focusable="false" ademas de aria-hidden: Internet Explorer y algunos lectores
    // meten los <svg> en el orden de tabulacion aunque esten ocultos, y entonces la
    // tecla Tab se para en un dibujo.
    <svg
      viewBox={icon.viewBox ?? VIEW_BOX}
      aria-hidden="true"
      focusable="false"
      className={styles.root}
    >
      {icon.paths.map((path) => (
        <path key={path} d={path} {...paint} />
      ))}
    </svg>
  );
}
