import { requireUser } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Student } from "@/models/Student";
import { Professor } from "@/models/Professor";
import { Course } from "@/models/Course";
import { Section } from "@/models/Section";
import { Enrollment } from "@/models/Enrollment";
import { Semester } from "@/models/Semester";

export default async function DashboardPage() {
  const user = await requireUser();
  await connectDB();

  if (user.role === "admin") {
    const [students, professors, courses, sections] = await Promise.all([
      Student.countDocuments(),
      Professor.countDocuments(),
      Course.countDocuments(),
      Section.countDocuments(),
    ]);
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Admin overview</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Students" value={students} />
          <Stat label="Professors" value={professors} />
          <Stat label="Courses" value={courses} />
          <Stat label="Sections" value={sections} />
        </div>
      </div>
    );
  }

  if (user.role === "professor") {
    const prof = await Professor.findOne({ userId: user.id }).lean();
    const semester = await Semester.findOne({ isCurrent: true }).lean();
    const mySections = prof
      ? await Section.countDocuments({
          professor: prof._id,
          ...(semester ? { semester: semester._id } : {}),
        })
      : 0;
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Professor dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat label="Sections (current term)" value={mySections} />
          <Stat label="Current semester" value={semester?.name ?? "—"} />
        </div>
      </div>
    );
  }

  const student = await Student.findOne({ userId: user.id }).lean();
  const semester = await Semester.findOne({ isCurrent: true }).lean();
  const currentEnrollments = student
    ? await Enrollment.countDocuments({
        student: student._id,
        status: "enrolled",
        ...(semester ? { semester: semester._id } : {}),
      })
    : 0;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Student dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="CGPA" value={(student?.cachedCGPA ?? 0).toFixed(2)} />
        <Stat label="Earned credits" value={student?.cachedEarnedCredits ?? 0} />
        <Stat label="Enrolled courses" value={currentEnrollments} />
        <Stat label="Current semester" value={semester?.name ?? "—"} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent className="text-3xl font-bold">{value}</CardContent>
    </Card>
  );
}
