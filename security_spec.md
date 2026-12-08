# CHI Student Portal — Security Specification (Phase 0)

## 1. Data Invariants

1. **Identity & Privilege Separation**: A newly registering user cannot self-assign `role: "admin"` in `/users/{userId}` or `/directory/{userId}`, nor create a document in `/admins/{userId}` unless they are already an authenticated, email-verified administrator.
2. **PII Isolation**: Personal Identifiable Information (`email`, `phone`, `nationalId`) stored in `/users/{userId}` is readable only by the owning user (`request.auth.uid == userId`) or a verified administrator. Public/peer academic lookups use `/directory/{userId}`, which stores zero PII.
3. **Course Referential Integrity**: An enrollment in `/enrollments/{enrollmentId}` cannot be created unless the referenced `/courses/{courseId}` exists, is `'open'`, and `incoming().instructorId` matches the course's `instructorId`.
4. **Initial Enrollment State Integrity**: Students enrolling in a course cannot inject pre-populated grades (`midtermScore == 0`, `courseworkScore == 0`, `finalScore == 0`, `totalScore == 0`, `letterGrade == 'In Progress'`, `status == 'enrolled'`).
5. **Tiered Update Authority**:
   - Students may only transition their own enrollment from `'enrolled'` to `'dropped'`.
   - Assigned course instructors may only update grading and attendance fields (`midtermScore`, `courseworkScore`, `finalScore`, `totalScore`, `letterGrade`, `attendanceRate`, `status`, `updatedAt`) on enrollments belonging to their courses.
   - Only verified admins (or the assigned instructor for their own course) can create/modify courses; only admins can delete courses.
6. **Temporal & Immutable Field Integrity**: `createdAt == request.time` on creation, `updatedAt == request.time` on creation and update, and `createdAt`, `uid`, `studentId`, `courseId` remain immutable after creation.

## 2. The "Dirty Dozen" Attack Payloads

1. **Privilege Escalation on Registration (`/users/attacker`)**:
   `{ "uid": "attacker", "role": "admin", "email": "attacker@example.com", ... }` -> **DENIED** (`role` must be `'student'` or `'instructor'` on self-create).
2. **Role Tampering on Profile Update (`/users/student1`)**:
   `{ "role": "admin", "updatedAt": request.time }` -> **DENIED** (`affectedKeys` forbids changing `role` by non-admin).
3. **Ghost Field Injection on User Create (`/users/student1`)**:
   `{ "uid": "student1", ..., "isVerified": true }` -> **DENIED** (`keys().hasOnly(...)` rejects unknown fields).
4. **Cross-User PII Read (`GET /users/victim1` by `student1`)**:
   Read attempt by non-owner, non-admin -> **DENIED**.
5. **Unverified Email Admin Spoof**:
   User with `email == "hggh87t@gmail.com"` and `email_verified == false` -> **DENIED** (`isAdmin()` requires `email_verified == true`).
6. **Self-Assigned Grade Injection on Enrollment Create (`/enrollments/e1`)**:
   `{ "studentId": "student1", "courseId": "cs101", "totalScore": 100, "letterGrade": "A+", "status": "completed", ... }` -> **DENIED** (must start at 0 / `'In Progress'` / `'enrolled'`).
7. **Orphaned Enrollment Create (`/enrollments/e2`)**:
   `{ "studentId": "student1", "courseId": "nonexistent_course", ... }` -> **DENIED** (`exists(/courses/nonexistent_course)` fails).
8. **Student Grading Own Enrollment (`UPDATE /enrollments/e1` by `student1`)**:
   `{ "finalScore": 50, "totalScore": 100, "letterGrade": "A+", "updatedAt": request.time }` -> **DENIED** (students can only update `status` to `'dropped'`).
9. **Unauthorized Instructor Grading Another Instructor's Course (`UPDATE /enrollments/e1` by `instructor2`)**:
   `{ "midtermScore": 28, ... }` where `existing().instructorId == "instructor1"` -> **DENIED**.
10. **ID Poisoning / Resource Exhaustion (`CREATE /courses/<200-char-id>`)**:
    Document ID exceeding 128 chars or containing invalid symbols -> **DENIED** (`isValidId()` rejects).
11. **Backdated Timestamp Spoofing (`CREATE /announcements/a1`)**:
    `{ ..., "createdAt": "2020-01-01T00:00:00Z" }` -> **DENIED** (`createdAt == request.time` fails).
12. **Unscoped List Query on Enrollments (`LIST /enrollments` without student/instructor filter)**:
    Querying all enrollments as `student1` -> **DENIED** (`allow list` requires `resource.data.studentId == request.auth.uid || resource.data.instructorId == request.auth.uid || isAdmin()`).
