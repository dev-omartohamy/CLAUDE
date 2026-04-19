import Link from "next/link";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Professor } from "@/models/Professor";
import { deleteProfessor } from "@/actions/professors";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteButton } from "@/components/delete-button";
import { Plus } from "lucide-react";

export default async function AdminProfessorsPage() {
  await requireRole("admin");
  await connectDB();
  const profs = await Professor.find()
    .populate<{ userId: { name: string; email: string } }>("userId", "name email")
    .populate<{ department: { code: string } }>("department", "code")
    .sort({ employeeId: 1 })
    .lean();

  async function del(id: string) {
    "use server";
    await deleteProfessor(id);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Professors</h1>
        <Button asChild>
          <Link href="/admin/professors/new">
            <Plus className="h-4 w-4 mr-2" />
            New professor
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All professors</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Dept</TableHead>
                <TableHead>Title</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {profs.map((p) => (
                <TableRow key={String(p._id)}>
                  <TableCell className="font-mono">{p.employeeId}</TableCell>
                  <TableCell>{p.userId?.name}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{p.userId?.email}</TableCell>
                  <TableCell>{p.department?.code ?? "—"}</TableCell>
                  <TableCell>{p.title}</TableCell>
                  <TableCell>
                    <DeleteButton action={del.bind(null, String(p._id))} />
                  </TableCell>
                </TableRow>
              ))}
              {profs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground text-center py-8">
                    No professors yet.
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
