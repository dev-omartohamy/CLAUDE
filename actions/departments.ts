"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { Department } from "@/models/Department";
import { requireRole } from "@/lib/rbac";
import { departmentSchema } from "@/lib/validators";

export async function createDepartment(formData: FormData) {
  await requireRole("admin");
  await connectDB();
  const parsed = departmentSchema.parse({
    code: formData.get("code"),
    name: formData.get("name"),
  });
  await Department.create(parsed);
  revalidatePath("/admin/departments");
}

export async function deleteDepartment(id: string) {
  await requireRole("admin");
  await connectDB();
  await Department.findByIdAndDelete(id);
  revalidatePath("/admin/departments");
}
