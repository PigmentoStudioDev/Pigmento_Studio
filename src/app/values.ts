import type { ValueStackProps } from "@/design-system/components/organisms/ValueStack/ValueStack";

/**
 * Los valores del estudio. Viven en app/ por lo mismo que el resto del contenido.
 *
 * TODO(copy): borrador; el texto final lo decide Pigmento.
 *
 * Van en el orden en que un cliente vive el proyecto: con quien habla, como se decide,
 * como se construye, cuanto dura, como se mide.
 */
type Translate = (key: string, values?: Record<string, string | number>) => string;

const KEYS = ["direct", "tested", "sameTable", "criteria", "measured"] as const;

export function getValues(t: Translate): ValueStackProps {
  return {
    label: t("label"),
    title: t("title"),
    titleHighlight: t("titleHighlight"),
    intro: t("intro"),
    values: KEYS.map((key) => ({ title: t(`cards.${key}.title`), text: t(`cards.${key}.text`) })),
    cta: { label: t("cta"), href: "/nosotros" },
  };
}
