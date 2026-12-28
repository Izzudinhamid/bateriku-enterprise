"use strict";

const pageConfiguration = document.documentElement.dataset;
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");

function setMenuOpen(open) {
  navigation.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "Close" : "Menu";
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-header")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

window.matchMedia("(max-width: 1000px)").addEventListener("change", () => setMenuOpen(false));

const vehicleData = {
  VBY4821: {
    registration: "VBY 4821",
    description: "Toyota Hilux · Selangor Regional Office",
    department: "Selangor",
    records: [
      { date: "12 Jun 2026", service: "Scheduled maintenance", cost: 420 },
      { date: "28 Mar 2026", service: "Battery replacement", cost: 280 },
      { date: "14 Jan 2026", service: "Tyre replacement", cost: 560 },
    ],
  },
  JVD2408: {
    registration: "JVD 2408",
    description: "Toyota Vios · Johor Regional Office",
    department: "Johor",
    records: [{ date: "11 Jun 2026", service: "Battery replacement", cost: 280 }],
  },
  PQR6719: {
    registration: "PQR 6719",
    description: "Nissan Almera · Penang Regional Office",
    department: "Penang",
    records: [{ date: "10 Jun 2026", service: "Tyre replacement", cost: 560 }],
  },
};

const registration = document.querySelector("#registration");
const vehicleSearch = document.querySelector("#vehicle-search");
const vehicleResult = document.querySelector("#vehicle-result");
const vehicleNoResults = document.querySelector("#vehicle-no-results");
const money = new Intl.NumberFormat("en-MY", { maximumFractionDigits: 0 });

function renderVehicle(vehicle) {
  vehicleNoResults.hidden = Boolean(vehicle);
  vehicleResult.hidden = !vehicle;
  if (!vehicle) return;

  const total = vehicle.records.reduce((sum, record) => sum + record.cost, 0);
  document.querySelector("#vehicle-plate").textContent = vehicle.registration;
  document.querySelector("#vehicle-description").textContent = vehicle.description;
  document.querySelector("#vehicle-department").textContent = vehicle.department;
  document.querySelector("#vehicle-cost").textContent = `RM ${money.format(total)}`;
  document.querySelector("#vehicle-count").textContent = String(vehicle.records.length);
  document.querySelector("#record-count").textContent = `${vehicle.records.length} ${vehicle.records.length === 1 ? "record" : "records"}`;

  const rows = vehicle.records.map((record) => {
    const row = document.createElement("tr");
    for (const value of [record.date, record.service, `RM ${money.format(record.cost)}`]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  });

  document.querySelector("#service-records").replaceChildren(...rows);
}

vehicleSearch.addEventListener("submit", (event) => {
  event.preventDefault();
  const key = registration.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const vehicle = Object.hasOwn(vehicleData, key) ? vehicleData[key] : null;
  if (vehicle) registration.value = vehicle.registration;
  renderVehicle(vehicle);
});

document.querySelector("#reset-vehicle-search").addEventListener("click", () => {
  registration.value = vehicleData.VBY4821.registration;
  renderVehicle(vehicleData.VBY4821);
  registration.focus();
});

const demoForm = document.querySelector("#demo-form");
const demoHeading = document.querySelector("#form-heading");

document.querySelector('a[href="#demo-form"]').addEventListener("click", (event) => {
  event.preventDefault();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  demoForm.scrollIntoView({ block: "start", behavior: reducedMotion ? "instant" : "smooth" });
  demoHeading.focus({ preventScroll: true });
  history.replaceState(null, "", "#demo-form");
});

const fleetPicker = document.querySelector("#fleet-size-picker");
const fleetDialog = document.querySelector("#fleet-size-dialog");
const fleetValue = document.querySelector("#fleet-size-value");
const fleetText = document.querySelector("#fleet-size-text");
const fleetSizeError = document.querySelector("#fleet-size-error");
const fleetOptions = [...fleetDialog.querySelectorAll("[data-fleet-size]")];

function updateFleetSize(value) {
  fleetValue.value = value;
  fleetText.textContent = value || "Select fleet size";
  fleetPicker.classList.toggle("has-value", Boolean(value));
  fleetPicker.setAttribute("aria-invalid", "false");
  fleetSizeError.hidden = true;
  for (const option of fleetOptions) {
    option.setAttribute("aria-pressed", String(option.dataset.fleetSize === value));
  }
}

fleetPicker.addEventListener("click", () => {
  fleetPicker.setAttribute("aria-expanded", "true");
  fleetDialog.showModal();
  const selected = fleetOptions.find((option) => option.dataset.fleetSize === fleetValue.value);
  (selected || fleetOptions[0]).focus();
});

for (const option of fleetOptions) {
  option.setAttribute("aria-pressed", "false");
  option.addEventListener("click", () => {
    updateFleetSize(option.dataset.fleetSize);
    fleetDialog.close();
  });
}

fleetDialog.addEventListener("close", () => {
  fleetPicker.setAttribute("aria-expanded", "false");
  fleetPicker.focus();
});

for (const input of demoForm.querySelectorAll('input:not([type="hidden"])')) {
  input.addEventListener("input", () => input.setCustomValidity(""));
}

const confirmationDialog = document.querySelector("#confirmation-dialog");
const confirmationTitle = document.querySelector("#confirmation-title");
const confirmationMessage = document.querySelector("#confirmation-message");
const formNote = document.querySelector("#form-note");
const formStatus = document.querySelector("#form-status");
const submitButton = demoForm.querySelector('button[type="submit"]');

if (pageConfiguration.enquiryEndpoint) {
  formNote.textContent = "Our team will contact you about your organisation’s fleet requirements.";
}

demoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  for (const selector of ["#full-name", "#organisation-name"]) {
    const field = demoForm.querySelector(selector);
    field.setCustomValidity(field.value.trim() ? "" : "Please complete this field.");
  }
  if (!demoForm.reportValidity()) return;

  if (!fleetValue.value) {
    fleetPicker.setAttribute("aria-invalid", "true");
    fleetSizeError.hidden = false;
    fleetPicker.focus();
    return;
  }

  formStatus.hidden = true;

  // The private preview has no live enquiry destination. A production integration
  // can provide its authorised endpoint using the data-enquiry-endpoint attribute.
  if (pageConfiguration.enquiryEndpoint) {
    submitButton.disabled = true;
    submitButton.textContent = "Submitting…";
    try {
      const enquiry = Object.fromEntries(new FormData(demoForm));
      const response = await fetch(pageConfiguration.enquiryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiry),
      });
      if (!response.ok) throw new Error("Enquiry submission failed");
      confirmationTitle.textContent = "Request received";
      confirmationMessage.textContent = "Thank you for your interest in Bateriku Enterprise. Our team will contact you to discuss your fleet requirements.";
    } catch {
      formStatus.textContent = "We couldn’t send your request. Please try again.";
      formStatus.hidden = false;
      return;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Submit Request";
    }
  }

  demoForm.reset();
  updateFleetSize("");
  confirmationDialog.showModal();
});

const signInButton = document.querySelector("#enterprise-sign-in");
const signInDialog = document.querySelector("#signin-dialog");

signInButton.addEventListener("click", () => {
  if (pageConfiguration.enterpriseLoginUrl) {
    window.location.assign(pageConfiguration.enterpriseLoginUrl);
  } else {
    signInDialog.showModal();
  }
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });
}
