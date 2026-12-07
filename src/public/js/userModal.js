(function () {
  var detailsModal = document.getElementById("user-modal");
  var doctorModal = document.getElementById("doctor-modal");
  var adminModal = document.getElementById("admin-modal");
  var patientModal = document.getElementById("patient-modal");

  var CONFIRM_KEYWORD = "ADMIN";

  // ---------- generic open / close ----------
  function open(modal) {
    modal.hidden = false;
  }

  function close(modal) {
    modal.hidden = true;
  }

  function closeAll() {
    [detailsModal, doctorModal, adminModal, patientModal].forEach(close);
  }

  // Every X button closes the modal it lives in
  document.querySelectorAll(".modal-close").forEach(function (btn) {
    btn.addEventListener("click", function () {
      close(btn.closest(".modal-overlay"));
    });
  });

  // Click on the dark backdrop closes that modal
  document.querySelectorAll(".modal-overlay").forEach(function (overlay) {
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) close(overlay);
    });
  });

  // Escape closes everything
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeAll();
  });

  // ---------- user details modal ----------
  function formatDate(iso) {
    return iso ? new Date(iso).toLocaleString() : "—";
  }

  function openDetails(row) {
    var d = row.dataset;

    // textContent (not innerHTML) so user data can never inject HTML
    document.getElementById("m-id").textContent = d.id;
    document.getElementById("m-name").textContent = d.name;
    document.getElementById("m-email").textContent = d.email;
    document.getElementById("m-mobile").textContent = d.mobile;
    document.getElementById("m-created").textContent = formatDate(d.created);
    document.getElementById("m-updated").textContent = formatDate(d.updated);

    var role = document.getElementById("m-role");
    role.textContent = d.role;
    role.className = "badge badge-" + d.role;

    // Doctor profile (only present for doctors)
    var doctorSection = document.getElementById("m-doctor-section");
    var noProfile = document.getElementById("m-no-profile");

    if (d.doctor) {
      var p = JSON.parse(d.doctor);

      document.getElementById("m-profile-id").textContent = p.doctor_profile_id;
      document.getElementById("m-specialization").textContent = p.specialization;
      document.getElementById("m-qualification").textContent =
        p.qualification || "—";
      document.getElementById("m-experience").textContent =
        p.experience_years + " years";
      document.getElementById("m-fee").textContent = p.consultation_fee;
      document.getElementById("m-bio").textContent = p.bio || "—";

      doctorSection.hidden = false;
      noProfile.hidden = true;
    } else {
      doctorSection.hidden = true;
      noProfile.hidden = d.role === "doctor"; // doctor without a profile row
    }

    open(detailsModal);
  }

  // ---------- promote to doctor modal ----------
  function openDoctorForm(row) {
    var form = document.getElementById("doctor-form");

    form.reset();
    form.action = "/users/" + row.dataset.id + "/promote";
    document.getElementById("doctor-modal-name").textContent = row.dataset.name;

    open(doctorModal);
    document.getElementById("d-specialization").focus();
  }

  // ---------- change to patient modal (simple confirm) ----------
  function openPatientConfirm(row) {
    document.getElementById("patient-form").action =
      "/users/" + row.dataset.id + "/make-patient";
    document.getElementById("patient-modal-name").textContent = row.dataset.name;
    document.getElementById("patient-modal-role").textContent = row.dataset.role;

    open(patientModal);
  }

  // ---------- promote to admin modal (type keyword to confirm) ----------
  var confirmInput = document.getElementById("admin-confirm-input");
  var confirmBtn = document.getElementById("admin-confirm-btn");

  function openAdminConfirm(row) {
    var form = document.getElementById("admin-form");

    form.action = "/users/" + row.dataset.id + "/make-admin";
    document.getElementById("admin-modal-name").textContent = row.dataset.name;

    confirmInput.value = "";
    confirmBtn.disabled = true;

    open(adminModal);
    confirmInput.focus();
  }

  // The button only unlocks when the exact keyword is typed.
  // (The server checks the keyword again, so this is just for convenience.)
  confirmInput.addEventListener("input", function () {
    confirmBtn.disabled = confirmInput.value !== CONFIRM_KEYWORD;
  });

  // ---------- row + button clicks ----------
  document.querySelectorAll(".user-row").forEach(function (row) {
    row.addEventListener("click", function (event) {
      var actionBtn = event.target.closest("[data-action]");

      if (actionBtn) {
        if (actionBtn.dataset.action === "promote-doctor") openDoctorForm(row);
        if (actionBtn.dataset.action === "promote-admin") openAdminConfirm(row);
        if (actionBtn.dataset.action === "make-patient") openPatientConfirm(row);
        return; // don't also open the details modal
      }

      openDetails(row);
    });
  });
})();
