# Credit Hours Management System (CHMS)

A university-style credit-hours management system built with **Next.js 16**, **MongoDB**, **NextAuth.js v5**, and **Tailwind CSS + shadcn/ui**. Admins manage the catalog, professors grade their sections, and students register for courses, view their schedule, and read their transcript.

## Features

- Role-based auth (admin / professor / student), credentials + JWT sessions
- Admin CRUD for departments, courses, semesters, sections, students, professors
- Student course registration with:
  - prerequisite enforcement
  - duplicate-enrollment prevention
  - capacity limits
  - schedule-conflict detection
- Professor grade entry (locked while registration is open)
- Automatic term-GPA and CGPA calculation with cached aggregates on `Student`
- Transcript page grouped by semester, with printable layout (`window.print()`)
- Semester management: open/close registration, mark current semester

## Tech stack

| Layer        | Choice                                    |
| ------------ | ----------------------------------------- |
| Framework    | Next.js 16 (App Router, Server Actions)   |
| Database     | MongoDB via Mongoose                      |
| Auth         | NextAuth.js v5 (Credentials + JWT)        |
| UI           | Tailwind CSS, shadcn/ui primitives        |
| Validation   | Zod                                       |

## Getting started

```bash
# 1. install
npm install

# 2. env
cp .env.example .env.local
# edit .env.local and set MONGODB_URI + AUTH_SECRET
#   AUTH_SECRET can be generated with: openssl rand -base64 32

# 3. seed a demo dataset
npm run seed

# 4. run
npm run dev
# open http://localhost:3000
```

### Seeded demo logins

| Role      | Email                 | Password     |
| --------- | --------------------- | ------------ |
| Admin     | admin@chms.local      | Admin@123    |
| Professor | prof1@chms.local      | Prof@123     |
| Student   | student1@chms.local   | Student@123  |
| Student   | student2@chms.local   | Student@123  |
| Student   | student3@chms.local   | Student@123  |

The seed also creates: department `CS`, 4 courses (`CS101`, `MA101`, `CS201`, `CS301` with prerequisites), the current semester `Fall 2026` with registration open, and 2 sections.

## End-to-end verification

1. Sign in as **admin** → verify you can CRUD a department, a course, a semester, a section.
2. Sign in as **student1** → `/student/register`. Enroll in `CS101`. Attempt to enroll in `CS201` — blocked (prerequisite missing). Attempt to enroll in a second section that overlaps — blocked (schedule conflict).
3. Back as admin → `/admin/semesters` → close registration on the current semester.
4. Sign in as **prof1** → `/professor/sections/{id}/grades`. Assign letter grades to the roster and submit.
5. Back as **student1** → `/student/transcript`. Confirm the term table, term GPA, CGPA, and earned credit hours.

## Project layout

```
app/
  (auth)/login/             # sign-in page
  (dashboard)/              # authenticated area
    admin/                  # admin CRUD surfaces
    professor/              # sections + grade entry
    student/                # register, enrollments, transcript
  api/auth/[...nextauth]/   # NextAuth route handler
actions/                    # server actions (use 'use server')
components/                 # shadcn ui primitives + shared pieces
lib/                        # auth, rbac, mongodb, gpa, schedule, validators
models/                     # Mongoose schemas
scripts/seed.ts             # idempotent demo seed
middleware.ts               # protects /dashboard, /admin, /professor, /student
```

## GPA scale

4.0 scale. A+/A=4.0, A-=3.7, B+=3.3, B=3.0, B-=2.7, C+=2.3, C=2.0, C-=1.7, D+=1.3, D=1.0, F=0.0. `W` is recorded but not counted in GPA. Passing = not F and not W.

## Notes

- The current semester is a single globally-flagged `Semester` row (`isCurrent: true`); setting current on another clears the previous.
- Student CGPA and earned credits are cached on the `Student` doc and recomputed each time a professor submits grades.
- Grading is only allowed while `semester.registrationOpen === false`, mirroring a typical post-term grading window.
