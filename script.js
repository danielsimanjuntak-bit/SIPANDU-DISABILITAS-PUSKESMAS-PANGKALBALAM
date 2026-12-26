// URL WEB APP APPS SCRIPT ANDA:
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxCt812mEnj_qaCt7TsOjCubnkKwLbBnL4eI_s6ad9rUyMCR1sYmOhokobMeaRp4HjZ6g/exec";

document.addEventListener("DOMContentLoaded", () => {
  // 1. Tahun otomatis di footer
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Menu Mobile & Aksesibilitas
  const mobileBtn = document.querySelector(".mobile-menu");
  const mainNav = document.querySelector(".main-nav");
  if (mobileBtn && mainNav) {
    mobileBtn.addEventListener("click", () => mainNav.classList.toggle("open"));
  }

  const accToggle = document.getElementById("accessibility-toggle");
  const accMenu = document.getElementById("accessibility-menu");
  if (accToggle && accMenu) {
    accToggle.addEventListener("click", () => {
      const expanded = accToggle.getAttribute("aria-expanded") === "true";
      accToggle.setAttribute("aria-expanded", String(!expanded));
      accMenu.hidden = expanded;
    });
    accMenu.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        if (action === "increase-text") document.documentElement.style.setProperty("--scale", "1.12");
        if (action === "contrast") document.body.classList.toggle("high-contrast");
        if (action === "reset") {
          document.documentElement.style.setProperty("--scale", "1");
          document.body.classList.remove("high-contrast");
        }
        accMenu.hidden = true;
        accToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Ambil Lokasi GPS
  let currentLat = "";
  let currentLng = "";
  const btnGps = document.getElementById("btn-gps") || document.querySelector(".button-gps");
  const gpsStatus = document.querySelector(".gps-status");
  const mapLink = document.querySelector(".map-link");
  const mapCaption = document.querySelector(".map-caption");

  if (btnGps) {
    btnGps.addEventListener("click", () => {
      if (!navigator.geolocation) {
        alert("Browser Anda tidak mendukung fitur GPS.");
        return;
      }
      if (gpsStatus) gpsStatus.textContent = "Mencari koordinat...";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          currentLat = pos.coords.latitude.toFixed(6);
          currentLng = pos.coords.longitude.toFixed(6);
          if (gpsStatus) {
            gpsStatus.textContent = `Terkunci (${currentLat}, ${currentLng})`;
            gpsStatus.classList.add("success");
          }
          if (mapCaption) mapCaption.textContent = `Titik GPS: ${currentLat}, ${currentLng}`;
          if (mapLink) mapLink.href = `https://www.google.com/maps?q=${currentLat},${currentLng}`;
        },
        () => {
          if (gpsStatus) gpsStatus.textContent = "Gagal mengambil GPS. Pastikan izin lokasi aktif.";
        }
      );
    });
  }

  // 4. Kirim Formulir Pelaporan Warga -> Sheet "Laporan"
  const resultDialog = document.getElementById("result-dialog");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogMessage = document.getElementById("dialog-message");
  const closeDialog = document.getElementById("close-dialog");
  if (closeDialog && resultDialog) {
    closeDialog.addEventListener("click", () => resultDialog.close());
  }

  const reportForm = document.querySelector(".form-section form") || document.querySelector("form:not(#login-form):not(#form-identitas):not(#form-pemeriksaan)");
  if (reportForm && reportForm.id !== "login-form" && reportForm.id !== "form-identitas" && reportForm.id !== "form-pemeriksaan") {
    reportForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = reportForm.querySelector(".button-submit");
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Mengirim Laporan...";

      const tipePelapor = reportForm.querySelector('input[type="radio"]:checked')?.parentElement?.textContent?.trim() || "Warga / Keluarga";
      const inputs = reportForm.querySelectorAll('input[type="text"], input[type="tel"]');
      const selectDisabilitas = reportForm.querySelector("select")?.value || "Belum diketahui";
      const textareaKondisi = reportForm.querySelector("textarea")?.value || "";

      const bantuanList = [];
      reportForm.querySelectorAll('.check-list input[type="checkbox"]:checked').forEach((cb) => {
        const labelText = cb.parentElement.textContent.trim();
        if (labelText.startsWith("Lainnya")) {
          const ketLainnya = cb.parentElement.querySelector('input[type="text"]')?.value?.trim();
          bantuanList.push(ketLainnya ? `Lainnya: ${ketLainnya}` : "Lainnya");
        } else {
          bantuanList.push(labelText);
        }
      });

      const payload = {
        action: "submitLaporan",
        tipePelapor,
        namaPelapor: inputs[0]?.value || "",
        nomorHp: inputs[1]?.value || "",
        namaWarga: inputs[2]?.value || "",
        jenisDisabilitas: selectDisabilitas,
        alamat: inputs[3]?.value || "",
        latitude: currentLat,
        longitude: currentLng,
        kondisi: textareaKondisi,
        bantuan: bantuanList.join(", ") || "-"
      };

      try {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          body: JSON.stringify(payload)
        });
        const result = await res.json();

        if (result.status === "success") {
          dialogTitle.textContent = "Laporan Berhasil Terkirim!";
          dialogMessage.textContent = `Nomor Tiket Anda: ${result.idTiket}. Petugas UPTD Puskesmas Pangkalbalam akan segera memverifikasi dan menghubungi Anda.`;
          resultDialog.showModal();
          reportForm.reset();
          currentLat = "";
          currentLng = "";
          if (gpsStatus) {
            gpsStatus.textContent = "Lokasi belum diambil";
            gpsStatus.classList.remove("success");
          }
        } else {
          throw new Error(result.message || "Gagal menyimpan laporan");
        }
      } catch (err) {
        alert("Terjadi kendala saat mengirim laporan: " + err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

  // 5. Login Petugas -> Sheet "Admin" & Buka Dashboard
  const loginTriggers = document.querySelectorAll('.nav-login, a[href="#login-petugas"]');
  const loginDialog = document.getElementById("login-dialog");
  const closeLogin = document.getElementById("close-login");
  const loginForm = document.getElementById("login-form");
  const loginError = document.getElementById("login-error");
  const dashboardDialog = document.getElementById("dashboard-dialog");

  let cachedLaporan = [];

  loginTriggers.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (!loginDialog) {
        alert("Modal login-dialog belum ditambahkan ke index.html!");
        return;
      }
      const savedUser = sessionStorage.getItem("sipandu_petugas");
      if (savedUser) {
        openDashboard(JSON.parse(savedUser));
      } else {
        if (loginError) loginError.style.display = "none";
        loginDialog.showModal();
      }
    });
  });

  if (closeLogin) closeLogin.addEventListener("click", () => loginDialog.close());

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btnSubmit = document.getElementById("btn-submit-login");
      btnSubmit.disabled = true;
      btnSubmit.textContent = "Memeriksa...";
      loginError.style.display = "none";

      const username = document.getElementById("login-username").value.trim();
      const password = document.getElementById("login-password").value.trim();

      try {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          body: JSON.stringify({ action: "login", username, password })
        });
        const result = await res.json();

        if (result.status === "success") {
          sessionStorage.setItem("sipandu_petugas", JSON.stringify(result.user));
          loginDialog.close();
          loginForm.reset();
          openDashboard(result.user);
        } else {
          loginError.textContent = result.message || "Username atau password salah.";
          loginError.style.display = "block";
        }
      } catch (err) {
        loginError.textContent = "Gagal terhubung ke server Apps Script. Pastikan deployment disetel ke 'Siapa saja'.";
        loginError.style.display = "block";
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.textContent = "Masuk";
      }
    });
  }

  // 6. Pindah Tab di Dalam Dashboard Petugas
  document.querySelectorAll(".dash-tab").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      document.querySelectorAll(".dash-tab").forEach((b) => {
        b.style.background = "#e4eeea";
        b.style.color = "#07583f";
      });
      tabBtn.style.background = "#07583f";
      tabBtn.style.color = "#fff";

      document.querySelectorAll(".dash-panel").forEach((p) => (p.style.display = "none"));
      const targetId = tabBtn.dataset.tab;
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) targetPanel.style.display = targetId === "tab-laporan" ? "flex" : "block";

      if (targetId === "tab-rekap-medis") loadPemeriksaanData();
      if (targetId === "tab-statistik") renderStatistik();
      if (targetId === "tab-admin") loadAdminList();
    });
  });

  async function openDashboard(user) {
    document.getElementById("petugas-info").textContent = `Petugas Aktif: ${user.nama} (${user.role})`;
    dashboardDialog.showModal();
    await loadLaporanData();
  }

  // 7. Muat Data Laporan & Perbarui Kartu Statistik
  async function loadLaporanData() {
    const container = document.getElementById("dashboard-content");
    container.innerHTML = "<p style='padding:12px; color:#5a7068;'>Sedang memuat data laporan dari Google Sheets...</p>";
    try {
      const res = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({ action: "getLaporan" })
      });
      const result = await res.json();
      cachedLaporan = result.status === "success" ? result.data : [];
      updateStatCards(cachedLaporan);
      renderTabelLaporan(cachedLaporan);
    } catch (err) {
      container.innerHTML = "<p style='color:#dc514c; padding:12px;'>Gagal memuat data laporan.</p>";
    }
  }

  function updateStatCards(data) {
    const setStat = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setStat("stat-total", data.length);
    setStat("stat-menunggu", data.filter((d) => d.status === "Menunggu Verifikasi").length);
    setStat("stat-jadwal", data.filter((d) => d.status === "Dijadwalkan Kunjungan").length);
    setStat("stat-selesai", data.filter((d) => d.status === "Selesai Ditindaklanjuti").length);
  }

  // 8. Render Tabel Laporan + WhatsApp + Peta + Lengkapi NIK/KTP
  function renderTabelLaporan(list) {
    const container = document.getElementById("dashboard-content");
    if (!list.length) {
      container.innerHTML = "<div style='text-align:center; padding:32px; color:#5a7068;'>Belum ada laporan warga yang sesuai pencarian / filter.</div>";
      return;
    }

    let html = `<table style="width:100%; border-collapse:collapse; font-size:12px;">
      <thead style="position:sticky; top:0; z-index:2;">
        <tr style="background:#07583f; color:#fff; text-align:left;">
          <th style="padding:10px;">Tiket / Waktu</th>
          <th style="padding:10px;">Warga & Identitas KTP</th>
          <th style="padding:10px;">Pelapor & Kontak</th>
          <th style="padding:10px;">Kondisi & Bantuan</th>
          <th style="padding:10px; min-width:170px;">Status & Tools Petugas</th>
        </tr>
      </thead><tbody>`;

    list.forEach((item) => {
      const cleanHp = String(item.nomorHp || "").replace(/[^0-9]/g, "");
      const waNumber = cleanHp.startsWith("0") ? "62" + cleanHp.slice(1) : cleanHp;
      const waBtn = waNumber.length > 7
        ? `<a href="https://wa.me/${waNumber}" target="_blank" style="display:inline-block; margin-top:4px; background:#25D366; color:#fff; padding:3px 7px; border-radius:5px; text-decoration:none; font-size:10.5px; font-weight:700;">💬 WhatsApp</a>`
        : "";
      const mapsBtn = (item.latitude && item.latitude !== "-")
        ? `<a href="https://www.google.com/maps?q=${item.latitude},${item.longitude}" target="_blank" style="display:inline-block; margin-top:4px; margin-left:4px; background:#0ea5e9; color:#fff; padding:3px 7px; border-radius:5px; text-decoration:none; font-size:10.5px; font-weight:700;">📍 Peta GPS</a>`
        : "";

      const idBadge = item.nik
        ? `<span style="display:inline-block; margin-top:3px; background:#d1fae5; color:#065f46; padding:2px 6px; border-radius:4px; font-size:10.5px; font-weight:700;">NIK: ${item.nik}</span><br><small style="color:#065f46;">${item.statusKtp || "-"} | ${item.statusBpjs || "-"}</small>`
        : `<span style="display:inline-block; margin-top:3px; background:#fef3c7; color:#92400e; padding:2px 6px; border-radius:4px; font-size:10.5px; font-weight:700;">Identitas belum lengkap</span>`;

      html += `<tr style="border-bottom:1px solid #e4eeea; vertical-align:top;">
        <td style="padding:10px;"><strong>${item.idTiket}</strong><br><small style="color:#5a7068;">${String(item.waktu).slice(0, 16)}</small></td>
        <td style="padding:10px;"><strong>${item.namaWarga}</strong><br><small>${item.jenisDisabilitas}</small><br>${idBadge}</td>
        <td style="padding:10px;">${item.namaPelapor} (${item.nomorHp})<br><small>${item.alamat}</small><br>${waBtn}${mapsBtn}</td>
        <td style="padding:10px;">${item.kondisi}<br><strong style="color:#08784e;">Bantuan: ${item.bantuan}</strong></td>
        <td style="padding:10px;">
          <select onchange="ubahStatusLaporan(${item.rowNumber}, this.value)" style="padding:5px; font-size:11.5px; border-radius:6px; border:1px solid #c9ddd5; margin-bottom:6px; width:100%;">
            ${["Menunggu Verifikasi", "Terverifikasi", "Dijadwalkan Kunjungan", "Selesai Ditindaklanjuti", "Data Tidak Valid"]
              .map((st) => `<option value="${st}" ${item.status === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
          <button type="button" onclick="bukaModalIdentitas(${item.rowNumber})" style="background:#fef3c7; color:#92400e; border:1px solid #fde68a; padding:5px 8px; border-radius:6px; font-size:11px; font-weight:700; cursor:pointer; width:100%; margin-bottom:4px;">🪪 Lengkapi NIK / KTP</button>
          <button type="button" onclick="isiPemeriksaanDariTiket('${item.idTiket}', '${String(item.namaWarga).replace(/'/g, "")}', '${item.nik || ""}')" style="background:#e4eeea; color:#07583f; border:none; padding:5px 8px; border-radius:6px; font-size:11px; font-weight:700; cursor:pointer; width:100%;">🩺 Input Medis</button>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; margin-top:4px;">
         <button type="button" onclick="bukaModalCatatan(${item.rowNumber})" style="background:#e0e7ff; color:#3730a3; border:none; padding:5px 4px; border-radius:6px; font-size:10.5px; font-weight:700; cursor:pointer;">📝 Catatan</button>
         <button type="button" onclick="cetakResumePasien(${item.rowNumber})" style="background:#f3f4f6; color:#1f2937; border:1px solid #d1d5db; padding:5px 4px; border-radius:6px; font-size:10.5px; font-weight:700; cursor:pointer;">🖨 Resume</button>
       </div>
       <button type="button" onclick="hapusLaporan(${item.rowNumber}, '${item.idTiket}')" style="background:#fee2e2; color:#991b1b; border:none; padding:4px 8px; border-radius:6px; font-size:10.5px; font-weight:700; cursor:pointer; width:100%; margin-top:4px;">🗑 Hapus</button>
          </td>
      </tr>`;
    });

    html += "</tbody></table>";
    container.innerHTML = html;
  }

  // 9. Filter Pencarian + Status
  function terapkanFilter() {
    const q = (document.getElementById("cari-laporan")?.value || "").toLowerCase();
    const st = document.getElementById("filter-status")?.value || "";
    const filtered = cachedLaporan.filter((d) => {
      const cocokTeks = String(d.namaWarga).toLowerCase().includes(q) ||
        String(d.idTiket).toLowerCase().includes(q) ||
        String(d.nik || "").toLowerCase().includes(q) ||
        String(d.alamat).toLowerCase().includes(q);
      const cocokStatus = !st || d.status === st;
      return cocokTeks && cocokStatus;
    });
    renderTabelLaporan(filtered);
  }
  document.getElementById("cari-laporan")?.addEventListener("input", terapkanFilter);
  document.getElementById("filter-status")?.addEventListener("change", terapkanFilter);

  // 10. Modal Lengkapi Identitas Disabilitas (NIK, Status KTP, KK, BPJS)
  const idDialog = document.getElementById("identitas-dialog");
  window.bukaModalIdentitas = (rowNumber) => {
    const item = cachedLaporan.find((d) => d.rowNumber === rowNumber);
    if (!item || !idDialog) return;
    document.getElementById("id-rowNumber").value = item.rowNumber;
    document.getElementById("id-subtitle").textContent = `Tiket: ${item.idTiket} — ${item.jenisDisabilitas}`;
    document.getElementById("id-namaWarga").value = item.namaWarga !== "-" ? item.namaWarga : "";
    document.getElementById("id-nik").value = item.nik || "";
    document.getElementById("id-statusKtp").value = item.statusKtp || "Memiliki KTP-el";
    document.getElementById("id-noKk").value = item.noKk || "";
    document.getElementById("id-statusBpjs").value = item.statusBpjs || "Aktif (PBI / Pemerintah)";
    document.getElementById("id-tglLahir").value = item.tglLahir || "";
    document.getElementById("id-jenisKelamin").value = item.jenisKelamin || "Laki-laki";
    idDialog.showModal();
  };

  document.getElementById("close-identitas")?.addEventListener("click", () => idDialog.close());

  document.getElementById("form-identitas")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btn-simpan-identitas");
    btn.disabled = true;
    btn.textContent = "Menyimpan...";
    try {
      const res = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "updateIdentitas",
          rowNumber: document.getElementById("id-rowNumber").value,
          namaWarga: document.getElementById("id-namaWarga").value.trim(),
          nik: document.getElementById("id-nik").value.trim(),
          statusKtp: document.getElementById("id-statusKtp").value,
          noKk: document.getElementById("id-noKk").value.trim(),
          statusBpjs: document.getElementById("id-statusBpjs").value,
          tglLahir: document.getElementById("id-tglLahir").value,
          jenisKelamin: document.getElementById("id-jenisKelamin").value
        })
      });
      const result = await res.json();
      if (result.status === "success") {
        idDialog.close();
        await loadLaporanData();
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      alert("Gagal menyimpan identitas: " + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Simpan Identitas";
    }
  });

  // 11. Pintasan ke Form Input Pemeriksaan Medis
  window.isiPemeriksaanDariTiket = (tiket, nama, nik) => {
    document.getElementById("prk-tiket").value = tiket;
    document.getElementById("prk-nama").value = nama;
    if (nik) document.getElementById("prk-nik").value = nik;
    document.querySelector('[data-tab="tab-input-medis"]')?.click();
  };

  // Simpan Data Pemeriksaan -> Sheet "Pemeriksaan"
  document.getElementById("form-pemeriksaan")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btn-simpan-prk");
    btn.disabled = true;
    btn.textContent = "Menyimpan...";
    const user = JSON.parse(sessionStorage.getItem("sipandu_petugas") || "{}");

    const payload = {
      action: "submitPemeriksaan",
      idTiket: document.getElementById("prk-tiket").value.trim(),
      namaWarga: document.getElementById("prk-nama").value.trim(),
      nik: document.getElementById("prk-nik").value.trim(),
      tekananDarah: document.getElementById("prk-td").value.trim(),
      nadi: document.getElementById("prk-nadi").value.trim(),
      suhu: document.getElementById("prk-suhu").value.trim(),
      hb: document.getElementById("prk-hb").value.trim(),
      gds: document.getElementById("prk-gds").value.trim(),
      kolesterol: document.getElementById("prk-kolesterol").value.trim(),
      hiv: document.getElementById("prk-hiv").value,
      sifilis: document.getElementById("prk-sifilis").value,
      hbsag: document.getElementById("prk-hbsag").value,
      diagnosa: document.getElementById("prk-diagnosa").value.trim(),
      tindakan: document.getElementById("prk-tindakan").value.trim(),
      rencanaTindakLanjut: "-",
      petugas: user.nama || "-"
    };

    try {
      const res = await fetch(APPS_SCRIPT_URL, { method: "POST", body: JSON.stringify(payload) });
      const result = await res.json();
      if (result.status === "success") {
        alert(`Data pemeriksaan berhasil disimpan! ID: ${result.idPemeriksaan}`);
        e.target.reset();
        document.querySelector('[data-tab="tab-rekap-medis"]')?.click();
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      alert("Gagal menyimpan pemeriksaan: " + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Simpan Data Pemeriksaan";
    }
  });

  // Muat Rekap Pemeriksaan -> Sheet "Pemeriksaan"
  async function loadPemeriksaanData() {
    const container = document.getElementById("rekap-medis-content");
    container.innerHTML = "<p style='color:#5a7068;'>Memuat riwayat pemeriksaan...</p>";
    try {
      const res = await fetch(APPS_SCRIPT_URL, { method: "POST", body: JSON.stringify({ action: "getPemeriksaan" }) });
      const result = await res.json();
      if (result.status !== "success" || !result.data.length) {
        container.innerHTML = "<div style='text-align:center; padding:24px; color:#5a7068;'>Belum ada data pemeriksaan yang tersimpan.</div>";
        return;
      }

      let html = `<table style="width:100%; border-collapse:collapse; font-size:11.5px;">
        <thead>
          <tr style="background:#08704f; color:#fff; text-align:left;">
            <th style="padding:8px;">ID / Tgl</th>
            <th style="padding:8px;">Pasien</th>
            <th style="padding:8px;">Tanda Vital</th>
            <th style="padding:8px;">Lab (HB / GDS / Kol)</th>
            <th style="padding:8px;">Skrening (HIV/Sif/HBsAg)</th>
            <th style="padding:8px;">Diagnosa & Tindakan</th>
          </tr>
        </thead><tbody>`;

      result.data.forEach((p) => {
        html += `<tr style="border-bottom:1px solid #e4eeea;">
          <td style="padding:8px;"><strong>${p.idPemeriksaan}</strong><br><small>${p.tanggal}</small></td>
          <td style="padding:8px;"><strong>${p.namaWarga}</strong><br><small>Tiket: ${p.idTiket}</small></td>
          <td style="padding:8px;">TD: ${p.tekananDarah}<br>Nadi: ${p.nadi} | Suhu: ${p.suhu}°C</td>
          <td style="padding:8px;">HB: ${p.hb}<br>GDS: ${p.gds} | Kol: ${p.kolesterol}</td>
          <td style="padding:8px;">HIV: ${p.hiv}<br>Sif: ${p.sifilis} | HBsAg: ${p.hbsag}</td>
          <td style="padding:8px;"><strong>${p.diagnosa}</strong><br><small>${p.tindakan}</small></td>
        </tr>`;
      });

      html += "</tbody></table>";
      container.innerHTML = html;
    } catch (err) {
      container.innerHTML = "<p style='color:#dc514c;'>Gagal memuat rekap pemeriksaan.</p>";
    }
  }

  // 12. Update Status Laporan, Export CSV & Cetak
  window.ubahStatusLaporan = async (rowNumber, statusBaru) => {
    const user = JSON.parse(sessionStorage.getItem("sipandu_petugas") || "{}");
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "updateStatus",
          rowNumber,
          statusBaru,
          petugas: user.nama || ""
        })
      });
      await loadLaporanData();
    } catch (err) {
      alert("Gagal memperbarui status.");
    }
  };

  document.getElementById("btn-export-csv")?.addEventListener("click", () => {
    if (!cachedLaporan.length) return alert("Belum ada data untuk diunduh.");
    const headers = ["ID Tiket", "Waktu", "Nama Warga", "NIK", "Status KTP", "No KK", "BPJS", "Disabilitas", "Pelapor", "No HP", "Alamat", "Kondisi", "Bantuan", "Status"];
    const rows = cachedLaporan.map((d) => [
      d.idTiket, d.waktu, d.namaWarga, `'${d.nik || ""}`, d.statusKtp || "", `'${d.noKk || ""}`, d.statusBpjs || "",
      d.jenisDisabilitas, d.namaPelapor, `'${d.nomorHp || ""}`, d.alamat, d.kondisi, d.bantuan, d.status
    ].map((v) => `"${String(v || "").replace(/"/g, '""')}"`).join(","));
    const csv = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(","), ...rows].join("\n");
    const a = document.createElement("a");
    a.href = encodeURI(csv);
    a.download = `Laporan_SIPANDU_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  });

  document.getElementById("btn-print-dash")?.addEventListener("click", () => window.print());
  document.getElementById("refresh-laporan")?.addEventListener("click", loadLaporanData);
  document.getElementById("logout-petugas")?.addEventListener("click", () => {
    sessionStorage.removeItem("sipandu_petugas");
    dashboardDialog.close();
  });
  // === FITUR BARU 1: MODAL CATATAN & JADWAL KUNJUNGAN ===
  const catDialog = document.getElementById("catatan-dialog");
  window.bukaModalCatatan = (rowNumber) => {
    const item = cachedLaporan.find((d) => d.rowNumber === rowNumber);
    if (!item || !catDialog) return;
    document.getElementById("cat-rowNumber").value = item.rowNumber;
    document.getElementById("cat-subtitle").textContent = `Tiket: ${item.idTiket} — ${item.namaWarga}`;
    document.getElementById("cat-status").value = item.status || "Menunggu Verifikasi";
    document.getElementById("cat-teks").value = item.catatan || "";
    document.getElementById("cat-tanggal").value = "";
    catDialog.showModal();
  };

  document.getElementById("close-catatan")?.addEventListener("click", () => catDialog.close());

  document.getElementById("form-catatan")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btn-simpan-catatan");
    btn.disabled = true;
    const tgl = document.getElementById("cat-tanggal").value;
    const teks = document.getElementById("cat-teks").value.trim();
    const catatanFinal = tgl ? `[Jadwal: ${tgl}] ${teks}` : teks;

    try {
      await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({
          action: "updateCatatan",
          rowNumber: document.getElementById("cat-rowNumber").value,
          statusBaru: document.getElementById("cat-status").value,
          catatan: catatanFinal
        })
      });
      catDialog.close();
      await loadLaporanData();
    } catch (err) {
      alert("Gagal menyimpan catatan.");
    } finally {
      btn.disabled = false;
    }
  });

  // === FITUR BARU 2: CETAK RESUME / SURAT PER PASIEN ===
  window.cetakResumePasien = (rowNumber) => {
    const item = cachedLaporan.find((d) => d.rowNumber === rowNumber);
    if (!item) return;
    const w = window.open("", "_blank", "width=800,height=700");
    w.document.write(`<html><head><title>Resume ${item.idTiket}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:28px;color:#111}
        h2,h4{margin:2px 0;text-align:center}
        .kop{border-bottom:3px double #07583f;padding-bottom:10px;margin-bottom:18px}
        table{width:100%;border-collapse:collapse;margin-top:10px}
        td{padding:7px 10px;border:1px solid #ccc;font-size:13px}
        .lbl{width:34%;background:#f4f8f6;font-weight:bold}
      </style></head><body>
      <div class="kop"><h2>UPTD PUSKESMAS PANGKALBALAM</h2><h4>LAYANAN SIPANDU DISABILITAS — KOTA PANGKALPINANG</h4></div>
      <h3 style="margin-bottom:6px;">Resume Laporan Warga Disabilitas</h3>
      <table>
        <tr><td class="lbl">ID Tiket / Waktu Lapor</td><td>${item.idTiket} / ${String(item.waktu).slice(0, 16)}</td></tr>
        <tr><td class="lbl">Nama Warga</td><td>${item.namaWarga}</td></tr>
        <tr><td class="lbl">NIK / Status KTP</td><td>${item.nik || "-"} / ${item.statusKtp || "-"}</td></tr>
        <tr><td class="lbl">No. KK / Status BPJS</td><td>${item.noKk || "-"} / ${item.statusBpjs || "-"}</td></tr>
        <tr><td class="lbl">Jenis Disabilitas</td><td>${item.jenisDisabilitas}</td></tr>
        <tr><td class="lbl">Pelapor / No. HP</td><td>${item.namaPelapor} (${item.nomorHp})</td></tr>
        <tr><td class="lbl">Alamat</td><td>${item.alamat}</td></tr>
        <tr><td class="lbl">Kondisi & Bantuan</td><td>${item.kondisi}<br><strong>Bantuan: ${item.bantuan}</strong></td></tr>
        <tr><td class="lbl">Status & Catatan Petugas</td><td><strong>${item.status}</strong><br>${item.catatan || "-"}</td></tr>
      </table>
      <p style="margin-top:40px;text-align:right;font-size:13px;">Pangkalbalam, ${new Date().toLocaleDateString("id-ID")}<br><br><br>___________________________<br>Petugas UPTD Puskesmas Pangkalbalam</p>
      <script>window.print();</script></body></html>`);
    w.document.close();
  };

  // === FITUR BARU 3: HAPUS LAPORAN ===
  window.hapusLaporan = async (rowNumber, idTiket) => {
    if (!confirm(`Yakin ingin menghapus laporan ${idTiket}? Data di Google Sheets akan ikut terhapus.`)) return;
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({ action: "deleteLaporan", rowNumber })
      });
      await loadLaporanData();
    } catch (err) {
      alert("Gagal menghapus laporan.");
    }
  };

  // === FITUR BARU 4: TAB STATISTIK & GRAFIK SEDERHANA ===
  function renderStatistik() {
    const box = document.getElementById("statistik-content");
    if (!box) return;
    const buatBar = (judul, mapObj, warna) => {
      const total = Math.max(cachedLaporan.length, 1);
      let h = `<div style="border:1px solid #e4eeea;border-radius:10px;padding:14px;"><h4 style="margin:0 0 10px;color:#07583f;font-size:13.5px;">${judul}</h4>`;
      Object.entries(mapObj).forEach(([k, v]) => {
        const pct = Math.round((v / total) * 100);
        h += `<div style="margin-bottom:8px;font-size:12px;">
          <div style="display:flex;justify-content:space-between;"><span>${k}</span><strong>${v} (${pct}%)</strong></div>
          <div style="background:#e4eeea;height:10px;border-radius:6px;overflow:hidden;margin-top:3px;">
            <div style="width:${pct}%;background:${warna};height:100%;"></div>
          </div>
        </div>`;
      });
      return h + `</div>`;
    };
    const countBy = (fn) => cachedLaporan.reduce((acc, d) => {
      const k = fn(d) || "Belum Diisi";
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});

    box.innerHTML =
      buatBar("Berdasarkan Status Laporan", countBy((d) => d.status), "#07583f") +
      buatBar("Berdasarkan Jenis Disabilitas", countBy((d) => d.jenisDisabilitas), "#0ea5e9") +
      buatBar("Kelengkapan KTP", countBy((d) => d.statusKtp || "Belum Lengkap"), "#d97706");
  }

  // === FITUR BARU 5: KELOLA AKUN PETUGAS ===
  async function loadAdminList() {
    const box = document.getElementById("admin-list-content");
    if (!box) return;
    box.innerHTML = "Memuat daftar akun...";
    try {
      const res = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify({ action: "getAdmins" })
      });
      const result = await res.json();
      let h = `<table style="width:100%;border-collapse:collapse;"><thead><tr style="background:#064b38;color:#fff;text-align:left;"><th style="padding:8px;">Username</th><th style="padding:8px;">Nama Lengkap</th><th style="padding:8px;">Jabatan</th><th style="padding:8px;">Status</th><th style="padding:8px;">Aksi</th></tr></thead><tbody>`;
      (result.data || []).forEach((a) => {
        const nextSt = a.status === "Aktif" ? "Nonaktif" : "Aktif";
        h += `<tr style="border-bottom:1px solid #e4eeea;">
          <td style="padding:8px;"><strong>${a.username}</strong></td>
          <td style="padding:8px;">${a.nama}</td>
          <td style="padding:8px;">${a.role}</td>
          <td style="padding:8px;">${a.status}</td>
          <td style="padding:8px;"><button type="button" onclick="toggleAdmin(${a.rowNumber}, '${nextSt}')" style="padding:4px 10px;border-radius:6px;border:none;font-size:11px;font-weight:700;cursor:pointer;background:${a.status === "Aktif" ? "#fee2e2" : "#d1fae5"};color:${a.status === "Aktif" ? "#991b1b" : "#065f46"};">${a.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}</button></td>
        </tr>`;
      });
      box.innerHTML = h + `</tbody></table>`;
    } catch (err) {
      box.innerHTML = "<p style='color:#dc514c;'>Gagal memuat daftar akun.</p>";
    }
  }

  window.toggleAdmin = async (rowNumber, statusBaru) => {
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({ action: "toggleAdminStatus", rowNumber, statusBaru })
    });
    await loadAdminList();
  };

  document.getElementById("form-tambah-admin")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "addAdmin",
        username: document.getElementById("adm-username").value.trim(),
        password: document.getElementById("adm-password").value.trim(),
        nama: document.getElementById("adm-nama").value.trim(),
        nip: document.getElementById("adm-nip").value.trim(),
        role: document.getElementById("adm-role").value
      })
    });
    const result = await res.json();
    if (result.status === "success") {
      e.target.reset();
      await loadAdminList();
    } else {
      alert(result.message || "Gagal menambah akun.");
    }
  });
});