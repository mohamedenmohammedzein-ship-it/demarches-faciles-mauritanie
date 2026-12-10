{
  const { url, publishableKey } = window.portfolioSupabase ?? {};
  const list = document.querySelector("#classement");
  const status = document.querySelector("#source-priorites");
  const simulate = document.querySelector("#simuler");
  const categories = {
    administration: "Administration",
    education: "Éducation",
    sante: "Santé",
    emploi: "Emploi",
    autre: "Autre",
  };
  const sample = { administration: 6, education: 6, sante: 3, emploi: 2, autre: 1 };

  function displayCounts(counts) {
    const ranked = Object.keys(categories).sort((a, b) => counts[b] - counts[a]);
    const max = Math.max(1, counts[ranked[0]]);
    const rows = ranked.map((category) => {
      const item = document.createElement("li");
      const label = document.createElement("span");
      const name = document.createElement("span");
      const count = document.createElement("strong");
      const bar = document.createElement("meter");

      label.className = "ranking-label";
      name.textContent = categories[category];
      count.textContent = counts[category];
      label.append(name, count);
      bar.max = max;
      bar.value = counts[category];
      bar.setAttribute("aria-hidden", "true");
      item.append(label, bar);
      return item;
    });
    list.replaceChildren(...rows);
  }

  async function loadCounts() {
    try {
      const endpoint = new URL("/rest/v1/rpc/service_report_counts", url);
      const response = await fetch(endpoint, { headers: { apikey: publishableKey } });
      if (!response.ok) throw new Error("Statistiques indisponibles");
      const rows = await response.json();
      const counts = Object.fromEntries(Object.keys(categories).map((key) => [key, 0]));
      for (const { category, total } of rows) {
        if (Object.hasOwn(counts, category)) counts[category] = Number(total);
      }
      status.textContent = "Signalements enregistrés dans Supabase, par domaine.";
      simulate.hidden = true;
      displayCounts(counts);
    } catch {
      status.textContent = "Supabase indisponible. La démo affiche des données fictives.";
      simulate.hidden = false;
      displayCounts(sample);
    }
  }

  simulate.addEventListener("click", () => {
    sample.education += 1;
    displayCounts(sample);
    status.textContent = "Simulation : " + sample.education + " signalements fictifs en éducation.";
  });

  if (url && publishableKey?.startsWith("sb_publishable_")) {
    status.textContent = "Chargement des statistiques…";
    document.addEventListener("service-report-created", loadCounts);
    loadCounts();
  } else {
    simulate.hidden = false;
    displayCounts(sample);
  }
}
