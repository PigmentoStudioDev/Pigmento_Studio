import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getTeamMembers } from "@/cms/team";
import { getWorkProjects } from "@/cms/projects";
import { AboutSection } from "@/design-system/components/layout/AboutSection/AboutSection";
import { Section } from "@/design-system/components/layout/Section/Section";
import { AboutClose } from "@/design-system/components/organisms/AboutClose/AboutClose";
import { AboutIntro } from "@/design-system/components/organisms/AboutIntro/AboutIntro";
import { AboutManifesto } from "@/design-system/components/organisms/AboutManifesto/AboutManifesto";
import { AboutNumbers } from "@/design-system/components/organisms/AboutNumbers/AboutNumbers";
import { ClientList } from "@/design-system/components/organisms/ClientList/ClientList";
import { ImageBand } from "@/design-system/components/organisms/ImageBand/ImageBand";
import { Process } from "@/design-system/components/organisms/Process/Process";
import { Team } from "@/design-system/components/organisms/Team/Team";
import { routing } from "@/i18n/routing";
import { getClientRows } from "@/app/clients";
import { BAND_IMAGE_FILENAME } from "@/app/band";
import { getSiteImage } from "@/cms/media";
import { getFigures } from "@/app/figures";
import { getProcess } from "@/app/process";
import { alternatesFor } from "@/app/seo";
import { getTeam } from "@/app/team";

const INTRO_TITLE_ID = "nosotros-titulo";
const PROCESS_TITLE_ID = "proceso";
const NUMBERS_ID = "numeros";
const CLIENTS_ID = "clientes";
const TEAM_TITLE_ID = "equipo";
const CLOSE_ID = "contacto";

/**
 * Nosotros, en composicion editorial propia (referencia: obscurastudio.webflow.io/about).
 *
 * Solo la composicion de esta pagina es nueva: apertura, manifiesto, lista de clientes y
 * cierre viven en organismos de Nosotros. Las secciones compartidas —cifras, proceso,
 * banda y equipo— se renderizan con las mismas props que en la home y no se tocan aqui.
 */
export async function generateMetadata({ params }: PageProps<"/[locale]/nosotros">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "about" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: alternatesFor("/nosotros", locale),
    robots: { index: false, follow: true },
  };
}

export default async function Nosotros({ params }: PageProps<"/[locale]/nosotros">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [t, tServices, tFigures, tTeam, tProcess, members, projects, bandImage] = await Promise.all([
    getTranslations("about"),
    getTranslations("home.services"),
    getTranslations("home.figures"),
    getTranslations("home.team"),
    getTranslations("home.process"),
    getTeamMembers(locale),
    getWorkProjects(locale),
    getSiteImage(BAND_IMAGE_FILENAME, locale),
  ]);
  const team = getTeam(tTeam, members);
  const clients = getClientRows(tServices, projects);

  return (
    <main id="main">
      <Section width="strip" spacing="none" labelledBy={INTRO_TITLE_ID}>
        <AboutIntro title={t("intro.title")} subtitle={t("intro.subtitle")} titleId={INTRO_TITLE_ID} />
      </Section>

      {/* La foto del equipo que estaba en la home. HACK: falta la de la oficina nueva,
          que el cliente pidio junto a esta; entra como segunda banda cuando llegue. */}
      {bandImage ? (
        <Section width="full" spacing="none">
          <ImageBand {...bandImage} alt={t("band.alt")} title={t("band.title")} />
        </Section>
      ) : null}

      <Section width="strip" spacing="loose">
        <AboutManifesto
          statement={t("intro.p1")}
          label={t("manifesto.label")}
          paragraphs={[t("intro.p2"), t("intro.p3"), t("intro.p4")]}
        />
      </Section>

      <Section width="strip" spacing="none">
        <AboutSection label={t("sections.numbers")} labelId={NUMBERS_ID}>
          <AboutNumbers figures={getFigures(tFigures).figures} />
        </AboutSection>
      </Section>

      <Section width="strip" spacing="loose" labelledBy={PROCESS_TITLE_ID}>
        <Process {...getProcess(tProcess)} titleId={PROCESS_TITLE_ID} quietHeader />
      </Section>

      {clients.length > 0 ? (
        <Section width="strip" spacing="none">
          <AboutSection label={t("clients.label")} labelId={CLIENTS_ID}>
            <ClientList items={clients} />
          </AboutSection>
        </Section>
      ) : null}

      {team ? (
        <Section width="strip" spacing="loose" labelledBy={TEAM_TITLE_ID}>
          <Team {...team} titleId={TEAM_TITLE_ID} quietHeader />
        </Section>
      ) : null}

      <Section width="strip" spacing="loose" labelledBy={CLOSE_ID}>
        <AboutClose text={t("close.text")} linkLabel={t("close.link")} href="/contacto" titleId={CLOSE_ID} />
      </Section>
    </main>
  );
}
