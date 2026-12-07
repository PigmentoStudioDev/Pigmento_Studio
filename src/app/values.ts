import type { ValueRowsProps } from "@/design-system/components/organisms/ValueRows/ValueRows";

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

// El solido de cada valor: dos personas que se hablan, la esfera que se pone a prueba,
// la mesa comun, el sello que dura y los escalones que se miden.

export function getValues(t: Translate): ValueRowsProps {
  return {
    title: t("title"),
    values: KEYS.map((key) => ({ title: t(`cards.${key}.title`), text: t(`cards.${key}.text`) })),
    cta: { label: t("cta"), href: "/nosotros" },
  };
}
