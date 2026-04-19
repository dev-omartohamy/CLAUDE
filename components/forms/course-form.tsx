"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Dept = { _id: string; code: string; name: string };
type CourseOpt = { _id: string; code: string; title: string };

export function CourseForm({
  action,
  departments,
  courses,
  initial,
  submitLabel = "Save",
}: {
  action: (fd: FormData) => void | Promise<void>;
  departments: Dept[];
  courses: CourseOpt[];
  initial?: {
    code?: string;
    title?: string;
    creditHours?: number;
    department?: string;
    description?: string;
    prerequisites?: string[];
  };
  submitLabel?: string;
}) {
  const prereqSet = new Set(initial?.prerequisites ?? []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Course details</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <Input id="code" name="code" required defaultValue={initial?.code ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="creditHours">Credit hours</Label>
              <Input
                id="creditHours"
                name="creditHours"
                type="number"
                min={1}
                max={6}
                required
                defaultValue={initial?.creditHours ?? 3}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required defaultValue={initial?.title ?? ""} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <select
              id="department"
              name="department"
              required
              defaultValue={initial?.department ?? ""}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
            >
              <option value="" disabled>
                Select department
              </option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              rows={3}
              defaultValue={initial?.description ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label>Prerequisites</Label>
            <div className="grid gap-1 max-h-60 overflow-auto border rounded-md p-3">
              {courses.length === 0 && (
                <p className="text-sm text-muted-foreground">No other courses exist yet.</p>
              )}
              {courses.map((c) => (
                <label key={c._id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="prerequisites"
                    value={c._id}
                    defaultChecked={prereqSet.has(c._id)}
                  />
                  <span className="font-mono">{c.code}</span>
                  <span className="text-muted-foreground">{c.title}</span>
                </label>
              ))}
            </div>
          </div>
          <Button type="submit">{submitLabel}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
