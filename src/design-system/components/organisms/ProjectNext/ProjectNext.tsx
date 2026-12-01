import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Button } from "../../atoms/Button/Button";
import { Tag } from "../../atoms/Tag/Tag";
import type { CasePiece } from "../../molecules/CaseMedia/CaseMedia";
import { StripHeader } from "../../molecules/StripHeader/StripHeader";
import styles from "./ProjectNext.module.scss";

/**
 * El caso siguiente, al pie de una ficha. Es la misma cabecera que el resto de bloques
 * del sitio (etiqueta, titular, entradilla, boton al final de la linea del titular, como
 * "Trabajo destacado"): un pie de caso con su propia tipografia se leia como otro sitio.
 *
 * La imagen cae en la columna de la entradilla y repite el destino del boton, asi que
 * sale del orden de tabulacion: un solo enlace por destino para quien navega con teclado.
 */
export interface ProjectNextProps {
  overline: string;
  title: string;
  summary?: string;
  tags?: string[];
  ctaLabel: string;
  href: string;
  image: CasePiece;
  titleId?: string;
}

export function ProjectNext({ overline, title, summary, tags = [], ctaLabel, href, image, titleId }: ProjectNextProps) {
  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <StripHeader title={title} label={overline} intro={summary} titleId={titleId} />
        <div className={styles.cta}>
          <Button href={href} size="lg" icon="arrow-up-right">
            {ctaLabel}
          </Button>
        </div>
      </div>

      <div className={styles.body}>
        {tags.length > 0 ? (
          <ul className={styles.tags}>
            {tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>
        ) : (
          <span />
        )}
        <Link href={href} className={styles.frame} tabIndex={-1} aria-hidden="true">
          <Image
            className={styles.image}
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            sizes="(max-width: 42rem) 100vw, 50vw"
          />
        </Link>
      </div>
    </div>
  );
}
