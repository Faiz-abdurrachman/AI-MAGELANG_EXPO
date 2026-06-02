window.SorceryApp = window.SorceryApp || {};

window.SorceryApp.BOOKING_GAS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbws9qsL46XgGhxOsFZKjZMovwlEeTkjX2r7-ql-zcx4yOz9cBlANZRcsoC5SeYKo9mRHw/exec';

window.SorceryApp.booking = function () {
  return `
    <section class="section booking" id="seat-booking">
      <div class="container">
        <div class="booking__head reveal">
          <h2 class="section-title">Book Your Seat & Explore Venue</h2>
          <p class="section-subtitle">Pilih kursi, booth, atau area workshop favoritmu melalui denah interaktif Magelang AI Expo.</p>
        </div>

        <div class="booking__layout">
          <div class="booking__map-card reveal">
            <div class="booking__toolbar">
              <div>
                <p class="booking__kicker">Venue Map</p>
                <h3>Magelang AI Expo Floor Plan</h3>
              </div>
              <div class="booking__filters" id="booking-filters" aria-label="Filter area venue"></div>
            </div>

            <div class="venue-map" aria-label="Interactive venue and seat map">
              <div class="venue-map__title">
                <strong>MAGELANG AI EXPO</strong>
                <span>Seating & Alur Acara</span>
              </div>

              <div class="venue-floor venue-floor--upper">
                <div class="venue-zone venue-zone--stage" data-zone="stage">
                  <span>Panggung</span>
                  <strong>Founder Stage</strong>
                  <small>Pitch, keynote, closing</small>
                </div>

                <div class="venue-zone venue-zone--vip" data-zone="vip">
                  <div class="venue-zone__label">
                    <span>VIP Seats</span>
                    <small>Area kursi tamu VIP</small>
                  </div>
                  <div class="seat-grid seat-grid--vip" id="booking-vip"></div>
                </div>

                <div class="venue-zone venue-zone--seats" data-zone="seat">
                  <div class="venue-zone__label">
                    <span>Seating Area</span>
                    <small>Main audience</small>
                  </div>
                  <div class="seat-grid" id="booking-seats"></div>
                </div>

                <div class="venue-zone venue-zone--booths" data-zone="booth">
                  <div class="venue-zone__label">
                    <span>Exhibition Area</span>
                    <small>Booth / stand produk AI</small>
                  </div>
                  <div class="booth-grid" id="booking-booths"></div>
                </div>

                <div class="venue-zone venue-zone--photo" data-zone="photo">
                  <span>Photobooth Area</span>
                  <strong>Photo Spot</strong>
                </div>

                <div class="venue-zone venue-zone--hall-entry" data-zone="entrance">
                  <span>Entrance / Exit</span>
                  <strong>Main Door</strong>
                </div>

                <div class="venue-flow venue-flow--purple venue-flow--seat-a"></div>
                <div class="venue-flow venue-flow--purple venue-flow--seat-b"></div>
                <div class="venue-flow venue-flow--purple venue-flow--expo-a"></div>
                <div class="venue-flow venue-flow--purple venue-flow--expo-b"></div>
              </div>

              <div class="venue-floor venue-floor--lower">
                <div class="venue-zone venue-zone--main-entrance" data-zone="entrance">
                  <span>Entrance</span>
                  <strong>Gate</strong>
                </div>

                <div class="venue-zone venue-zone--registration" data-zone="registration">
                  <span>Registration Desk</span>
                  <strong>Check-in</strong>
                </div>

                <div class="venue-zone venue-zone--bar" data-zone="hospitality">
                  <span>Island Bar</span>
                  <strong>Hospitality</strong>
                </div>

                <div class="venue-zone venue-zone--dining" data-zone="hospitality">
                  <span>VIP Dining Area</span>
                  <strong>VIP & Hospitality</strong>
                </div>

                <div class="venue-zone venue-zone--restroom" data-zone="restroom">
                  <span>Restroom Area</span>
                  <strong>Facilities</strong>
                </div>

                <div class="venue-zone venue-zone--workshop" data-zone="workshop">
                  <div class="venue-zone__label">
                    <span>Classroom / Workshop Area</span>
                    <small>Area edukasi & hands-on session</small>
                  </div>
                  <div class="workshop-grid" id="booking-workshops"></div>
                </div>

                <div class="venue-zone venue-zone--smoking" data-zone="facility">
                  <span>Indoor Smoking Area</span>
                  <strong>Facility</strong>
                </div>

                <div class="venue-flow venue-flow--green venue-flow--reg-a"></div>
                <div class="venue-flow venue-flow--green venue-flow--reg-b"></div>
                <div class="venue-flow venue-flow--purple venue-flow--to-stage"></div>
              </div>
            </div>
          </div>

          <aside class="booking__side reveal">
            <div class="booking__panel" id="booking-detail">
              <p class="booking__panel-label">Selection Detail</p>
              <div class="booking__empty">
                <strong>Pilih exhibition stand</strong>
                <span>Klik stand pada Exhibition Area untuk melihat detail dan mulai reservasi.</span>
              </div>
            </div>

            <form class="booking__form" id="booking-form" novalidate>
              <div class="booking__form-head">
                <p class="booking__panel-label">Booking Form</p>
                <h3>Data Peserta</h3>
              </div>

              <div class="form__field">
                <label class="form__label" for="booking-name">Nama Lengkap</label>
                <input class="form__input" id="booking-name" name="name" type="text" autocomplete="name">
                <span class="form__error" data-booking-error="name"></span>
              </div>

              <div class="form__field">
                <label class="form__label" for="booking-email">Email</label>
                <input class="form__input" id="booking-email" name="email" type="email" autocomplete="email">
                <span class="form__error" data-booking-error="email"></span>
              </div>

              <div class="form__field">
                <label class="form__label" for="booking-phone">Nomor WhatsApp</label>
                <input class="form__input" id="booking-phone" name="phone" type="tel" autocomplete="tel" placeholder="+62...">
                <span class="form__error" data-booking-error="phone"></span>
              </div>

              <div class="form__field">
                <label class="form__label" for="booking-org">Instansi</label>
                <input class="form__input" id="booking-org" name="organization" type="text" autocomplete="organization">
                <span class="form__error" data-booking-error="organization"></span>
              </div>

              <div class="form__field">
                <label class="form__label" for="booking-category">Kategori Peserta</label>
                <select class="form__select" id="booking-category" name="category">
                  <option value="">Pilih kategori...</option>
                  <option>Founder / Builder</option>
                  <option>Business Owner</option>
                  <option>Investor / Partner</option>
                  <option>Community Member</option>
                </select>
                <span class="form__error" data-booking-error="category"></span>
              </div>

              <button class="btn btn-holographic booking__reserve" type="submit">Reserve Selected Stand</button>
            </form>

          </aside>
        </div>
      </div>
    </section>
  `;
};

window.SorceryApp.bookingInit = function () {
  const root = document.getElementById("seat-booking");
  if (!root) return;

  const visualBookedSeats = ["A3", "B4", "C2", "VIP-2", "VIP-7", "WS-02"];
  const fallbackBookedBooths = ["BOOTH-01", "BOOTH-04", "BOOTH-11", "BOOTH-14"];

  const state = {
    selectedSeat: null,
    selectedArea: "all",
    bookedSeats: [...visualBookedSeats, ...fallbackBookedBooths],
    lastTicket: null
  };

  const sessions = {
    vip: { area: "VIP Seats", session: "Walikota & Pengusaha", time: "11:20 - 12:00" },
    seat: { area: "Seating Area", session: "Founder Stage & Expo Talk", time: "10:35 - 12:45" },
    booth: { area: "Exhibition Booth / Stand Area", session: "Expo Activity & Networking", time: "13:30 - 14:30" },
    workshop: { area: "Classroom / Workshop Area", session: "Workshop & Business Matching", time: "12:00 - 13:30" }
  };

  const items = [
    ...makeSeats("VIP", 10, "vip"),
    ...makeSeats("A", 8, "seat"),
    ...makeSeats("B", 8, "seat"),
    ...makeSeats("C", 8, "seat"),
    ...makeSeats("D", 8, "seat"),
    ...makeNumbered("BOOTH", 16, "booth"),
    ...makeNumbered("WS", 18, "workshop")
  ];

  const filters = [
    { label: "All", value: "all" },
    { label: "VIP", value: "vip" },
    { label: "Seats", value: "seat" },
    { label: "Booths", value: "booth" },
    { label: "Workshop", value: "workshop" }
  ];

  const filterWrap = root.querySelector("#booking-filters");
  const detail = root.querySelector("#booking-detail");
  const form = root.querySelector("#booking-form");
  const vipWrap = root.querySelector("#booking-vip");
  const seatWrap = root.querySelector("#booking-seats");
  const boothWrap = root.querySelector("#booking-booths");
  const workshopWrap = root.querySelector("#booking-workshops");
  const GAS_URL = window.SorceryApp.BOOKING_GAS_ENDPOINT;

  filterWrap.innerHTML = filters.map((filter) => `
    <button class="booking-filter${filter.value === state.selectedArea ? " is-active" : ""}" type="button" data-filter="${filter.value}">
      ${filter.label}
    </button>
  `).join("");

  renderMap();
  renderDetail();
  syncBookedSeats();

  filterWrap.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    state.selectedArea = button.dataset.filter;
    root.querySelectorAll(".booking-filter").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.filter === state.selectedArea);
    });
    renderMap();
  });

  root.addEventListener("click", (event) => {
    const ticketButton = event.target.closest("#booking-download-ticket");
    if (ticketButton && state.lastTicket) {
      downloadTicket(state.lastTicket);
      return;
    }

    const button = event.target.closest("[data-booking-id]");
    if (!button || button.disabled || button.dataset.bookingType !== "booth") return;
    const item = items.find((entry) => entry.id === button.dataset.bookingId);
    if (!item) return;
    state.selectedSeat = item;
    renderMap();
    renderDetail();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();

    if (!state.selectedSeat) {
      renderDetail("Pilih exhibition stand terlebih dahulu.");
      return;
    }

    const data = new FormData(form);
    let valid = true;
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const organization = String(data.get("organization") || "").trim();
    const category = String(data.get("category") || "").trim();

    if (!name) { showError("name", "Nama lengkap wajib diisi."); valid = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showError("email", "Format email tidak valid."); valid = false; }
    if (!phone) { showError("phone", "Nomor WhatsApp wajib diisi."); valid = false; }
    else if (!/^\+?[\d\s\-()]{6,30}$/.test(phone)) { showError("phone", "Format nomor tidak valid."); valid = false; }
    if (!organization) { showError("organization", "Instansi wajib diisi."); valid = false; }
    if (!category) { showError("category", "Pilih kategori peserta."); valid = false; }

    if (!valid) return;

    const selected = state.selectedSeat;
    const meta = sessions[selected.type];
    const submitBtn = form.querySelector(".booking__reserve");
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = "Mengirim Booking...";
    submitBtn.disabled = true;

    const payload = {
      type: "booking",
      name: name,
      email: email,
      phone: phone,
      organization: organization,
      category: category,
      boothId: selected.id,
      boothLabel: selected.label,
      area: meta.area,
      session: meta.session,
      time: meta.time
    };

    fetch(GAS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload)
    })
    .then((res) => res.json())
    .then((result) => {
      if (!result.success) {
        throw new Error(result.error || "Booking gagal dikirim.");
      }

      const code = result.bookingCode || `MAE-${selected.id.replace(/[^A-Z0-9]/g, "")}-${Date.now().toString().slice(-4)}`;
      const ticket = {
        name: name,
        email: email,
        phone: phone,
        organization: organization,
        category: category,
        boothId: selected.id,
        boothLabel: selected.label,
        bookingCode: code,
        area: meta.area,
        session: meta.session,
        time: meta.time,
        event: "Magelang AI Expo 2026",
        date: "4 Juni 2026",
        venue: "Lokal Folk Cafe, Magelang"
      };

      state.bookedSeats.push(selected.id);
      state.selectedSeat = null;
      state.lastTicket = ticket;
      renderMap();
      form.reset();

      detail.innerHTML = `
        <p class="booking__panel-label">Confirmation</p>
        <div class="booking-confirm">
          <span class="booking-confirm__badge">Booking Confirmed</span>
          <h3>${escapeHtml(name)}</h3>
          <dl>
            <div><dt>Stand</dt><dd>${escapeHtml(selected.id)}</dd></div>
            <div><dt>Area</dt><dd>${escapeHtml(meta.area)}</dd></div>
            <div><dt>Booking Code</dt><dd>${escapeHtml(code)}</dd></div>
            <div><dt>Session</dt><dd>${escapeHtml(meta.session)}</dd></div>
          </dl>
          <button class="btn btn--solid booking-confirm__ticket" id="booking-download-ticket" type="button">Download E-Ticket</button>
        </div>
      `;
    })
    .catch((err) => {
      alert(err.message || "Booking gagal dikirim. Silakan coba lagi.");
    })
    .finally(() => {
      submitBtn.textContent = originalBtnText;
      submitBtn.disabled = false;
    });
  });

  function renderMap() {
    vipWrap.innerHTML = renderItems(items.filter((item) => item.type === "vip"));
    seatWrap.innerHTML = renderItems(items.filter((item) => item.type === "seat"));
    boothWrap.innerHTML = renderItems(items.filter((item) => item.type === "booth"));
    workshopWrap.innerHTML = renderItems(items.filter((item) => item.type === "workshop"));

    root.querySelectorAll("[data-zone]").forEach((zone) => {
      const zoneType = zone.dataset.zone;
      const active = state.selectedArea === "all" || state.selectedArea === zoneType;
      zone.classList.toggle("is-muted", !active && ["vip", "seat", "booth", "workshop"].includes(zoneType));
    });
  }

  function renderItems(list) {
    return list.map((item) => {
      const status = getStatus(item);
      const isMuted = state.selectedArea !== "all" && state.selectedArea !== item.type;
      const label = item.type === "booth"
        ? item.label.replace(" ", "<br>")
        : item.label;
      return `
        <button
          class="booking-unit booking-unit--${item.type} is-${status}${isMuted ? " is-muted" : ""}"
          type="button"
          ${item.type === "booth" ? `data-booking-id="${item.id}" data-booking-type="booth"` : ""}
          aria-label="${item.id} ${status}"
          ${status === "booked" || item.type !== "booth" ? "disabled" : ""}
        >
          ${label}
        </button>
      `;
    }).join("");
  }

  function renderDetail(message) {
    if (!state.selectedSeat) {
      detail.innerHTML = `
        <p class="booking__panel-label">Selection Detail</p>
        <div class="booking__empty${message ? " is-warning" : ""}">
          <strong>${message ? "Belum ada pilihan" : "Pilih exhibition stand"}</strong>
          <span>${message || "Klik stand pada Exhibition Area untuk melihat detail dan mulai reservasi."}</span>
        </div>
      `;
      return;
    }

    const selected = state.selectedSeat;
    const meta = sessions[selected.type];
    const status = getStatus(selected);
    detail.innerHTML = `
      <p class="booking__panel-label">Selection Detail</p>
      <div class="booking-choice">
        <div class="booking-choice__top">
          <span class="booking-choice__code">${selected.id}</span>
          <span class="booking-status booking-status--${status}">${status}</span>
        </div>
        <dl>
          <div><dt>Area</dt><dd>${meta.area}</dd></div>
          <div><dt>Sesi acara</dt><dd>${meta.session}</dd></div>
          <div><dt>Waktu</dt><dd>${meta.time}</dd></div>
        </dl>
        <button class="btn btn--solid booking-choice__reserve" type="button" id="booking-reserve-jump">Reserve</button>
      </div>
    `;

    const jump = detail.querySelector("#booking-reserve-jump");
    if (jump) {
      jump.addEventListener("click", () => {
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        const first = form.querySelector("input, select");
        if (first) first.focus({ preventScroll: true });
      });
    }
  }

  function getStatus(item) {
    if (state.bookedSeats.includes(item.id)) return "booked";
    if (state.selectedSeat && state.selectedSeat.id === item.id) return "selected";
    if (item.type === "vip") return "vip";
    return "available";
  }

  function makeSeats(row, total, type) {
    return Array.from({ length: total }, (_, index) => {
      const id = type === "vip" ? `${row}-${index + 1}` : `${row}${index + 1}`;
      return { id, label: `${index + 1}`, type };
    });
  }

  function makeNumbered(prefix, total, type) {
    return Array.from({ length: total }, (_, index) => {
      const id = `${prefix}-${String(index + 1).padStart(2, "0")}`;
      const label = type === "booth" ? `BOOTH ${index + 1}` : String(index + 1).padStart(2, "0");
      return { id, label, type };
    });
  }

  function showError(name, message) {
    const el = form.querySelector(`[data-booking-error="${name}"]`);
    if (el) el.textContent = message;
  }

  function clearErrors() {
    form.querySelectorAll("[data-booking-error]").forEach((el) => {
      el.textContent = "";
    });
  }

  function syncBookedSeats() {
    if (!GAS_URL || GAS_URL === "PASTE_BOOKING_WEB_APP_URL_HERE") return;

    fetch(GAS_URL, { method: "GET" })
      .then((res) => res.json())
      .then((result) => {
        if (!result.success || !Array.isArray(result.bookedSeats)) return;

        const merged = new Set([...visualBookedSeats, ...fallbackBookedBooths]);
        result.bookedSeats.forEach((boothId) => {
          if (typeof boothId === "string" && boothId) merged.add(boothId);
        });

        state.bookedSeats = Array.from(merged);
        if (state.selectedSeat && state.bookedSeats.includes(state.selectedSeat.id)) {
          state.selectedSeat = null;
        }
        renderMap();
        renderDetail();
      })
      .catch(() => {
        console.warn("Booking sync failed. Using local default booked seats.");
      });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function downloadTicket(ticket) {
    const qrData = [
      `Booking Code: ${ticket.bookingCode}`,
      `Name: ${ticket.name}`,
      `Email: ${ticket.email}`,
      `WhatsApp: ${ticket.phone}`,
      `Organization: ${ticket.organization}`,
      `Category: ${ticket.category}`,
      `Booth: ${ticket.boothId}`,
      `Session: ${ticket.session}`,
      `Time: ${ticket.time}`,
      `Event: ${ticket.event}`,
      `Date: ${ticket.date}`,
      `Venue: ${ticket.venue}`
    ].join("\n");
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=18&data=${encodeURIComponent(qrData)}`;
    const qrImage = new Image();
    qrImage.crossOrigin = "anonymous";
    qrImage.onload = () => renderTicketJpg(ticket, qrImage);
    qrImage.onerror = () => alert("QR code gagal dimuat. Coba lagi saat koneksi internet stabil.");
    qrImage.src = qrUrl;
  }

  function renderTicketJpg(ticket, qrImage) {
    const scale = 2;
    const width = 1080;
    const height = 700;
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;

    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    const navy = "#061426";
    const panel = "#0f2238";
    const cyan = "#38bdf8";
    const text = "#f8fafc";
    const muted = "#9fb4ca";

    ctx.fillStyle = navy;
    ctx.fillRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#082f49");
    gradient.addColorStop(0.52, "#0f172a");
    gradient.addColorStop(1, "#111827");
    roundRect(ctx, 34, 34, width - 68, height - 68, 30, gradient);

    ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
    ctx.lineWidth = 2;
    strokeRoundRect(ctx, 34, 34, width - 68, height - 68, 30);

    ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
    ctx.beginPath();
    ctx.arc(916, 106, 170, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cyan;
    ctx.font = "800 18px Arial";
    ctx.fillText("MAGELANG AI EXPO 2026", 78, 92);

    ctx.fillStyle = text;
    ctx.font = "900 44px Arial";
    ctx.fillText("Booth Booking", 78, 150);
    ctx.fillText("E-Ticket", 78, 202);

    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    roundRect(ctx, 78, 236, 560, 70, 16, "rgba(255, 255, 255, 0.08)");
    ctx.fillStyle = muted;
    ctx.font = "700 14px Arial";
    ctx.fillText("BOOKING CODE", 104, 264);
    ctx.fillStyle = text;
    ctx.font = "900 24px Arial";
    ctx.fillText(ticket.bookingCode, 104, 292);

    const rows = [
      ["Nama", ticket.name],
      ["Booth", ticket.boothId],
      ["Instansi", ticket.organization],
      ["Kategori", ticket.category],
      ["Session", `${ticket.session} - ${ticket.time}`],
      ["Venue", `${ticket.venue} - ${ticket.date}`]
    ];

    let y = 344;
    rows.forEach(([label, value]) => {
      ctx.fillStyle = cyan;
      ctx.font = "800 13px Arial";
      ctx.fillText(label.toUpperCase(), 78, y);
      ctx.fillStyle = text;
      ctx.font = "700 19px Arial";
      drawClampedText(ctx, value, 78, y + 27, 610);
      y += 50;
    });

    roundRect(ctx, 718, 116, 284, 382, 24, panel);
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 744, 148, 232, 232, 18, "#ffffff");
    ctx.drawImage(qrImage, 760, 164, 200, 200);

    ctx.fillStyle = text;
    ctx.font = "900 20px Arial";
    ctx.textAlign = "center";
    ctx.fillText(ticket.boothId, 860, 422);
    ctx.fillStyle = muted;
    ctx.font = "600 13px Arial";
    ctx.fillText("Scan untuk validasi booking", 860, 450);
    ctx.textAlign = "left";

    ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
    roundRect(ctx, 718, 582, 284, 42, 999, "rgba(255, 255, 255, 0.09)");
    ctx.fillStyle = muted;
    ctx.font = "700 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Tunjukkan e-ticket saat registrasi ulang", 860, 608);
    ctx.textAlign = "left";

    const link = document.createElement("a");
    try {
      link.href = canvas.toDataURL("image/jpeg", 0.94);
    } catch (err) {
      console.error("Ticket export failed:", err);
      alert("E-ticket gagal diunduh. Coba lagi saat koneksi internet stabil.");
      return;
    }
    link.download = `${ticket.bookingCode}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function roundRect(ctx, x, y, width, height, radius, fillStyle) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  function strokeRoundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.stroke();
  }

  function drawClampedText(ctx, value, x, y, maxWidth) {
    const text = String(value || "-");
    if (ctx.measureText(text).width <= maxWidth) {
      ctx.fillText(text, x, y);
      return;
    }

    let clipped = text;
    while (clipped.length > 1 && ctx.measureText(`${clipped}...`).width > maxWidth) {
      clipped = clipped.slice(0, -1);
    }
    ctx.fillText(`${clipped}...`, x, y);
  }
};
