import type { ChangeEvent } from "react";
import styles from "./WorkFilterPanel.module.scss";

/**
 * El filtro del indice de trabajo como panel plegable, calcado del de tamakiyoshida.com
 * (extract 2026-12-07): un "Filtrar +" que abre los grupos de opciones, cada uno un
 * `<fieldset>` de radios en texto —gris lo que no esta elegido, tinta lo que si— y un
 * "Limpiar" que vuelve todo a "Todos".
 *
 * Nativo de punta a punta: `<details>` abre y cierra sin estado de React y los radios dan
 * el teclado (flechas dentro del grupo, tab entre grupos) y el anuncio de "1 de 5" sin
 * una linea de JS. Lo unico que viaja es el valor elegido de cada grupo.
 */
export interface WorkFilterPanelOption {
  value: string;
  label: string;
  /**
   * Cuantos proyectos deja esta opcion junto a lo elegido en los otros grupos. En cero
   * la opcion se apaga: elegirla dejaria la rejilla vacia, un callejon sin salida.
   */
  count?: number;
}

export interface WorkFilterPanelGroup {
  /** Clave del grupo: nombra los radios y llega en `onChange`. */
  name: string;
  legend: string;
  options: WorkFilterPanelOption[];
  value: string;
}

export interface WorkFilterPanelProps {
  groups: WorkFilterPanelGroup[];
  /** El valor de "sin filtro" de todos los grupos: lo que restaura "Limpiar". */
  allValue: string;
  onChange: (group: string, value: string) => void;
  labels: {
    summary: string;
    clear: string;
  };
}

/** Los radios de la pagina se agrupan por nombre: con prefijo no chocan con otro formulario. */
const NAME_PREFIX = "work-filter-";

export function WorkFilterPanel({ groups, allValue, onChange, labels }: WorkFilterPanelProps) {
  const filtered = groups.some((group) => group.value !== allValue);

  return (
    <details className={styles.root}>
      <summary className={styles.summary}>
        <span className={styles.summaryLabel}>{labels.summary}</span>
        <span className={styles.icon} aria-hidden="true">
          <span className={styles.iconBar} />
          <span className={styles.iconBar} />
        </span>
      </summary>

      <div className={styles.content}>
        {groups.map((group) => (
          <fieldset key={group.name} className={styles.group}>
            <legend className={styles.legend}>{group.legend}</legend>
            {group.options.map((option) => {
              const checked = group.value === option.value;
              return (
                <label key={option.value} className={styles.option}>
                  <input
                    className={styles.radio}
                    type="radio"
                    name={`${NAME_PREFIX}${group.name}`}
                    value={option.value}
                    checked={checked}
                    // La elegida nunca se apaga: tiene que poder verse y deshacerse.
                    disabled={!checked && option.count === 0}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(group.name, event.target.value)}
                  />
                  <span className={styles.marker} aria-hidden="true" />
                  <span>{option.label}</span>
                  {/* Sin el espacio suelto el nombre accesible es "Branding(2)"; en la flex
                      un texto solo de espacio no ocupa sitio, el hueco lo pone el gap. */}
                  {option.count !== undefined ? " " : null}
                  {option.count !== undefined ? <span className={styles.count}>({option.count})</span> : null}
                </label>
              );
            })}
          </fieldset>
        ))}

        {/* Solo con algo elegido: un "Limpiar" que no limpia nada es ruido. */}
        {filtered ? (
          <button
            type="button"
            className={styles.clear}
            onClick={() => groups.forEach((group) => onChange(group.name, allValue))}
          >
            {labels.clear}
          </button>
        ) : null}
      </div>
    </details>
  );
}
