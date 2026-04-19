"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { Course } from "@/models/Course";
import { requireRole } from "@/lib/rbac";
import { courseSchema } from "@/lib/validators";

function extractPrereqs(formData: FormData): string[] {
  return formData.getAll("prerequisites").map(String).filter(Boolean);
}

export async function createCourse(formData: FormData) {
  await requireRole("admin");
  await connectDB();
  const parsed = courseSchema.parse({
    code: formData.get("code"),
    title: formData.get("title"),
    creditHours: formData.get("creditHours"),
    department: formData.get("department"),
    description: formData.get("description") ?? "",
    prerequisites: extractPrereqs(formData),
  });
  await Course.create(parsed);
  revalidatePath("/admin/courses");
}

export async function updateCourse(id: string, formData: FormData) {
  await requireRole("admin");
  await connectDB();
  const parsed = courseSchema.parse({
    code: formData.get("code"),
    title: formData.get("title"),
    creditHours: formData.get("creditHours"),
    department: formData.get("department"),
    description: formData.get("description") ?? "",
    prerequisites: extractPrereqs(formData),
  });
  await Course.findByIdAndUpdate(id, parsed);
  revalidatePath("/admin/courses");
  revalidatePath(`/admin/courses/${id}`);
}

export async function deleteCourse(id: string) {
  await requireRole("admin");
  await connectDB();
  await Course.findByIdAndDelete(id);
  revalidatePath("/admin/courses");
}
