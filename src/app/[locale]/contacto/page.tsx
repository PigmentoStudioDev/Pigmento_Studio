import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { alternatesFor } from "@/app/seo";
import { Section } from "@/design-system/components/layout/Section/Section";
import { FinalCta } from "@/design-system/components/organisms/FinalCta/FinalCta";
import { routing } from "@/i18n/routing";
import { sendContact } from "../../contact-action";
import { getFinalCta } from "../../cta";

/**
 * Contacto: la misma llamada final que cierra las demas paginas, aqui como pagina entera
 * y con el copy de Pigmento ("Textos web pigmento", seccion 08).
 *
 * `noindex` mientras el formulario no tenga destino: `sendContact` rechaza en produccion
 * y el formulario lo dice, y una pagina de contacto que no entrega no se ofrece en un
 * buscador. Se quita en el mismo diff que le de destino.
 */
const TITLE_ID = "contacto-titulo";

export async function generateMetadata({ params }: PageProps<"/[locale]/contacto">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "contact" });

  return {
    title: t("metaTitle"),
    alternates: alternatesFor("/contacto", locale),
    robots: { index: false, follow: true },
  };
}

export default async function Contacto({ params }: PageProps<"/[locale]/contacto">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [t, tCta] = await Promise.all([getTranslations("contact"), getTranslations("home.cta")]);

  const cta = getFinalCta(tCta, locale);

  return (
    <main id="main">
      <Section
        width="strip"
        spacing="loose"
        spacingStart="clearance"
        theme={{ light: "dark", dark: "dark" }}
        labelledBy={TITLE_ID}
      >
        <FinalCta
          {...cta}
          label={t("label")}
          title={t("title")}
          titleHighlight={t("titleHighlight")}
          intro={t("intro")}
          titleId={TITLE_ID}
          titleLevel={1}
          highlightFamily="tangerine"
          onSubmit={sendContact}
        />
      </Section>
    </main>
  );
}
