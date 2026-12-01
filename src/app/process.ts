import type { ProcessProps } from "@/design-system/components/organisms/Process/Process";

/**
 * Las fases de un proyecto. Viven en app/ por lo mismo que el resto del contenido.
 *
 * Las cuatro de "How we think" (Textos web pigmento, 2026-12): sin entregable por fase,
 * como el proceso de web; cada una abre con su frase en ingles, igual que en el original.
 */
type Translate = (key: string) => string;

const KEYS = ["discover", "define", "create", "evolve"] as const;

export function getProcess(t: Translate): ProcessProps {
  return {
    title: t("title"),
    titleHighlight: t("titleHighlight"),
    label: t("label"),
    intro: t("intro"),
    deliverableLabel: t("deliverableLabel"),
    phases: KEYS.map((key) => ({
      title: t(`phases.${key}.title`),
      lead: t(`phases.${key}.lead`),
      text: t(`phases.${key}.text`),
    })),
  };
}
