import { redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Course } from "@/models/Course";
import { Semester } from "@/models/Semester";
import { Professor } from "@/models/Professor";
import { createSection } from "@/actions/sections";
import { SectionForm } from "@/components/forms/section-form";

export default async function NewSectionPage() {
  await requireRole("admin");
  await connectDB();
  const [courses, semesters, profs] = await Promise.all([
    Course.find().sort({ code: 1 }).lean(),
    Semester.find().sort({ startDate: -1 }).lean(),
    Professor.find().populate<{ userId: { name: string } }>("userId", "name").lean(),
  ]);

  async function action(fd: FormData) {
    "use server";
    await createSection(fd);
    redirect("/admin/sections");
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">New section</h1>
      <SectionForm
        action={action}
        courses={courses.map((c) => ({ _id: String(c._id), label: `${c.code} — ${c.title}` }))}
        semesters={semesters.map((s) => ({ _id: String(s._id), label: s.name }))}
        professors={profs.map((p) => ({
          _id: String(p._id),
          label: `${p.employeeId} — ${p.userId?.name ?? ""}`,
        }))}
        submitLabel="Create"
      />
    </div>
  );
}
