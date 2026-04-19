"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2, Plus } from "lucide-react";
import { DAY_NAMES } from "@/lib/schedule";

type Opt = { _id: string; label: string };
type Meeting = { day: number; start: string; end: string; room: string };

export function SectionForm({
  action,
  courses,
  semesters,
  professors,
  initial,
  submitLabel = "Save",
}: {
  action: (fd: FormData) => void | Promise<void>;
  courses: Opt[];
  semesters: Opt[];
  professors: Opt[];
  initial?: {
    course?: string;
    semester?: string;
    professor?: string;
    capacity?: number;
    schedule?: Meeting[];
  };
  submitLabel?: string;
}) {
  const [meetings, setMeetings] = useState<Meeting[]>(
    initial?.schedule?.length
      ? initial.schedule
      : [{ day: 1, start: "09:00", end: "10:00", room: "" }]
  );

  function update(i: number, patch: Partial<Meeting>) {
    setMeetings((xs) => xs.map((m, idx) => (idx === i ? { ...m, ...patch } : m)));
  }
  function remove(i: number) {
    setMeetings((xs) => xs.filter((_, idx) => idx !== i));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Section details</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField name="course" label="Course" options={courses} defaultValue={initial?.course} />
            <SelectField name="semester" label="Semester" options={semesters} defaultValue={initial?.semester} />
            <SelectField name="professor" label="Professor" options={professors} defaultValue={initial?.professor} />
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                name="capacity"
                type="number"
                min={1}
                defaultValue={initial?.capacity ?? 30}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Schedule</Label>
            <div className="space-y-2">
              {meetings.map((m, i) => (
                <div key={i} className="grid grid-cols-[110px_110px_110px_1fr_auto] gap-2">
                  <select
                    name="schedule.day"
                    value={m.day}
                    onChange={(e) => update(i, { day: Number(e.target.value) })}
                    className="h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm"
                  >
                    {DAY_NAMES.map((d, idx) => (
                      <option key={idx} value={idx}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <Input
                    type="time"
                    name="schedule.start"
                    value={m.start}
                    onChange={(e) => update(i, { start: e.target.value })}
                    required
                  />
                  <Input
                    type="time"
                    name="schedule.end"
                    value={m.end}
                    onChange={(e) => update(i, { end: e.target.value })}
                    required
                  />
                  <Input
                    name="schedule.room"
                    placeholder="Room"
                    value={m.room}
                    onChange={(e) => update(i, { room: e.target.value })}
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => remove(i)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMeetings((xs) => [...xs, { day: 1, start: "09:00", end: "10:00", room: "" }])}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add meeting
            </Button>
          </div>

          <Button type="submit">{submitLabel}</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function SelectField({
  name,
  label,
  options,
  defaultValue,
}: {
  name: string;
  label: string;
  options: Opt[];
  defaultValue?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <select
        id={name}
        name={name}
        required
        defaultValue={defaultValue ?? ""}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
      >
        <option value="" disabled>
          Select {label.toLowerCase()}
        </option>
        {options.map((o) => (
          <option key={o._id} value={o._id}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
