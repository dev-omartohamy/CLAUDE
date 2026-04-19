import Link from "next/link";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Course } from "@/models/Course";
import { Department } from "@/models/Department";
import { deleteCourse } from "@/actions/courses";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteButton } from "@/components/delete-button";
import { Plus } from "lucide-react";

export default async function AdminCoursesPage() {
  await requireRole("admin");
  await connectDB();
  const courses = await Course.find()
    .populate("department", "code name")
    .populate("prerequisites", "code")
    .sort({ code: 1 })
    .lean();

  async function del(id: string) {
    "use server";
    await deleteCourse(id);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Courses</h1>
        <Button asChild>
          <Link href="/admin/courses/new">
            <Plus className="h-4 w-4 mr-2" />
            New course
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All courses</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Credit hours</TableHead>
                <TableHead>Dept</TableHead>
                <TableHead>Prereqs</TableHead>
                <TableHead className="w-40" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((c) => {
                const dept = c.department as unknown as { code?: string } | null;
                const prereqs = (c.prerequisites ?? []) as unknown as { code: string }[];
                return (
                  <TableRow key={String(c._id)}>
                    <TableCell className="font-mono">{c.code}</TableCell>
                    <TableCell>{c.title}</TableCell>
                    <TableCell>{c.creditHours}</TableCell>
                    <TableCell>{dept?.code ?? "—"}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {prereqs.map((p) => p.code).join(", ") || "—"}
                    </TableCell>
                    <TableCell className="flex gap-2">
                      <Button asChild size="sm" variant="ghost">
                        <Link href={`/admin/courses/${String(c._id)}`}>Edit</Link>
                      </Button>
                      <DeleteButton action={del.bind(null, String(c._id))} />
                    </TableCell>
                  </TableRow>
                );
              })}
              {courses.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground text-center py-8">
                    No courses yet.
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
