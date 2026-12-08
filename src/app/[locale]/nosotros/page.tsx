import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getTeamMembers } from "@/cms/team";
import { AboutSection } from "@/design-system/components/layout/AboutSection/AboutSection";
import { Section } from "@/design-system/components/layout/Section/Section";
import { AboutIntro } from "@/design-system/components/organisms/AboutIntro/AboutIntro";
import { AboutNumbers } from "@/design-system/components/organisms/AboutNumbers/AboutNumbers";
import { ImageBand } from "@/design-system/components/organisms/ImageBand/ImageBand";
import { Faq } from "@/design-system/components/organisms/Faq/Faq";
import { ServicesList } from "@/design-system/components/organisms/ServicesList/ServicesList";
import { Team } from "@/design-system/components/organisms/Team/Team";
import { TestimonialCards } from "@/design-system/components/organisms/TestimonialCards/TestimonialCards";
import { Marquee } from "@/design-system/components/molecules/Marquee/Marquee";
import { routing } from "@/i18n/routing";
import { getServicesList } from "@/app/about";
import { BAND_IMAGE_FILENAME } from "@/app/band";
import { getSiteImage } from "@/cms/media";
import { getFaq } from "@/app/faq";
import { getFigures } from "@/app/figures";
import { alternatesFor } from "@/app/seo";
import { getTeam } from "@/app/team";
import { getHomeTestimonials } from "@/app/testimonials";
import { CLIENT_LOGOS } from "@/app/client-logos";

const INTRO_TITLE_ID = "nosotros-titulo";
const SERVICES_ID = "servicios";
const NUMBERS_ID = "numeros";
const TEAM_TITLE_ID = "equipo";
const FAQ_TITLE_ID = "faq";
const TESTIMONIALS_TITLE_ID = "testimonios";

/**
 * Nosotros. Parte de la estructura de la pagina About de la referencia (byhuman.mx/about)
 * y la completa con lo que Pigmento ya tiene escrito: los testimonios y las preguntas
 * frecuentes.
 *
 * Orden (ronda 2 de Pigmento, 2026-11-23): apertura, foto del equipo, numeros,
 * servicios, equipo, testimonios y preguntas. El contacto es el panel del "Hablemos",
 * como en la home. La comparacion con agencia y
 * freelance salio: el cliente no la incluyo en el orden nuevo. El proceso salio en la
 * ronda 3 (2026-12-07): el cliente lo ve repetido; sigue en la home.
 *
 * Sigue fuera de la referencia, a proposito: Press (no hay blog) y Clients (sin logos en el
 * CMS, y su titular gigante no es de esta pagina).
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

  const [t, tServices, tFigures, tTeam, tTestimonials, tFaq, members, bandImage] =
    await Promise.all([
      getTranslations("about"),
      getTranslations("home.services"),
      getTranslations("home.figures"),
      getTranslations("home.team"),
      getTranslations("home.testimonials"),
      getTranslations("home.faq"),
      getTeamMembers(locale),
      getSiteImage(BAND_IMAGE_FILENAME, locale),
    ]);
  const team = getTeam(tTeam, members);
  const testimonials = getHomeTestimonials(tTestimonials);

  return (
    <main id="main">
      {/* Con el ritmo de la home (2026-12-07): todo a la medida de la frase del
          manifiesto y con el mismo aire entre bloques. La apertura no lleva aire
          arriba porque ya trae el suyo bajo la cabecera fija. */}
      <Section width="measure" spacing="loose" spacingStart="none" labelledBy={INTRO_TITLE_ID}>
        <AboutIntro
          label={t("title")}
          title={t("intro.title")}
          subtitle={t("intro.subtitle")}
          titleHighlight={t("intro.titleHighlight")}
          highlightFamily="periwinkle"
          paragraphs={[t("intro.p1"), t("intro.p2"), t("intro.p3"), t("intro.p4")]}
          titleId={INTRO_TITLE_ID}
        />
      </Section>

      {/* La foto del equipo que estaba en la home. HACK: falta la de la oficina nueva,
          que el cliente pidio junto a esta; entra como segunda banda cuando llegue. */}
      {bandImage ? (
        <Section width="full" spacing="none">
          <ImageBand {...bandImage} alt={t("band.alt")} title={t("band.title")} />
        </Section>
      ) : null}

      <Section width="measure" spacing="loose">
        <AboutSection label={t("sections.numbers")} labelId={NUMBERS_ID}>
          <AboutNumbers figures={getFigures(tFigures).figures} />
        </AboutSection>
      </Section>

      <Section width="measure" spacing="loose" spacingStart="none">
        <AboutSection label={t("sections.services")} labelId={SERVICES_ID}>
          <ServicesList items={getServicesList(tServices)} />
        </AboutSection>
      </Section>

      {team ? (
        <Section width="measure" spacing="loose" labelledBy={TEAM_TITLE_ID}>
          <Team {...team} titleId={TEAM_TITLE_ID} />
        </Section>
      ) : null}

      {/* Las resenas y la tira de clientes como en la home: mismo bloque, mismos
          marcadores hasta que lleguen las reales (Karen, 2026-12-07). */}
      {testimonials.testimonials.length > 0 ? (
        <Section width="full" spacing="loose" spacingEnd="none" labelledBy={TESTIMONIALS_TITLE_ID}>
          <TestimonialCards {...testimonials} titleId={TESTIMONIALS_TITLE_ID} highlightFamily="pink" />
        </Section>
      ) : null}

      <Section width="full" spacing="none">
        <Marquee
          kind="logos"
          direction="left"
          theme={{ light: "light", dark: "dark" }}
          logoTone="color"
          items={[...CLIENT_LOGOS]}
        />
      </Section>

      {/* Con la cabecera entera, como en las paginas de servicio. La llamada final ya
          no es un formulario: el "Hablemos" abre el panel de contacto, como en la home. */}
      <Section width="measure" spacing="loose" labelledBy={FAQ_TITLE_ID}>
        <Faq {...getFaq(tFaq)} titleId={FAQ_TITLE_ID} highlightFamily="lime" />
      </Section>
    </main>
  );
}
