import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Section } from "@/design-system/components/layout/Section/Section";
import { Figures } from "@/design-system/components/organisms/Figures/Figures";
import { ProjectCredits } from "@/design-system/components/organisms/ProjectCredits/ProjectCredits";
import { CaseSplit } from "@/design-system/components/organisms/CaseSplit/CaseSplit";
import { ProjectQuote } from "@/design-system/components/organisms/ProjectQuote/ProjectQuote";
import { getProjectBySlug, getProjectSlugs, getWorkProjects } from "@/cms/projects";
import { routing } from "@/i18n/routing";
import { alternatesFor } from "@/app/seo";
import { buildProjectCase, caseRows, nextProject, type ProjectCaseExtras } from "@/app/project-case";
import { mockCaseExtras } from "@/app/project-case.mock";

/**
 * Un caso del portfolio en profundidad. Son contenido real del CMS, no borradores, asi
 * que se prerenderizan e indexan: un caso que el buscador no ve no sirve de prueba.
 *
 * `dynamicParams = false` igual que los legales: cualquier slug que no este publicado
 * en el build es un 404 estatico. Un proyecto nuevo aparece en el siguiente despliegue.
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return routing.locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/trabajo/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const project = await getProjectBySlug(slug, locale);
  if (!project) return {};

  const { cover } = project;
  return {
    title: project.title,
    // Sin resumen no se inventa una descripcion: el buscador usa su propio extracto.
    ...(project.summary ? { description: project.summary } : {}),
    alternates: alternatesFor(`/trabajo/${slug}`, locale),
    openGraph: {
      images: [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt }],
    },
  };
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/trabajo/[slug]">) {
  const { locale, slug } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const project = await getProjectBySlug(slug, locale);
  // Un borrador no llega aqui (overrideAccess: false): sale por este 404, igual que un slug
  // que no existe.
  if (!project) notFound();

  const t = await getTranslations("project");
  // Las disciplinas ya estan traducidas para el strip de la home; no se duplican.
  const tWork = await getTranslations("home.work");
  // El CMS manda en cuanto trae capitulos; el mock solo cubre en desarrollo los casos sin texto.
  const extras: ProjectCaseExtras =
    project.chapters.length > 0 ? { sector: project.industry, chapters: project.chapters } : mockCaseExtras(locale);
  const projectCase = buildProjectCase(project.gallery, extras);
  const next = nextProject(await getWorkProjects(locale), slug);

  const facts = [
    { term: t("client"), value: project.client },
    ...(project.year !== undefined ? [{ term: t("year"), value: String(project.year) }] : []),
    ...(projectCase.sector ? [{ term: t("sector"), value: projectCase.sector }] : []),
    ...(project.categories.length > 0
      ? [{ term: t("services"), value: project.categories.map((category) => t(`categories.${category}`)).join(" · ") }]
      : []),
    ...(projectCase.location ? [{ term: t("location"), value: projectCase.location }] : []),
  ];
  // El caso partido no separa capitulos, galeria y tira: todo el trabajo va en la
  // rejilla, en el orden del caso, y el texto en el panel.
  const rows = caseRows(project.cover, [
    ...projectCase.chapters.flatMap((chapter) => chapter.media),
    ...projectCase.gallery,
    ...projectCase.strip.map((piece) => ({ layout: "single" as const, pieces: [piece] })),
  ]);
  const hasCredits = projectCase.credits.length > 0 || projectCase.awards.length > 0 || projectCase.liveUrl;

  return (
    <main id="main">
      {/* Clara en los dos modos: es la pagina calcada de zapiensdesign.com, que solo
          tiene modo claro (decision de Karen, 2026-12-07). */}
      <Section width="full" spacing="none" theme={{ light: "light", dark: "light" }} labelledBy="proyecto">
        <CaseSplit
          titleId="proyecto"
          title={project.title}
          tagline={projectCase.tagline}
          summary={project.summary}
          back={{ label: t("back"), href: "/trabajo" }}
          rows={rows}
          facts={[
            ...(project.discipline ? [{ term: t("discipline"), value: tWork(`disciplines.${project.discipline}`) }] : []),
            ...facts,
          ]}
          factsLabel={t("facts")}
          sections={projectCase.chapters}
          panelLabel={t("panel")}
          galleryLabel={t("gallery")}
          {...(next ? { next: { label: t("next"), title: next.title, href: `/trabajo/${next.slug}`, image: next.image } } : {})}
        />
      </Section>

      {projectCase.results.length > 0 ? (
        <Section width="wide" labelledBy="resultados">
          <Figures titleId="resultados" title={t("results")} figures={projectCase.results} />
        </Section>
      ) : null}

      {projectCase.quote ? (
        <Section width="wide">
          <ProjectQuote {...projectCase.quote} />
        </Section>
      ) : null}

      {hasCredits ? (
        <Section width="wide" labelledBy="creditos">
          <ProjectCredits
            titleId="creditos"
            title={t("credits")}
            credits={projectCase.credits}
            awardsTitle={t("awards")}
            awards={projectCase.awards}
            {...(projectCase.liveUrl ? { live: { label: t("live"), href: projectCase.liveUrl } } : {})}
          />
        </Section>
      ) : null}

    </main>
  );
}
