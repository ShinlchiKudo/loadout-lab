// =========================
// Loadout: Anfrage-Formular in Schritten
// Ohne JavaScript stehen alle Schritte untereinander (funktioniert trotzdem).
// Mit JavaScript: ein Schritt nach dem anderen + Zusammenfassung.
// Es wird NICHTS versendet, das kommt erst mit dem Backend (Phase 3).
// =========================
const form = document.querySelector("#request-form");

if (form) {
  const steps = [...form.querySelectorAll(".request-step")];
  const summary = form.querySelector(".request-summary");
  const summaryList = form.querySelector(".summary-list");
  const progress = document.querySelector(".request-progress");
  const stepLabel = progress.querySelector(".request-step-label");
  const bar = progress.querySelector(".request-bar span");
  const backBtn = form.querySelector('[data-action="back"]');
  const nextBtn = form.querySelector('[data-action="next"]');
  const submitBtn = form.querySelector('[data-action="submit"]');
  const notice = form.querySelector(".request-notice");

  // Position 0–4 = Schritte, 5 = Zusammenfassung
  let current = 0;
  const last = steps.length;

  // Ab jetzt prüfen wir selbst (Schritt für Schritt), nicht der Browser beim Absenden
  form.noValidate = true;
  form.classList.add("is-enhanced");
  progress.hidden = false;

  // Discord oder Telefon: nur das passende Feld ist Pflicht
  const talkRadios = form.querySelectorAll('[name="gespraech"]');
  const contactFields = form.querySelectorAll(".contact-field");

  function updateContactFields() {
    const choice = form.querySelector('[name="gespraech"]:checked')?.value;
    contactFields.forEach((field) => {
      field.querySelector("input").required = field.dataset.for === choice;
    });
  }

  talkRadios.forEach((radio) => radio.addEventListener("change", updateContactFields));

  // Klasse aus der Adresse lesen: loadout-anfrage.html?klasse=veteran
  const classRadios = form.querySelectorAll('[name="klasse"]');
  const params = new URLSearchParams(window.location.search);
  const classFromUrl = form.querySelector(
    `[name="klasse"][value="${CSS.escape(params.get("klasse") ?? "")}"]`
  );
  // Unbekannt oder fehlt: "Noch offen" bleibt angehakt (steht so im HTML)
  if (classFromUrl) classFromUrl.checked = true;

  // Wechselt jemand die Klasse, passt sich die Adresse an (Neuladen behält die Wahl)
  classRadios.forEach((radio) =>
    radio.addEventListener("change", () => {
      const url = new URL(window.location.href);
      if (radio.value === "offen") {
        url.searchParams.delete("klasse");
      } else {
        url.searchParams.set("klasse", radio.value);
      }
      history.replaceState(null, "", url);
    })
  );

  function showStep(index) {
    current = index;
    const isSummary = current === last;

    steps.forEach((step, i) => {
      step.hidden = i !== current;
    });
    summary.hidden = !isSummary;

    backBtn.hidden = current === 0;
    nextBtn.hidden = isSummary;
    submitBtn.hidden = !isSummary;
    notice.textContent = "";

    // Fortschritt: "Schritt 2/5" bzw. "Zusammenfassung"
    stepLabel.textContent = isSummary
      ? "Zusammenfassung"
      : `Schritt ${current + 1}/${last}: ${steps[current].dataset.title}`;
    bar.style.width = `${(Math.min(current + 1, last) / last) * 100}%`;

    if (isSummary) buildSummary();
  }

  // Prüft nur die Felder des aktuellen Schritts
  function stepIsValid() {
    if (current === last) return true;
    const fields = steps[current].querySelectorAll("input");
    for (const field of fields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }
    return true;
  }

  // Sichtbaren Text einer Antwort holen (Label statt interner Wert)
  function answerText(input) {
    if (input.type === "radio" || input.type === "checkbox") {
      return input.closest("label").textContent.replace(/\s+/g, " ").trim();
    }
    return input.value.trim();
  }

  function buildSummary() {
    summaryList.replaceChildren();

    // Erste Zeile: die gewählte Klasse
    const chosenClass = form.querySelector('[name="klasse"]:checked');
    const classDt = document.createElement("dt");
    classDt.textContent = "Klasse";
    const classDd = document.createElement("dd");
    classDd.textContent = chosenClass ? answerText(chosenClass) : "Noch offen";
    summaryList.append(classDt, classDd);

    steps.forEach((step) => {
      // Antworten pro Frage sammeln (Radio-Gruppen, Checkboxen, Textfelder)
      const answers = new Map();

      step.querySelectorAll("input").forEach((input) => {
        const isChoice = input.type === "radio" || input.type === "checkbox";
        if (isChoice && !input.checked) return;
        if (!isChoice && !input.value.trim()) return;
        // Felder überspringen, die gerade nicht gelten:
        // Monitor-Kauf ohne Haken bei "neuer Monitor", Telefon wenn Discord gewählt ist usw.
        if (input.closest(".sub-choices") && !form.querySelector("#new-monitor").checked) return;
        const contactField = input.closest(".contact-field");
        if (contactField && !contactField.querySelector("input").required) return;

        const group = input.closest(".choices, .field");
        const labelId = group.getAttribute("aria-labelledby");
        const labelText = group.matches(".field")
          ? group.querySelector("label").textContent
          : labelId
            ? document.getElementById(labelId).textContent
            : group.getAttribute("aria-label");
        // Gruppen ohne eigene Beschriftung (z. B. Leistung): nur die Antwort zeigen
        const label = labelText ? labelText.replace("*", "").trim() : "";

        if (!answers.has(label)) answers.set(label, []);
        answers.get(label).push(answerText(input));
      });

      const dt = document.createElement("dt");
      dt.textContent = step.dataset.title;
      const dd = document.createElement("dd");

      if (answers.size === 0) {
        dd.textContent = "keine Angabe";
      } else {
        dd.textContent = [...answers]
          .map(([label, values]) => (label ? `${label}: ` : "") + values.join(", "))
          .join(" · ");
      }
      summaryList.append(dt, dd);
    });
  }

  nextBtn.addEventListener("click", () => {
    if (stepIsValid()) showStep(current + 1);
  });

  backBtn.addEventListener("click", () => {
    if (current > 0) showStep(current - 1);
  });

  // Enter in einem Textfeld = "Weiter", erst in der Zusammenfassung wird "abgeschickt"
  form.addEventListener("submit", (event) => {
    // Wichtig: sonst lädt die Seite neu und alle Eingaben sind weg
    event.preventDefault();

    if (current < last) {
      if (stepIsValid()) showStep(current + 1);
      return;
    }

    notice.textContent =
      "Vorschau: Anfragen werden noch nicht versendet. Danke fürs Testen!";
  });

  showStep(0);
}
