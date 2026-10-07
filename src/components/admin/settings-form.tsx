"use client";

import { useActionState } from "react";
import { saveSettings } from "@/features/admin/actions";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/content";

export function SettingsForm({
  contactEmail,
  contactPhone,
  legalForm,
  legalAddress,
  legalRepresentative,
}: SiteSettings) {
  const [state, action, pending] = useActionState(saveSettings, { status: "idle" });

  return (
    <form action={action} className="space-y-5">
      <Field label="E-mail de contact" hint="Affiché sur la page Contact publique.">
        <Input type="email" name="contactEmail" defaultValue={contactEmail} />
      </Field>
      <Field label="Téléphone / WhatsApp" hint="Laissez vide pour afficher « À communiquer prochainement ».">
        <Input type="tel" name="contactPhone" defaultValue={contactPhone} />
      </Field>
      <Field label="Forme juridique" hint="Ex. : Einzelunternehmen, UG, GmbH, Verein…">
        <Input name="legalForm" defaultValue={legalForm} />
      </Field>
      <Field label="Adresse juridique complète" hint="Adresse légale affichée dans les mentions légales et la confidentialité.">
        <Input name="legalAddress" defaultValue={legalAddress} />
      </Field>
      <Field label="Représentant(e) légal(e)" hint="Prénom, nom et fonction.">
        <Input name="legalRepresentative" defaultValue={legalRepresentative} />
      </Field>
      {state.status === "success" ? (
        <p className="rounded-xl border border-positive/30 bg-positive-soft px-4 py-3 text-sm text-positive">
          Paramètres enregistrés.
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
