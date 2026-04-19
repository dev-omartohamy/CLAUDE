"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { Semester } from "@/models/Semester";
import { requireRole } from "@/lib/rbac";
import { semesterSchema } from "@/lib/validators";

export async function createSemester(formData: FormData) {
  await requireRole("admin");
  await connectDB();
  const parsed = semesterSchema.parse({
    name: formData.get("name"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    registrationOpen: formData.get("registrationOpen") === "on",
    isCurrent: formData.get("isCurrent") === "on",
  });
  if (parsed.isCurrent) {
    await Semester.updateMany({ isCurrent: true }, { isCurrent: false });
  }
  await Semester.create(parsed);
  revalidatePath("/admin/semesters");
}

export async function toggleRegistration(id: string, open: boolean) {
  await requireRole("admin");
  await connectDB();
  await Semester.findByIdAndUpdate(id, { registrationOpen: open });
  revalidatePath("/admin/semesters");
}

export async function setCurrentSemester(id: string) {
  await requireRole("admin");
  await connectDB();
  await Semester.updateMany({ isCurrent: true }, { isCurrent: false });
  await Semester.findByIdAndUpdate(id, { isCurrent: true });
  revalidatePath("/admin/semesters");
}

export async function deleteSemester(id: string) {
  await requireRole("admin");
  await connectDB();
  await Semester.findByIdAndDelete(id);
  revalidatePath("/admin/semesters");
}
