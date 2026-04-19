"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/rbac";
import { Professor } from "@/models/Professor";
import { Section } from "@/models/Section";
import { Enrollment } from "@/models/Enrollment";
import { Student } from "@/models/Student";
import { computeGPA, letterToPoints, sumEarnedCredits, type Letter, LETTER_GRADES } from "@/lib/gpa";

async function recomputeStudentAggregates(studentId: string) {
  const completed = await Enrollment.find({ student: studentId, status: "completed" })
    .select("creditHours grade")
    .lean();
  const items = completed
    .filter((e) => e.grade)
    .map((e) => ({ creditHours: e.creditHours, grade: e.grade as Letter }));
  const cgpa = computeGPA(items);
  const earned = sumEarnedCredits(items);
  await Student.findByIdAndUpdate(studentId, {
    cachedCGPA: cgpa,
    cachedEarnedCredits: earned,
  });
}

export type GradeResult = { ok: true } | { ok: false; error: string };

export async function submitGrades(sectionId: string, formData: FormData): Promise<GradeResult> {
  const user = await requireRole("professor");
  await connectDB();

  const prof = await Professor.findOne({ userId: user.id });
  if (!prof) return { ok: false, error: "Professor profile not found." };

  const section = await Section.findById(sectionId).populate("semester");
  if (!section) return { ok: false, error: "Section not found." };
  if (String(section.professor) !== String(prof._id)) {
    return { ok: false, error: "You do not teach this section." };
  }
  const semester = section.semester as unknown as { registrationOpen: boolean };
  if (semester?.registrationOpen) {
    return { ok: false, error: "Grades can only be entered after registration closes." };
  }

  const enrollments = await Enrollment.find({ section: section._id });

  const touchedStudents = new Set<string>();
  for (const enr of enrollments) {
    const raw = formData.get(`grade:${String(enr._id)}`);
    if (!raw) continue;
    const letter = String(raw) as Letter;
    if (!LETTER_GRADES.includes(letter)) continue;
    enr.grade = letter;
    enr.gradePoints = letterToPoints(letter);
    enr.status = "completed";
    await enr.save();
    touchedStudents.add(String(enr.student));
  }

  for (const sid of touchedStudents) await recomputeStudentAggregates(sid);

  revalidatePath(`/professor/sections/${sectionId}/grades`);
  revalidatePath("/student/transcript");
  revalidatePath("/student/enrollments");
  return { ok: true };
}
