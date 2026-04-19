import Link from "next/link";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Student } from "@/models/Student";
import { deleteStudent } from "@/actions/students";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteButton } from "@/components/delete-button";
import { Plus } from "lucide-react";

export default async function AdminStudentsPage() {
  await requireRole("admin");
  await connectDB();
  const students = await Student.find()
    .populate<{ userId: { name: string; email: string } }>("userId", "name email")
    .populate<{ department: { code: string } }>("department", "code")
    .sort({ studentId: 1 })
    .lean();

  async function del(id: string) {
    "use server";
    await deleteStudent(id);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Students</h1>
        <Button asChild>
          <Link href="/admin/students/new">
            <Plus className="h-4 w-4 mr-2" />
            New student
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All students</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Dept</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>CGPA</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((s) => (
                <TableRow key={String(s._id)}>
                  <TableCell className="font-mono">{s.studentId}</TableCell>
                  <TableCell>{s.userId?.name}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{s.userId?.email}</TableCell>
                  <TableCell>{s.department?.code ?? "—"}</TableCell>
                  <TableCell>{s.level}</TableCell>
                  <TableCell>{s.cachedCGPA?.toFixed?.(2) ?? "0.00"}</TableCell>
                  <TableCell>{s.cachedEarnedCredits ?? 0}</TableCell>
                  <TableCell>
                    <DeleteButton action={del.bind(null, String(s._id))} />
                  </TableCell>
                </TableRow>
              ))}
              {students.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-muted-foreground text-center py-8">
                    No students yet.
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
