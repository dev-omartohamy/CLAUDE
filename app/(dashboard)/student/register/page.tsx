import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Student } from "@/models/Student";
import { Semester } from "@/models/Semester";
import { Section } from "@/models/Section";
import { Enrollment } from "@/models/Enrollment";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMeeting } from "@/lib/schedule";
import { EnrollButton } from "@/components/enroll-button";

export default async function RegisterPage() {
  const user = await requireRole("student");
  await connectDB();

  const student = await Student.findOne({ userId: user.id }).lean();
  if (!student) {
    return <p className="text-muted-foreground">No student profile linked to your account.</p>;
  }
  const semester = await Semester.findOne({ isCurrent: true }).lean();
  if (!semester) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Course registration</h1>
        <p className="text-muted-foreground">No current semester has been configured yet.</p>
      </div>
    );
  }

  const [sections, myEnrollments, counts] = await Promise.all([
    Section.find({ semester: semester._id })
      .populate<{ course: { code: string; title: string; creditHours: number } }>(
        "course",
        "code title creditHours"
      )
      .populate<{ professor: { userId: { name: string } } }>({
        path: "professor",
        populate: { path: "userId", select: "name" },
      })
      .lean(),
    Enrollment.find({ student: student._id, semester: semester._id })
      .select("section status course")
      .lean(),
    Enrollment.aggregate<{ _id: unknown; n: number }>([
      { $match: { semester: semester._id, status: "enrolled" } },
      { $group: { _id: "$section", n: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.n]));
  const myActiveSectionIds = new Set(
    myEnrollments.filter((e) => e.status !== "dropped").map((e) => String(e.section))
  );
  const myActiveCourseIds = new Set(
    myEnrollments.filter((e) => e.status !== "dropped").map((e) => String(e.course))
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Course registration</h1>
          <p className="text-muted-foreground">Semester: {semester.name}</p>
        </div>
        {semester.registrationOpen ? (
          <Badge variant="success">Registration open</Badge>
        ) : (
          <Badge variant="secondary">Registration closed</Badge>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available sections</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>CR</TableHead>
                <TableHead>Professor</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Seats</TableHead>
                <TableHead className="w-44" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sections.map((s) => {
                const enrolled = countMap.get(String(s._id)) ?? 0;
                const full = enrolled >= s.capacity;
                const alreadyInSection = myActiveSectionIds.has(String(s._id));
                const alreadyInCourse = myActiveCourseIds.has(String(s.course?._id));
                const prof = s.professor as unknown as { userId?: { name: string } } | null;
                return (
                  <TableRow key={String(s._id)}>
                    <TableCell className="font-mono">
                      {s.course?.code}{" "}
                      <span className="text-muted-foreground font-sans">{s.course?.title}</span>
                    </TableCell>
                    <TableCell>{s.course?.creditHours}</TableCell>
                    <TableCell>{prof?.userId?.name ?? "—"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {(s.schedule ?? []).map(formatMeeting).join(" · ")}
                    </TableCell>
                    <TableCell>
                      {enrolled} / {s.capacity}
                    </TableCell>
                    <TableCell>
                      {alreadyInSection ? (
                        <Badge variant="secondary">Enrolled</Badge>
                      ) : alreadyInCourse ? (
                        <Badge variant="secondary">In another section</Badge>
                      ) : (
                        <EnrollButton
                          sectionId={String(s._id)}
                          disabled={!semester.registrationOpen || full}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {sections.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground text-center py-8">
                    No sections offered this semester yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
