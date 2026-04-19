"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/rbac";
import { Student } from "@/models/Student";
import { Section } from "@/models/Section";
import { Course } from "@/models/Course";
import { Semester } from "@/models/Semester";
import { Enrollment } from "@/models/Enrollment";
import { meetingsConflict, type Meeting } from "@/lib/schedule";
import { isPassing, type Letter } from "@/lib/gpa";

export type EnrollResult = { ok: true } | { ok: false; error: string };

export async function enrollInSection(sectionId: string): Promise<EnrollResult> {
  const user = await requireRole("student");
  await connectDB();

  const student = await Student.findOne({ userId: user.id });
  if (!student) return { ok: false, error: "Student profile not found." };

  const section = await Section.findById(sectionId).populate("course").populate("semester");
  if (!section) return { ok: false, error: "Section not found." };

  const semester = section.semester as unknown as { _id: unknown; registrationOpen: boolean };
  if (!semester?.registrationOpen) {
    return { ok: false, error: "Registration is closed for this semester." };
  }

  const course = section.course as unknown as {
    _id: unknown;
    creditHours: number;
    prerequisites: unknown[];
  };

  const existingSameCourse = await Enrollment.findOne({
    student: student._id,
    course: course._id,
    semester: (semester as { _id: unknown })._id,
    status: { $in: ["enrolled", "completed"] },
  });
  if (existingSameCourse) {
    return { ok: false, error: "You are already enrolled in this course this semester." };
  }

  const completed = await Enrollment.find({
    student: student._id,
    status: "completed",
  }).lean();

  const passedCourseIds = new Set(
    completed
      .filter((e) => e.grade && isPassing(e.grade as Letter))
      .map((e) => String(e.course))
  );

  if (passedCourseIds.has(String(course._id))) {
    return { ok: false, error: "You already completed this course." };
  }

  for (const prereq of course.prerequisites ?? []) {
    if (!passedCourseIds.has(String(prereq))) {
      return { ok: false, error: "Missing prerequisite for this course." };
    }
  }

  const enrolledCount = await Enrollment.countDocuments({
    section: section._id,
    status: "enrolled",
  });
  if (enrolledCount >= section.capacity) {
    return { ok: false, error: "Section is full." };
  }

  const currentEnrollments = await Enrollment.find({
    student: student._id,
    semester: (semester as { _id: unknown })._id,
    status: "enrolled",
  }).populate<{ section: { schedule: Meeting[] } }>("section", "schedule");

  const newSchedule = section.schedule as unknown as Meeting[];
  for (const e of currentEnrollments) {
    const other = e.section?.schedule ?? [];
    if (meetingsConflict(newSchedule, other)) {
      return { ok: false, error: "Schedule conflict with an existing enrollment." };
    }
  }

  await Enrollment.create({
    student: student._id,
    section: section._id,
    course: course._id,
    semester: (semester as { _id: unknown })._id,
    creditHours: course.creditHours,
    status: "enrolled",
  });

  revalidatePath("/student/register");
  revalidatePath("/student/enrollments");
  return { ok: true };
}

export async function dropEnrollment(enrollmentId: string): Promise<EnrollResult> {
  const user = await requireRole("student");
  await connectDB();
  const student = await Student.findOne({ userId: user.id });
  if (!student) return { ok: false, error: "Student profile not found." };
  const enr = await Enrollment.findById(enrollmentId).populate("semester");
  if (!enr) return { ok: false, error: "Enrollment not found." };
  if (String(enr.student) !== String(student._id)) {
    return { ok: false, error: "Not your enrollment." };
  }
  const semester = enr.semester as unknown as { registrationOpen: boolean };
  if (!semester?.registrationOpen) {
    return { ok: false, error: "Cannot drop after registration closes." };
  }
  if (enr.status !== "enrolled") {
    return { ok: false, error: "Only active enrollments can be dropped." };
  }
  enr.status = "dropped";
  await enr.save();
  revalidatePath("/student/enrollments");
  revalidatePath("/student/register");
  return { ok: true };
}
