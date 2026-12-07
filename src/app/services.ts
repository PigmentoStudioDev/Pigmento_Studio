import type { WorkProject } from "@/cms/projects";
import type { ServiceImage, ServicesProps } from "@/design-system/components/organisms/Services/Services";
import type { ServiceKey } from "./service-pages";

/**
 * El strip de servicios. Vive en app/ por lo mismo que el resto del contenido.
 *
 * El texto corto es el de la home, que ya resume la disciplina en una frase. La foto
 * es una pieza del portfolio de esa misma disciplina: primero de su galeria, que la
 * home no ensena —la portada ya esta en Trabajo destacado—, y si no tiene galeria, su
 * portada. Sin proyecto de esa disciplina la tarjeta va sin foto.
 */
type Translate = (key: string) => string;

const SERVICES = ["branding", "web", "motion", "marketing"] as const satisfies readonly ServiceKey[];

export function serviceImage(projects: WorkProject[], key: ServiceKey): ServiceImage | null {
  const project = projects.find((p) => p.discipline === key);
  if (!project) return null;
  const { src, width, height } = project.gallery?.[0] ?? project.image;
  return { src, width, height };
}

export function getServices(t: Translate, projects: WorkProject[] = []): ServicesProps {
  return {
    label: t("label"),
    title: t("title"),
    titleHighlight: t("titleHighlight"),
    intro: t("intro"),
    services: SERVICES.map((key) => {
      const image = serviceImage(projects, key);
      return {
        key,
        name: t(`items.${key}.name`),
        text: t(`items.${key}.text`),
        ...(image ? { image } : {}),
      };
    }),
  };
}
