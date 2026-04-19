import Link from "next/link";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Professor } from "@/models/Professor";
import { Section } from "@/models/Section";
import { Enrollment } from "@/models/Enrollment";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMeeting } from "@/lib/schedule";

export default async function ProfessorSectionsPage() {
  const user = await requireRole("professor");
  await connectDB();
  const prof = await Professor.findOne({ userId: user.id }).lean();
  if (!prof) {
    return <p className="text-muted-foreground">No professor profile linked to your account.</p>;
  }
  const sections = await Section.find({ professor: prof._id })
    .populate<{ course: { code: string; title: string; creditHours: number } }>(
      "course",
      "code title creditHours"
    )
    .populate<{ semester: { name: string; registrationOpen: boolean } }>(
      "semester",
      "name registrationOpen"
    )
    .lean();

  const ids = sections.map((s) => s._id);
  const counts = await Enrollment.aggregate<{ _id: unknown; n: number }>([
    { $match: { section: { $in: ids }, status: { $in: ["enrolled", "completed"] } } },
    { $group: { _id: "$section", n: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.n]));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My sections</h1>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Semester</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Roster</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sections.map((s) => {
                const open = s.semester?.registrationOpen;
                return (
                  <TableRow key={String(s._id)}>
                    <TableCell className="font-mono">
                      {s.course?.code}{" "}
                      <span className="text-muted-foreground font-sans">{s.course?.title}</span>
                    </TableCell>
                    <TableCell>{s.semester?.name}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {(s.schedule ?? []).map(formatMeeting).join(" · ")}
                    </TableCell>
                    <TableCell>{countMap.get(String(s._id)) ?? 0}</TableCell>
                    <TableCell>
                      {open ? (
                        <Badge variant="warning">Registration open</Badge>
                      ) : (
                        <Badge variant="success">Grading open</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/professor/sections/${String(s._id)}/grades`}>Grades</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {sections.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground text-center py-8">
                    You have no assigned sections.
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
