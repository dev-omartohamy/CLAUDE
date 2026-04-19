import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Semester } from "@/models/Semester";
import {
  createSemester,
  deleteSemester,
  setCurrentSemester,
  toggleRegistration,
} from "@/actions/semesters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteButton } from "@/components/delete-button";

function fmt(d: Date) {
  return new Date(d).toISOString().slice(0, 10);
}

export default async function AdminSemestersPage() {
  await requireRole("admin");
  await connectDB();
  const semesters = await Semester.find().sort({ startDate: -1 }).lean();

  async function del(id: string) {
    "use server";
    await deleteSemester(id);
  }
  async function setCurrent(id: string) {
    "use server";
    await setCurrentSemester(id);
  }
  async function toggleReg(id: string, open: boolean) {
    "use server";
    await toggleRegistration(id, open);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Semesters</h1>

      <Card>
        <CardHeader>
          <CardTitle>New semester</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createSemester} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required placeholder="Fall 2026" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="startDate">Start</Label>
              <Input id="startDate" name="startDate" type="date" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End</Label>
              <Input id="endDate" name="endDate" type="date" required />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="registrationOpen" /> Registration open
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isCurrent" /> Set as current
            </label>
            <Button type="submit">Create</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All semesters</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-80" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {semesters.map((s) => (
                <TableRow key={String(s._id)}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {fmt(s.startDate)} → {fmt(s.endDate)}
                  </TableCell>
                  <TableCell className="space-x-2">
                    {s.isCurrent && <Badge>Current</Badge>}
                    {s.registrationOpen ? (
                      <Badge variant="success">Registration open</Badge>
                    ) : (
                      <Badge variant="secondary">Registration closed</Badge>
                    )}
                  </TableCell>
                  <TableCell className="flex flex-wrap gap-2">
                    {!s.isCurrent && (
                      <form action={setCurrent.bind(null, String(s._id))}>
                        <Button size="sm" variant="outline" type="submit">
                          Set current
                        </Button>
                      </form>
                    )}
                    <form
                      action={toggleReg.bind(null, String(s._id), !s.registrationOpen)}
                    >
                      <Button size="sm" variant="outline" type="submit">
                        {s.registrationOpen ? "Close registration" : "Open registration"}
                      </Button>
                    </form>
                    <DeleteButton action={del.bind(null, String(s._id))} />
                  </TableCell>
                </TableRow>
              ))}
              {semesters.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground text-center py-8">
                    No semesters yet.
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
