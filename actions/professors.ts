"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Professor } from "@/models/Professor";
import { requireRole } from "@/lib/rbac";
import { professorSchema } from "@/lib/validators";

export async function createProfessor(formData: FormData) {
  await requireRole("admin");
  await connectDB();
  const parsed = professorSchema.parse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    employeeId: formData.get("employeeId"),
    department: formData.get("department"),
    title: formData.get("title") ?? "Lecturer",
  });
  const passwordHash = await bcrypt.hash(parsed.password, 10);
  const user = await User.create({
    name: parsed.name,
    email: parsed.email.toLowerCase(),
    passwordHash,
    role: "professor",
  });
  await Professor.create({
    userId: user._id,
    employeeId: parsed.employeeId,
    department: parsed.department,
    title: parsed.title,
  });
  revalidatePath("/admin/professors");
}

export async function deleteProfessor(id: string) {
  await requireRole("admin");
  await connectDB();
  const prof = await Professor.findById(id);
  if (!prof) return;
  await User.findByIdAndDelete(prof.userId);
  await prof.deleteOne();
  revalidatePath("/admin/professors");
}
