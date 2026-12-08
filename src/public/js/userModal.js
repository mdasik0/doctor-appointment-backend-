(function () {
  var detailsModal = document.getElementById("user-modal");
  var doctorModal = document.getElementById("doctor-modal");
  var patientModal = document.getElementById("patient-modal");
  var activeModal = document.getElementById("active-modal");
  var createAdminModal = document.getElementById("create-admin-modal");

  function open(modal) {
    modal.hidden = false;
  }

  function close(modal) {
    modal.hidden = true;
  }

  function closeAll() {
    [detailsModal, doctorModal, patientModal, activeModal, createAdminModal].forEach(
      close
    );
  }

  document.querySelectorAll(".modal-close").forEach(function (btn) {
    btn.addEventListener("click", function () {
      close(btn.closest(".modal-overlay"));
    });
  });

  document.querySelectorAll(".modal-overlay").forEach(function (overlay) {
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) close(overlay);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeAll();
  });

  function formatDate(iso) {
    return iso ? new Date(iso).toLocaleString() : "—";
  }

  function openDetails(row) {
    var d = row.dataset;

    document.getElementById("m-id").textContent = d.id;
    document.getElementById("m-name").textContent = d.name;
    document.getElementById("m-email").textContent = d.email;
    document.getElementById("m-mobile").textContent = d.mobile;
    document.getElementById("m-created").textContent = formatDate(d.created);
    document.getElementById("m-updated").textContent = formatDate(d.updated);

    var role = document.getElementById("m-role");
    role.textContent = d.role;
    role.className = "badge badge-" + d.role;

    var status = document.getElementById("m-status");
    var isActive = d.active === "true";
    status.textContent = isActive ? "active" : "inactive";
    status.className = "badge badge-" + (isActive ? "active" : "inactive");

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
      noProfile.hidden = d.role === "doctor";
    }

    open(detailsModal);
  }

  function openDoctorForm(row) {
    var form = document.getElementById("doctor-form");

    form.reset();
    form.action = "/users/" + row.dataset.id + "/promote";
    document.getElementById("doctor-modal-name").textContent = row.dataset.name;

    open(doctorModal);
    document.getElementById("d-specialization").focus();
  }

  function openPatientConfirm(row) {
    document.getElementById("patient-form").action =
      "/users/" + row.dataset.id + "/make-patient";
    document.getElementById("patient-modal-name").textContent = row.dataset.name;
    document.getElementById("patient-modal-role").textContent = row.dataset.role;

    open(patientModal);
  }

  function openActiveConfirm(row, makeActive) {
    document.getElementById("active-form").action =
      "/users/" + row.dataset.id + "/active";
    document.getElementById("active-form-value").value = makeActive
      ? "true"
      : "false";

    document.getElementById("active-modal-title").textContent = makeActive
      ? "Activate account?"
      : "Deactivate account?";

    document.getElementById("active-modal-text").textContent = makeActive
      ? row.dataset.name + " will be able to log in again."
      : row.dataset.name +
        " will no longer be able to log in with the same credentials.";

    var btn = document.getElementById("active-confirm-btn");
    btn.textContent = makeActive ? "Activate" : "Deactivate";
    btn.className = makeActive ? "" : "btn-danger";

    open(activeModal);
  }

  var openCreateAdmin = document.getElementById("open-create-admin");
  if (openCreateAdmin) {
    openCreateAdmin.addEventListener("click", function () {
      document.getElementById("create-admin-form").reset();
      open(createAdminModal);
      document.getElementById("a-name").focus();
    });
  }

  document.querySelectorAll(".user-row").forEach(function (row) {
    row.addEventListener("click", function (event) {
      var actionBtn = event.target.closest("[data-action]");

      if (actionBtn) {
        if (actionBtn.dataset.action === "promote-doctor") openDoctorForm(row);
        if (actionBtn.dataset.action === "make-patient") openPatientConfirm(row);
        if (actionBtn.dataset.action === "deactivate") {
          openActiveConfirm(row, false);
        }
        if (actionBtn.dataset.action === "activate") {
          openActiveConfirm(row, true);
        }
        return;
      }

      openDetails(row);
    });
  });
})();
