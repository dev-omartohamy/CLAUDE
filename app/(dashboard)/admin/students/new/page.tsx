import { redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { connectDB } from "@/lib/mongodb";
import { Department } from "@/models/Department";
import { createStudent } from "@/actions/students";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default async function NewStudentPage() {
  await requireRole("admin");
  await connectDB();
  const depts = await Department.find().sort({ code: 1 }).lean();

  async function action(fd: FormData) {
    "use server";
    await createStudent(fd);
    redirect("/admin/students");
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">New student</h1>
      <Card>
        <CardHeader>
          <CardTitle>Student details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={action} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Initial password</Label>
              <Input id="password" name="password" type="password" minLength={6} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="studentId">Student ID</Label>
              <Input id="studentId" name="studentId" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admissionYear">Admission year</Label>
              <Input
                id="admissionYear"
                name="admissionYear"
                type="number"
                min={1950}
                max={2100}
                required
                defaultValue={new Date().getFullYear()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <select
                id="department"
                name="department"
                required
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
              >
                <option value="" disabled>
                  Select department
                </option>
                {depts.map((d) => (
                  <option key={String(d._id)} value={String(d._id)}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="level">Level</Label>
              <Input id="level" name="level" type="number" min={1} max={5} defaultValue={1} required />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">Create student</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
