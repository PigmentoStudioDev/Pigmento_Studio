import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getWorkProjects } from "@/cms/projects";
import { PROJECT_SECTORS } from "@/collections/sectors";
import { alternatesFor } from "@/app/seo";
import { Section } from "@/design-system/components/layout/Section/Section";
import { WorkIndex, type WorkIndexItem } from "@/design-system/components/organisms/WorkIndex/WorkIndex";
import { routing } from "@/i18n/routing";

/**
 * Trabajo: el portafolio publicado en filas de tres columnas (ritmo de la referencia). Indexable: es contenido
 * real, no una pagina de cortesia.
 *
 * El titulo es el de la barra de navegacion, para que la pagina se nombre igual que el
 * enlace que la lleva.
 */
const TITLE_ID = "trabajo-titulo";
const DISCIPLINES = ["branding", "web", "motion", "marketing"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/trabajo">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "nav.estudio" });

  return { title: t("trabajo"), alternates: alternatesFor("/trabajo", locale) };
}

export default async function Trabajo({ params }: PageProps<"/[locale]/trabajo">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [t, tWork, projects] = await Promise.all([
    getTranslations("nav.estudio"),
    getTranslations("home.work"),
    getWorkProjects(locale),
  ]);

  const items: WorkIndexItem[] = projects.map((project) => ({
    slug: project.slug,
    title: project.title,
    image: project.image,
    ...(project.discipline ? { discipline: project.discipline } : {}),
    ...(project.sector ? { sector: project.sector } : {}),
    ...(project.gallery ? { gallery: project.gallery } : {}),
  }));

  // Solo las disciplinas y sectores con proyectos, en el orden fijo: un filtro que da cero
  // resultados es un callejon sin salida.
  const filters = DISCIPLINES.filter((key) => projects.some((project) => project.discipline === key)).map((key) => ({
    value: key,
    label: tWork(`disciplines.${key}`),
  }));
  const sectors = PROJECT_SECTORS.filter(({ key }) => projects.some((project) => project.sector === key)).map(
    ({ key, label }) => ({ value: key, label: label[locale] }),
  );

  return (
    <main id="main">
      <Section width="full" spacing="none" labelledBy={TITLE_ID}>
        <WorkIndex
          items={items}
          filters={filters}
          sectors={sectors}
          title={t("trabajo")}
          titleId={TITLE_ID}
          labels={{
            viewCase: tWork("viewCase"),
            viewGrid: tWork("viewGrid"),
            viewList: tWork("viewList"),
            viewSwitch: tWork("viewSwitch"),
            filterAll: tWork("filterAll"),
            filterSummary: tWork("filterSummary"),
            filterClear: tWork("filterClear"),
            filterDiscipline: tWork("filterDiscipline"),
            filterSector: tWork("filterSector"),
          }}
        />
      </Section>
    </main>
  );
}
