import csv
from collections import Counter
from pathlib import Path

rows = [
    [
        "Phase",
        "Feature",
        "Task ID",
        "Task",
        "Layer",
        "Status",
        "Priority",
        "Depends On",
        "Notes / Acceptance",
    ]
]


def add(phase, feature, tid, task, layer, status, priority, depends, notes):
    rows.append([phase, feature, tid, task, layer, status, priority, depends, notes])


# ========== PHASE 0: Foundation ==========
add("0. Foundation", "Project setup", "F0.1", "Initialize Express app with dotenv, CORS, cookie-parser, JSON/urlencoded", "App", "Done", "P0", "", "src/app.js runs locally")
add("0. Foundation", "Project setup", "F0.2", "Configure PostgreSQL connection (local port 5433)", "Config", "Done", "P0", "", "src/config/db.js")
add("0. Foundation", "Project setup", "F0.3", "Create users table schema (name, email, mobile, password_hash, role, timestamps)", "Schema", "Done", "P0", "", "sql/schema.sql — roles: patient, doctor, admin")
add("0. Foundation", "Project setup", "F0.4", "Add setup/migrate scripts", "Scripts", "Done", "P0", "", "npm run setup / migrate")
add("0. Foundation", "Architecture", "F0.5", "Adopt MVC + service layer structure (models, services, controllers, routes, views)", "Architecture", "Done", "P0", "", "Folder structure in place")

# ========== PHASE 1: Auth ==========
add("1. Authentication", "Registration", "A1.1", "POST /api/auth/register — create patient account only", "API", "Done", "P0", "F0.3", "Public registration always creates patient")
add("1. Authentication", "Registration", "A1.2", "authService.registerUser with bcrypt password hashing", "Service", "Done", "P0", "A1.1", "")
add("1. Authentication", "Registration", "A1.3", "userModel.createUser / findUserByEmail", "Model", "Done", "P0", "F0.3", "")
add("1. Authentication", "Login", "A1.4", "POST /api/auth/login — issue JWT in HTTP-only cookie", "API", "Done", "P0", "A1.1", "")
add("1. Authentication", "Login", "A1.5", "authService.loginUser verify password with bcrypt", "Service", "Done", "P0", "A1.4", "")
add("1. Authentication", "Session", "A1.6", "GET /api/auth/me — return current authenticated user", "API", "Done", "P0", "A1.4", "")
add("1. Authentication", "Middleware", "A1.7", "authenticate middleware (JWT cookie)", "Middleware", "Done", "P0", "A1.4", "")
add("1. Authentication", "Middleware", "A1.8", "authorize(...roles) role-based middleware", "Middleware", "Done", "P0", "A1.7", "")
add("1. Authentication", "Middleware", "A1.9", "requirePageAuth for EJS page routes", "Middleware", "Done", "P0", "A1.7", "")
add("1. Authentication", "EJS pages", "A1.10", "Login page (GET/POST /login)", "UI", "Done", "P0", "A1.4", "views/auth/login.ejs")
add("1. Authentication", "EJS pages", "A1.11", "Register page (GET/POST /register)", "UI", "Done", "P0", "A1.1", "views/auth/register.ejs")
add("1. Authentication", "EJS pages", "A1.12", "Logout (POST /logout) clear cookie", "UI", "Done", "P0", "A1.4", "")
add("1. Authentication", "EJS pages", "A1.13", "Dashboard home page with basic stats", "UI", "Done", "P1", "A1.9", "views/dashboard/home.ejs — basic only")

# ========== PHASE 2: Doctor profiles ==========
add("2. Doctor profiles", "Schema", "D2.1", "Migration 002_create_doctor_profiles.sql", "Schema", "Done", "P0", "F0.3", "specialization, qualification, experience, fee, bio")
add("2. Doctor profiles", "Model", "D2.2", "doctorModel.createDoctorProfile / findDoctorByUserId / findAllDoctors", "Model", "Done", "P0", "D2.1", "")
add("2. Doctor profiles", "Service", "D2.3", "doctorService.createDoctor — transactional profile + role update", "Service", "Done", "P0", "D2.2", "BEGIN/COMMIT with role=doctor")
add("2. Doctor profiles", "API", "D2.4", "POST /api/doctors — admin-only create/promote to doctor", "API", "Done", "P0", "D2.3", "Tested in Postman")
add("2. Doctor profiles", "API", "D2.5", "GET /api/doctors — list all doctors (public)", "API", "Done", "P0", "D2.2", "")
add("2. Doctor profiles", "API", "D2.6", "GET /api/doctors/:userId — get doctor by user id (public)", "API", "Done", "P0", "D2.2", "")

# ========== PHASE 3: Admin user management (current milestone) ==========
add("3. Admin user management", "List users", "U3.1", "userModel.findAllUsers — safe fields only (no password_hash)", "Model", "Done", "P0", "F0.3", "Overview next-task; now implemented")
add("3. Admin user management", "List users", "U3.2", "userService.getAllUsers / getUserById", "Service", "Done", "P0", "U3.1", "")
add("3. Admin user management", "List users", "U3.3", "GET /api/users — list users API", "API", "Partial", "P0", "U3.2", "Works but TEMPORARILY open to any logged-in user — restrict to admin")
add("3. Admin user management", "List users", "U3.4", "GET /api/users/:id — get user by id API", "API", "Partial", "P1", "U3.2", "Works but not admin-restricted yet")
add("3. Admin user management", "List users", "U3.5", "EJS User Management page (/dashboard/users)", "UI", "Done", "P0", "U3.1", "views/dashboard/users.ejs + promote modal")
add("3. Admin user management", "Promote to doctor", "U3.6", "POST /users/:id/promote — promote via form + doctor profile fields", "UI+Service", "Done", "P0", "D2.3", "Uses doctorService.createDoctor")
add("3. Admin user management", "Promote to doctor", "U3.7", "Doctor-details form (specialization required, qualification, experience, fee, bio)", "UI", "Done", "P0", "U3.6", "userModal.js")
add("3. Admin user management", "Promote to admin", "U3.8", "POST /users/:id/make-admin with ADMIN confirmation keyword", "UI+API", "Done", "P1", "U3.5", "Extra beyond overview; implemented")
add("3. Admin user management", "Revert to patient", "U3.9", "POST /users/:id/make-patient — demote doctor/admin to patient", "UI+Service", "Partial", "P0", "U3.5", "Role flips but no active-appointment guard; doctor_profiles row left in place")
add("3. Admin user management", "Revert to patient", "U3.10", "Safe revert: check active appointments before reversal", "Service", "To Do", "P0", "U3.9", "Block or require resolve when open appointments exist")
add("3. Admin user management", "Revert to patient", "U3.11", "Safe revert: preserve user account and appointment history (never delete)", "Service", "Partial", "P0", "U3.9", "User not deleted today; appointment rules TBD once booking exists")
add("3. Admin user management", "Revert to patient", "U3.12", "Decide doctor_profiles handling on demotion (keep inactive vs soft-disable)", "Service", "To Do", "P1", "U3.9", "Product rule: do not delete history; profile should remain recoverable")
add("3. Admin user management", "Role API", "U3.13", "PUT /api/users/:id/role — admin-only role change (non-doctor)", "API", "Done", "P0", "U3.2", "Rejects role=doctor; directs to POST /api/doctors")
add("3. Admin user management", "Hardening", "U3.14", "Restrict user list + promote/demote page actions to admin only", "Middleware", "To Do", "P0", "U3.3,U3.5", "Remove TEMPORARY any-logged-in-user access")
add("3. Admin user management", "Hardening", "U3.15", "Prevent self role-change lockout (already in pageController)", "Service", "Done", "P1", "U3.6", "isSelf check on promote/make-admin/make-patient")

# ========== PHASE 4: Availability (workflow step 1) ==========
add("4. Availability", "Schema", "AV4.1", "Create doctor_weekly_availability table (doctor_id, day_of_week, start_time, end_time, slot_duration)", "Schema", "To Do", "P0", "D2.1", "Recurring weekly template — workflow step 1")
add("4. Availability", "Schema", "AV4.2", "Create schedule_exceptions table (date-specific overrides / blocked times)", "Schema", "To Do", "P0", "AV4.1", "")
add("4. Availability", "Schema", "AV4.3", "Create doctor_leave / holidays table", "Schema", "To Do", "P1", "AV4.1", "")
add("4. Availability", "Model", "AV4.4", "availabilityModel CRUD for weekly slots", "Model", "To Do", "P0", "AV4.1", "")
add("4. Availability", "Model", "AV4.5", "exceptionModel / leaveModel CRUD", "Model", "To Do", "P0", "AV4.2,AV4.3", "")
add("4. Availability", "Service", "AV4.6", "availabilityService — validate overlapping ranges, ownership (doctor owns schedule)", "Service", "To Do", "P0", "AV4.4", "")
add("4. Availability", "API", "AV4.7", "GET /api/doctors/:id/availability — get weekly availability", "API", "To Do", "P0", "AV4.6", "")
add("4. Availability", "API", "AV4.8", "PUT/POST /api/doctors/:id/availability — set/replace weekly availability (doctor/admin)", "API", "To Do", "P0", "AV4.6", "")
add("4. Availability", "API", "AV4.9", "POST/DELETE exceptions and leave endpoints", "API", "To Do", "P1", "AV4.5", "")
add("4. Availability", "UI", "AV4.10", "EJS availability management page for doctors", "UI", "To Do", "P0", "AV4.8", "Doctor defines recurring weekly availability")

# ========== PHASE 5: Booking (workflow steps 2-3) ==========
add("5. Booking", "Schema", "B5.1", "Create appointments table (patient_id, doctor_id, start_at, end_at, status, notes, timestamps)", "Schema", "To Do", "P0", "AV4.1", "Statuses: booked, checked_in, in_consultation, completed, cancelled, no_show, rescheduled")
add("5. Booking", "Schema", "B5.2", "Unique / exclusion constraint to prevent overlapping bookings for same doctor", "Schema", "To Do", "P0", "B5.1", "Double-booking protection at DB level")
add("5. Booking", "Schema", "B5.3", "Indexes on doctor_id + start_at, patient_id + start_at, status", "Schema", "To Do", "P1", "B5.1", "")
add("5. Booking", "Service", "B5.4", "Slot generation: compute free slots from weekly availability minus exceptions minus existing appointments", "Service", "To Do", "P0", "AV4.6,B5.1", "Patient selects doctor, date, available time")
add("5. Booking", "Service", "B5.5", "bookingService.createAppointment with transactional lock / conflict check", "Service", "To Do", "P0", "B5.4", "Prevent concurrent double booking")
add("5. Booking", "Service", "B5.6", "bookingService.cancelAppointment (distinct from no-show)", "Service", "To Do", "P0", "B5.5", "")
add("5. Booking", "Service", "B5.7", "bookingService.rebook / patient-initiated reschedule (if allowed)", "Service", "To Do", "P1", "B5.5", "")
add("5. Booking", "API", "B5.8", "GET /api/doctors/:id/slots?date=YYYY-MM-DD — available slots", "API", "To Do", "P0", "B5.4", "")
add("5. Booking", "API", "B5.9", "POST /api/appointments — patient books a slot", "API", "To Do", "P0", "B5.5", "")
add("5. Booking", "API", "B5.10", "GET /api/appointments (patient: mine; doctor: my day; admin: filter)", "API", "To Do", "P0", "B5.1", "")
add("5. Booking", "API", "B5.11", "GET /api/appointments/:id", "API", "To Do", "P1", "B5.10", "")
add("5. Booking", "API", "B5.12", "POST /api/appointments/:id/cancel", "API", "To Do", "P0", "B5.6", "")
add("5. Booking", "UI", "B5.13", "Patient browse doctors page", "UI", "To Do", "P0", "D2.5", "")
add("5. Booking", "UI", "B5.14", "Patient booking page: pick date + available time + confirm", "UI", "To Do", "P0", "B5.8,B5.9", "")
add("5. Booking", "UI", "B5.15", "Patient my-appointments page (view / cancel / rebook)", "UI", "To Do", "P0", "B5.10,B5.12", "")

# ========== PHASE 6: Lifecycle (workflow steps 4-6) ==========
add("6. Appointment lifecycle", "Service", "L6.1", "Status transition validator (allowed next states only)", "Service", "To Do", "P0", "B5.1", "booked->checked_in->in_consultation->completed; booked->cancelled|no_show")
add("6. Appointment lifecycle", "API", "L6.2", "POST /api/appointments/:id/check-in — authorized staff", "API", "To Do", "P0", "L6.1", "Workflow step 4")
add("6. Appointment lifecycle", "API", "L6.3", "POST /api/appointments/:id/start — doctor starts consultation", "API", "To Do", "P0", "L6.1", "Workflow step 5")
add("6. Appointment lifecycle", "API", "L6.4", "POST /api/appointments/:id/complete — doctor completes consultation", "API", "To Do", "P0", "L6.3", "Workflow step 5")
add("6. Appointment lifecycle", "API", "L6.5", "POST /api/appointments/:id/no-show — record no-show (not the same as cancel)", "API", "To Do", "P0", "L6.1", "Workflow step 6")
add("6. Appointment lifecycle", "Schema", "L6.6", "Appointment history / audit log table (status changes, actor, timestamp)", "Schema", "To Do", "P1", "B5.1", "")
add("6. Appointment lifecycle", "API", "L6.7", "GET /api/appointments/:id/history", "API", "To Do", "P1", "L6.6", "")
add("6. Appointment lifecycle", "UI", "L6.8", "Doctor/staff day board: check-in, start, complete, no-show actions", "UI", "To Do", "P0", "L6.2,L6.3,L6.4,L6.5", "")

# ========== PHASE 7: Rescheduling (workflow steps 7-8) ==========
add("7. Rescheduling", "Policy", "R7.1", "Define closing-time / unfinished checked-in reschedule policy", "Docs", "To Do", "P0", "L6.2", "Checked-in not seen before closing may be rescheduled")
add("7. Rescheduling", "Schema", "R7.2", "Link previous_appointment_id / reschedule chain on appointments", "Schema", "To Do", "P0", "B5.1", "Preserve previous and new details")
add("7. Rescheduling", "Service", "R7.3", "rescheduleService — mark old as rescheduled, create new booked appointment", "Service", "To Do", "P0", "R7.1,R7.2", "Keep no-show, cancelled, rescheduled distinct")
add("7. Rescheduling", "Service", "R7.4", "Automatic end-of-day job / endpoint for eligible checked-in patients", "Service", "To Do", "P1", "R7.3", "")
add("7. Rescheduling", "API", "R7.5", "POST /api/appointments/:id/reschedule", "API", "To Do", "P0", "R7.3", "")
add("7. Rescheduling", "UI", "R7.6", "Admin/staff reschedule UI + confirmation of old vs new slot", "UI", "To Do", "P1", "R7.5", "")

# ========== PHASE 8: Dashboards ==========
add("8. Dashboards", "Patient", "DB8.1", "Patient dashboard: upcoming appointments, quick book, cancel", "UI", "Partial", "P1", "B5.15", "views/dashboard/patient.ejs exists as stub; needs real data")
add("8. Dashboards", "Doctor", "DB8.2", "Doctor dashboard: today's schedule, availability shortcut, consultation actions", "UI", "To Do", "P1", "L6.8,AV4.10", "")
add("8. Dashboards", "Admin", "DB8.3", "Admin dashboard: users, doctors, appointment overview metrics", "UI", "Partial", "P1", "U3.5", "Basic stats on home; needs appointment metrics after booking")

# ========== PHASE 9: Quality / release ==========
add("9. Quality & release", "Validation", "Q9.1", "Request validation layer (body/params/query) for all write APIs", "Middleware", "To Do", "P1", "", "")
add("9. Quality & release", "Security", "Q9.2", "Production security review (cookies, CORS, rate limits, helmet, secrets)", "Security", "To Do", "P1", "U3.14", "")
add("9. Quality & release", "Testing", "Q9.3", "Automated tests for auth, promote/revert, booking conflict, status transitions", "Tests", "To Do", "P1", "B5.5,L6.1", "")
add("9. Quality & release", "Performance", "Q9.4", "Indexes and query performance review", "DB", "To Do", "P2", "B5.3", "")
add("9. Quality & release", "Docs", "Q9.5", "Setup / migration / env documentation", "Docs", "To Do", "P1", "", "")
add("9. Quality & release", "Deploy", "Q9.6", "Deployment config (env, process manager, DB migrate on release)", "Ops", "To Do", "P2", "Q9.5", "")

out = Path(__file__).resolve().parents[1] / "doctor_appointment_feature_tasklist.csv"
with out.open("w", newline="", encoding="utf-8-sig") as f:
    csv.writer(f).writerows(rows)

status_counts = Counter(r[5] for r in rows[1:])
feature_rollups = {}
for r in rows[1:]:
    feature_rollups.setdefault((r[0], r[1]), set()).add(r[5])

print(f"Wrote {out}")
print(f"Total tasks: {len(rows) - 1}")
print("By status:", dict(status_counts))
print("\nFeature rollup:")
for (phase, feature), sts in feature_rollups.items():
    if sts == {"Done"}:
        rollup = "Done"
    elif "Done" in sts or "Partial" in sts:
        rollup = "Partial"
    else:
        rollup = "To Do"
    print(f"  [{rollup}] {phase} / {feature}: {', '.join(sorted(sts))}")
