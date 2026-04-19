"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Student } from "@/models/Student";
import { requireRole } from "@/lib/rbac";
import { studentSchema } from "@/lib/validators";

export async function createStudent(formData: FormData) {
  await requireRole("admin");
  await connectDB();
  const parsed = studentSchema.parse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    studentId: formData.get("studentId"),
    department: formData.get("department"),
    level: formData.get("level"),
    admissionYear: formData.get("admissionYear"),
  });
  const passwordHash = await bcrypt.hash(parsed.password, 10);
  const user = await User.create({
    name: parsed.name,
    email: parsed.email.toLowerCase(),
    passwordHash,
    role: "student",
  });
  await Student.create({
    userId: user._id,
    studentId: parsed.studentId,
    department: parsed.department,
    level: parsed.level,
    admissionYear: parsed.admissionYear,
  });
  revalidatePath("/admin/students");
}

export async function deleteStudent(id: string) {
  await requireRole("admin");
  await connectDB();
  const student = await Student.findById(id);
  if (!student) return;
  await User.findByIdAndDelete(student.userId);
  await student.deleteOne();
  revalidatePath("/admin/students");
}
