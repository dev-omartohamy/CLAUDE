import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Course } from "@/models/Course";
import { Semester } from "@/models/Semester";
import { Professor } from "@/models/Professor";
import { Section } from "@/models/Section";
import { updateSection } from "@/actions/sections";
import { SectionForm } from "@/components/forms/section-form";

export default async function EditSectionPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin");
  await connectDB();
  const { id } = await params;
  const [section, courses, semesters, profs] = await Promise.all([
    Section.findById(id).lean(),
    Course.find().sort({ code: 1 }).lean(),
    Semester.find().sort({ startDate: -1 }).lean(),
    Professor.find().populate<{ userId: { name: string } }>("userId", "name").lean(),
  ]);
  if (!section) notFound();

  async function action(fd: FormData) {
    "use server";
    await updateSection(id, fd);
    redirect("/admin/sections");
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Edit section</h1>
      <SectionForm
        action={action}
        courses={courses.map((c) => ({ _id: String(c._id), label: `${c.code} — ${c.title}` }))}
        semesters={semesters.map((s) => ({ _id: String(s._id), label: s.name }))}
        professors={profs.map((p) => ({
          _id: String(p._id),
          label: `${p.employeeId} — ${p.userId?.name ?? ""}`,
        }))}
        initial={{
          course: String(section.course),
          semester: String(section.semester),
          professor: String(section.professor),
          capacity: section.capacity,
          schedule: (section.schedule ?? []).map((m) => ({
            day: m.day,
            start: m.start,
            end: m.end,
            room: m.room ?? "",
          })),
        }}
        submitLabel="Save"
      />
    </div>
  );
}
