"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { Section } from "@/models/Section";
import { requireRole } from "@/lib/rbac";
import { sectionSchema } from "@/lib/validators";

function parseSchedule(formData: FormData) {
  const days = formData.getAll("schedule.day").map(String);
  const starts = formData.getAll("schedule.start").map(String);
  const ends = formData.getAll("schedule.end").map(String);
  const rooms = formData.getAll("schedule.room").map(String);
  const out: { day: number; start: string; end: string; room: string }[] = [];
  for (let i = 0; i < days.length; i++) {
    if (!days[i] || !starts[i] || !ends[i]) continue;
    out.push({ day: Number(days[i]), start: starts[i], end: ends[i], room: rooms[i] ?? "" });
  }
  return out;
}

export async function createSection(formData: FormData) {
  await requireRole("admin");
  await connectDB();
  const parsed = sectionSchema.parse({
    course: formData.get("course"),
    semester: formData.get("semester"),
    professor: formData.get("professor"),
    capacity: formData.get("capacity"),
    schedule: parseSchedule(formData),
  });
  await Section.create(parsed);
  revalidatePath("/admin/sections");
}

export async function updateSection(id: string, formData: FormData) {
  await requireRole("admin");
  await connectDB();
  const parsed = sectionSchema.parse({
    course: formData.get("course"),
    semester: formData.get("semester"),
    professor: formData.get("professor"),
    capacity: formData.get("capacity"),
    schedule: parseSchedule(formData),
  });
  await Section.findByIdAndUpdate(id, parsed);
  revalidatePath("/admin/sections");
  revalidatePath(`/admin/sections/${id}`);
}

export async function deleteSection(id: string) {
  await requireRole("admin");
  await connectDB();
  await Section.findByIdAndDelete(id);
  revalidatePath("/admin/sections");
}
