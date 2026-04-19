import { notFound } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Professor } from "@/models/Professor";
import { Section } from "@/models/Section";
import { Enrollment } from "@/models/Enrollment";
import { submitGrades } from "@/actions/grades";
import { LETTER_GRADES } from "@/lib/gpa";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function GradeEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("professor");
  await connectDB();
  const { id } = await params;

  const prof = await Professor.findOne({ userId: user.id }).lean();
  if (!prof) notFound();
  const section = await Section.findById(id)
    .populate<{ course: { code: string; title: string; creditHours: number } }>(
      "course",
      "code title creditHours"
    )
    .populate<{ semester: { name: string; registrationOpen: boolean } }>(
      "semester",
      "name registrationOpen"
    )
    .lean();
  if (!section || String(section.professor) !== String(prof._id)) notFound();

  const enrollments = await Enrollment.find({ section: section._id })
    .populate<{
      student: {
        studentId: string;
        userId: { name: string };
      };
    }>({
      path: "student",
      populate: { path: "userId", select: "name" },
    })
    .sort({ "student.studentId": 1 })
    .lean();

  const open = section.semester?.registrationOpen;

  async function action(fd: FormData) {
    "use server";
    await submitGrades(id, fd);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Grade entry</h1>
          <p className="text-muted-foreground">
            {section.course?.code} — {section.course?.title} · {section.semester?.name}
          </p>
        </div>
        {open ? (
          <Badge variant="warning">Registration open — grading locked</Badge>
        ) : (
          <Badge variant="success">Grading open</Badge>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Roster</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={action} className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Current grade</TableHead>
                  <TableHead>Assign</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollments.map((e) => (
                  <TableRow key={String(e._id)}>
                    <TableCell className="font-mono">{e.student?.studentId}</TableCell>
                    <TableCell>{e.student?.userId?.name}</TableCell>
                    <TableCell className="capitalize">{e.status}</TableCell>
                    <TableCell className="font-mono">{e.grade ?? "—"}</TableCell>
                    <TableCell>
                      <select
                        name={`grade:${String(e._id)}`}
                        defaultValue=""
                        disabled={open || e.status === "dropped"}
                        className="h-9 rounded-md border border-input bg-transparent px-2 text-sm"
                      >
                        <option value="">— keep —</option>
                        {LETTER_GRADES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </TableCell>
                  </TableRow>
                ))}
                {enrollments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-muted-foreground text-center py-8">
                      No enrolled students.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <Button type="submit" disabled={open}>
              Submit grades
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
