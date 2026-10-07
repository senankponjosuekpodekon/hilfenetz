import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { getSiteSettings, type SiteSettings } from "@/lib/content";

type LegalSection = { title: string; body?: string[]; items?: string[] };

function applySettingsToBody(body: string[], settings: SiteSettings): string[] {
  return body.map((paragraph) => {
    const replaced = paragraph
      .replaceAll("__LEGAL_FORM__", settings.legalForm || "")
      .replaceAll("__LEGAL_ADDRESS__", settings.legalAddress || "")
      .replaceAll("__LEGAL_REPRESENTATIVE__", settings.legalRepresentative || "")
      .replaceAll("__EMAIL__", settings.contactEmail || "");
    return replaced
      .split("\n")
      .filter((line) => line.trim() !== "")
      .join("\n");
  });
}

export async function LegalPage({ namespace }: { namespace: "conditions" | "privacy" | "imprint" }) {
  const t = await getTranslations("legal");
  const rawSections = t.raw(`${namespace}.sections`) as LegalSection[];
  const settings = await getSiteSettings();

  const sections = rawSections.map((section) => ({ ...section }));

  if (namespace === "imprint") {
    const contact = sections[1];
    if (contact) {
      contact.body = [
        `E-mail : ${settings.contactEmail}`,
        ...(settings.contactPhone ? [`${t("imprint.phoneLabel")} : ${settings.contactPhone}`] : []),
      ];
    }
  }

  if (namespace === "privacy") {
    const responsible = sections[0];
    if (responsible?.body) {
      responsible.body = applySettingsToBody(responsible.body, settings);
    }
  }

  return (
    <div className="py-14 md:py-20">
      <Container className="max-w-3xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">{t(`${namespace}.title`)}</h1>
        <div className="mt-10 space-y-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-navy [&_p]:mt-3 [&_p]:text-base [&_p]:leading-relaxed [&_p]:text-muted [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_li]:text-muted">
          {sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.body?.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
              {section.items ? (
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      </Container>
    </div>
  );
}
