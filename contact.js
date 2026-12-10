const { url, publishableKey } = window.portfolioSupabase ?? {};

if (url && publishableKey?.startsWith("sb_publishable_")) {
  for (const form of document.querySelectorAll("form[data-table]")) {
    const fieldset = form.querySelector("fieldset");
    const status = form.querySelector('[role="status"]');
    const endpoint = new URL("/rest/v1/" + form.dataset.table, url);

    fieldset.disabled = false;
    status.textContent = "";

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const fields = Object.fromEntries(new FormData(form));
      for (const name of Object.keys(fields)) {
        fields[name] = fields[name].trim();
      }
      if (Object.values(fields).some((value) => !value)) {
        status.textContent = "Complète tous les champs avant d’envoyer.";
        return;
      }

      fieldset.disabled = true;
      status.textContent = "Envoi en cours…";
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            apikey: publishableKey,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify(fields),
        });
        if (!response.ok) throw new Error("Échec de l’envoi");
        form.reset();
        if (form.dataset.table === "service_reports") {
          document.dispatchEvent(new Event("service-report-created"));
        }
        status.textContent = "Merci, ton envoi a bien été enregistré.";
      } catch {
        status.textContent = "L’envoi a échoué. Réessaie dans un instant.";
      } finally {
        fieldset.disabled = false;
      }
    });
  }
}
