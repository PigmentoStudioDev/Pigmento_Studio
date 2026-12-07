import type { ServicesProps } from "@/design-system/components/organisms/Services/Services";
import type { WorkProject } from "@/cms/projects";
import { SERVICE_FAMILY } from "./pigment";

/**
 * El strip de servicios. Vive en app/ por lo mismo que el resto del contenido.
 *
 * Los destinos son los del menu: el dia que cambie una ruta, cambia en los dos sitios
 * o en ninguno. La clave de cada servicio es tambien la de su icono.
 */
type Translate = (key: string) => string;

const SERVICES = ["branding", "web", "motion", "marketing"] as const;

// El solido de cada servicio: el sello de una identidad, la pantalla de una web, la
// esfera que gira y los escalones que suben.

/**
 * La portada de cada disciplina es la del primer proyecto suyo en el orden del CMS que
 * no salga ya en Trabajo destacado: la misma foto dos veces seguidas se lee como relleno.
 * Si todos los suyos ya salen, se repite antes que dejar la tarjeta sin foto.
 */
function coverFor(key: (typeof SERVICES)[number], projects: WorkProject[], shown: ReadonlySet<string>) {
  const own = projects.filter((project) => project.discipline === key);
  const project = own.find((candidate) => !shown.has(candidate.slug)) ?? own[0];
  return project ? { src: project.image.src, width: project.image.width, height: project.image.height } : undefined;
}

export function getServices(t: Translate, projects: WorkProject[] = [], shown: readonly string[] = []): ServicesProps {
  const used = new Set(shown);

  return {
    title: t("title"),
    services: SERVICES.map((key) => {
      const image = coverFor(key, projects, used);
      return {
        key,
        name: t(`items.${key}.name`),
        text: t(`items.${key}.text`),
        family: SERVICE_FAMILY[key],
        ...(image ? { image } : {}),
      };
    }),
  };
}
