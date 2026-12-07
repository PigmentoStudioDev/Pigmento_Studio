import type { ServicesProps } from "@/design-system/components/organisms/Services/Services";
import type { ServiceKey, ServicePageContent } from "./service-pages";
import { SERVICE_FAMILY } from "./pigment";

/**
 * El strip de servicios. Vive en app/ por lo mismo que el resto del contenido.
 *
 * La frase y lo que se contrata salen de la pagina de cada disciplina en el CMS (su hero
 * y las lineas de su oferta): la home no escribe otra version de la oferta. El texto
 * corto es el de la home, que ya resume la disciplina en una frase.
 */
type Translate = (key: string) => string;

const SERVICES = ["branding", "web", "motion", "marketing"] as const satisfies readonly ServiceKey[];

export type ServiceContents = Partial<Record<ServiceKey, ServicePageContent | null>>;

export function getServices(t: Translate, contents: ServiceContents = {}): ServicesProps {
  return {
    label: t("label"),
    title: t("title"),
    titleHighlight: t("titleHighlight"),
    intro: t("intro"),
    services: SERVICES.map((key) => {
      const page = contents[key];
      return {
        key,
        name: t(`items.${key}.name`),
        ...(page?.hero.title ? { claim: page.hero.title } : {}),
        text: t(`items.${key}.text`),
        family: SERVICE_FAMILY[key],
        deliverables: page?.offer?.items.map((item) => item.name) ?? [],
      };
    }),
  };
}
