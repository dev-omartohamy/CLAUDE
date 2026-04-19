import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Student } from "@/models/Student";
import { Semester } from "@/models/Semester";
import { Enrollment } from "@/models/Enrollment";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatMeeting, type Meeting } from "@/lib/schedule";
import { DropButton } from "@/components/enroll-button";

export default async function EnrollmentsPage() {
  const user = await requireRole("student");
  await connectDB();
  const student = await Student.findOne({ userId: user.id }).lean();
  if (!student) return <p className="text-muted-foreground">No student profile.</p>;
  const semester = await Semester.findOne({ isCurrent: true }).lean();
  const enrollments = semester
    ? await Enrollment.find({ student: student._id, semester: semester._id })
        .populate<{ course: { code: string; title: string; creditHours: number } }>(
          "course",
          "code title creditHours"
        )
        .populate<{ section: { schedule: Meeting[] } }>("section", "schedule")
        .lean()
    : [];

  const totalCredits = enrollments
    .filter((e) => e.status === "enrolled")
    .reduce((s, e) => s + (e.creditHours ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My enrollments</h1>
        <p className="text-muted-foreground">
          Semester: {semester?.name ?? "—"} · Total credits this term: {totalCredits}
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>This semester</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>CR</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.map((e) => (
                <TableRow key={String(e._id)}>
                  <TableCell className="font-mono">
                    {e.course?.code}{" "}
                    <span className="text-muted-foreground font-sans">{e.course?.title}</span>
                  </TableCell>
                  <TableCell>{e.creditHours}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {(e.section?.schedule ?? []).map(formatMeeting).join(" · ")}
                  </TableCell>
                  <TableCell>
                    {e.status === "completed" ? (
                      <Badge variant="success" className="capitalize">
                        {e.status}
                      </Badge>
                    ) : e.status === "dropped" ? (
                      <Badge variant="destructive" className="capitalize">
                        {e.status}
                      </Badge>
                    ) : (
                      <Badge className="capitalize">{e.status}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="font-mono">{e.grade ?? "—"}</TableCell>
                  <TableCell>
                    {e.status === "enrolled" && semester?.registrationOpen && (
                      <DropButton enrollmentId={String(e._id)} />
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {enrollments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground text-center py-8">
                    No enrollments this semester.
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
