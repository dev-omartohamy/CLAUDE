import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Department } from "@/models/Department";
import { Course } from "@/models/Course";
import { updateCourse } from "@/actions/courses";
import { CourseForm } from "@/components/forms/course-form";

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin");
  await connectDB();
  const { id } = await params;
  const [course, departments, courses] = await Promise.all([
    Course.findById(id).lean(),
    Department.find().sort({ code: 1 }).lean(),
    Course.find({ _id: { $ne: id } }).sort({ code: 1 }).lean(),
  ]);
  if (!course) notFound();

  async function action(fd: FormData) {
    "use server";
    await updateCourse(id, fd);
    redirect("/admin/courses");
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">Edit course</h1>
      <CourseForm
        action={action}
        departments={departments.map((d) => ({ _id: String(d._id), code: d.code, name: d.name }))}
        courses={courses.map((c) => ({ _id: String(c._id), code: c.code, title: c.title }))}
        initial={{
          code: course.code,
          title: course.title,
          creditHours: course.creditHours,
          department: String(course.department),
          description: course.description ?? "",
          prerequisites: (course.prerequisites ?? []).map((p) => String(p)),
        }}
        submitLabel="Save"
      />
    </div>
  );
}
