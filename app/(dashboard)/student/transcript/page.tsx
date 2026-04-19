import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Student } from "@/models/Student";
import { Enrollment } from "@/models/Enrollment";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { computeGPA, sumEarnedCredits, type Letter } from "@/lib/gpa";
import { Printer } from "lucide-react";
import { PrintButton } from "@/components/print-button";

type TermRow = {
  enrollments: Array<{
    _id: string;
    courseCode: string;
    courseTitle: string;
    creditHours: number;
    grade: Letter;
  }>;
  semesterName: string;
  start: Date;
};

export default async function TranscriptPage() {
  const user = await requireRole("student");
  await connectDB();
  const student = await Student.findOne({ userId: user.id })
    .populate<{ userId: { name: string } }>("userId", "name")
    .populate<{ department: { code: string; name: string } }>("department", "code name")
    .lean();
  if (!student) return <p className="text-muted-foreground">No student profile.</p>;

  const enrollments = await Enrollment.find({
    student: student._id,
    status: "completed",
    grade: { $ne: null },
  })
    .populate<{ course: { code: string; title: string } }>("course", "code title")
    .populate<{ semester: { name: string; startDate: Date } }>("semester", "name startDate")
    .lean();

  const byTerm = new Map<string, TermRow>();
  for (const e of enrollments) {
    const key = String(e.semester?._id ?? e.semester);
    if (!byTerm.has(key)) {
      byTerm.set(key, {
        enrollments: [],
        semesterName: e.semester?.name ?? "—",
        start: e.semester?.startDate ?? new Date(0),
      });
    }
    byTerm.get(key)!.enrollments.push({
      _id: String(e._id),
      courseCode: e.course?.code ?? "—",
      courseTitle: e.course?.title ?? "",
      creditHours: e.creditHours,
      grade: e.grade as Letter,
    });
  }

  const terms = [...byTerm.values()].sort((a, b) => +new Date(a.start) - +new Date(b.start));

  const allItems = enrollments
    .filter((e) => e.grade)
    .map((e) => ({ creditHours: e.creditHours, grade: e.grade as Letter }));
  const cgpa = computeGPA(allItems);
  const earned = sumEarnedCredits(allItems);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold">Academic transcript</h1>
          <p className="text-muted-foreground">
            {student.userId?.name} · {student.studentId} · {student.department?.name}
          </p>
        </div>
        <PrintButton>
          <Printer className="h-4 w-4 mr-2" />
          Print
        </PrintButton>
      </div>

      <div className="hidden print:block mb-6">
        <h1 className="text-3xl font-bold">Official transcript</h1>
        <p>
          {student.userId?.name} · ID {student.studentId} · {student.department?.name}
        </p>
      </div>

      {terms.map((term) => {
        const termGPA = computeGPA(term.enrollments);
        return (
          <Card key={term.semesterName}>
            <CardHeader>
              <CardTitle>{term.semesterName}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Credits</TableHead>
                    <TableHead>Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {term.enrollments.map((e) => (
                    <TableRow key={e._id}>
                      <TableCell className="font-mono">{e.courseCode}</TableCell>
                      <TableCell>{e.courseTitle}</TableCell>
                      <TableCell>{e.creditHours}</TableCell>
                      <TableCell className="font-mono">{e.grade}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={2} className="font-semibold">
                      Term GPA
                    </TableCell>
                    <TableCell colSpan={2} className="font-bold">
                      {termGPA.toFixed(2)}
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </CardContent>
          </Card>
        );
      })}

      {terms.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No completed coursework yet.
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Cumulative summary</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-3">
          <div>
            <div className="text-sm text-muted-foreground">CGPA</div>
            <div className="text-3xl font-bold">{cgpa.toFixed(2)}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Earned credit hours</div>
            <div className="text-3xl font-bold">{earned}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Terms completed</div>
            <div className="text-3xl font-bold">{terms.length}</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
