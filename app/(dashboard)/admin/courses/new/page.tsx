import { redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Department } from "@/models/Department";
import { Course } from "@/models/Course";
import { createCourse } from "@/actions/courses";
import { CourseForm } from "@/components/forms/course-form";

export default async function NewCoursePage() {
  await requireRole("admin");
  await connectDB();
  const [departments, courses] = await Promise.all([
    Department.find().sort({ code: 1 }).lean(),
    Course.find().sort({ code: 1 }).lean(),
  ]);

  async function action(fd: FormData) {
    "use server";
    await createCourse(fd);
    redirect("/admin/courses");
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">New course</h1>
      <CourseForm
        action={action}
        departments={departments.map((d) => ({ _id: String(d._id), code: d.code, name: d.name }))}
        courses={courses.map((c) => ({ _id: String(c._id), code: c.code, title: c.title }))}
        submitLabel="Create"
      />
    </div>
  );
}
