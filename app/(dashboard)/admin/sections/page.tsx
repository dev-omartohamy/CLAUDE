import Link from "next/link";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Section } from "@/models/Section";
import { Enrollment } from "@/models/Enrollment";
import { deleteSection } from "@/actions/sections";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteButton } from "@/components/delete-button";
import { Plus } from "lucide-react";
import { formatMeeting } from "@/lib/schedule";

export default async function AdminSectionsPage() {
  await requireRole("admin");
  await connectDB();
  const sections = await Section.find()
    .populate<{ course: { code: string; title: string; creditHours: number } }>("course", "code title creditHours")
    .populate<{ semester: { name: string } }>("semester", "name")
    .populate<{ professor: { userId: { name: string } } }>({
      path: "professor",
      populate: { path: "userId", select: "name" },
    })
    .lean();

  const counts = await Enrollment.aggregate<{ _id: unknown; n: number }>([
    { $match: { status: "enrolled" } },
    { $group: { _id: "$section", n: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.n]));

  async function del(id: string) {
    "use server";
    await deleteSection(id);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Sections</h1>
        <Button asChild>
          <Link href="/admin/sections/new">
            <Plus className="h-4 w-4 mr-2" />
            New section
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All sections</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Semester</TableHead>
                <TableHead>Professor</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Enrolled / Cap</TableHead>
                <TableHead className="w-40" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sections.map((s) => {
                const enrolled = countMap.get(String(s._id)) ?? 0;
                const prof = s.professor as unknown as { userId?: { name: string } } | null;
                return (
                  <TableRow key={String(s._id)}>
                    <TableCell className="font-mono">
                      {s.course?.code}{" "}
                      <span className="text-muted-foreground font-sans">{s.course?.title}</span>
                    </TableCell>
                    <TableCell>{s.semester?.name}</TableCell>
                    <TableCell>{prof?.userId?.name ?? "—"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {(s.schedule ?? []).map(formatMeeting).join(" · ")}
                    </TableCell>
                    <TableCell>
                      {enrolled} / {s.capacity}
                    </TableCell>
                    <TableCell className="flex gap-2">
                      <Button asChild size="sm" variant="ghost">
                        <Link href={`/admin/sections/${String(s._id)}`}>Edit</Link>
                      </Button>
                      <DeleteButton action={del.bind(null, String(s._id))} />
                    </TableCell>
                  </TableRow>
                );
              })}
              {sections.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground text-center py-8">
                    No sections yet.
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
