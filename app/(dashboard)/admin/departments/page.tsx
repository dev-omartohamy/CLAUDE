import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Department } from "@/models/Department";
import { createDepartment, deleteDepartment } from "@/actions/departments";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteButton } from "@/components/delete-button";

export default async function AdminDepartmentsPage() {
  await requireRole("admin");
  await connectDB();
  const depts = await Department.find().sort({ code: 1 }).lean();

  async function del(id: string) {
    "use server";
    await deleteDepartment(id);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Departments</h1>

      <Card>
        <CardHeader>
          <CardTitle>New department</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createDepartment} className="grid gap-4 sm:grid-cols-[160px_1fr_auto]">
            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <Input id="code" name="code" required placeholder="CS" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required placeholder="Computer Science" />
            </div>
            <div className="flex items-end">
              <Button type="submit">Create</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All departments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {depts.map((d) => (
                <TableRow key={String(d._id)}>
                  <TableCell className="font-mono">{d.code}</TableCell>
                  <TableCell>{d.name}</TableCell>
                  <TableCell>
                    <DeleteButton action={del.bind(null, String(d._id))} />
                  </TableCell>
                </TableRow>
              ))}
              {depts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-muted-foreground text-center py-8">
                    No departments yet.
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
