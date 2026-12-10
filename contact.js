const contact = document.querySelector("#contact-form");
if (contact) {
  const fieldset = contact.querySelector("fieldset");
  const status = contact.querySelector('[role="status"]');
  fetch("/api/health").then((response) => response.json()).then(({ configured }) => {
    fieldset.disabled = !configured;
    if (configured) status.textContent = "";
  }).catch(() => {});
  contact.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(contact));
    fieldset.disabled = true;
    status.textContent = "Envoi en cours…";
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error();
      contact.reset();
      status.textContent = "Message enregistré.";
    } catch {
      status.textContent = "Envoi impossible. Vérifie les champs ou réessaie plus tard.";
    } finally {
      fieldset.disabled = false;
    }
  });
}
