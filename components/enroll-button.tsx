"use client";

import { useTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { enrollInSection, dropEnrollment } from "@/actions/enrollments";

export function EnrollButton({ sectionId, disabled }: { sectionId: string; disabled?: boolean }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        disabled={pending || disabled}
        onClick={() => {
          setMsg(null);
          start(async () => {
            const res = await enrollInSection(sectionId);
            if (!res.ok) setMsg(res.error);
          });
        }}
      >
        {pending ? "Enrolling..." : "Enroll"}
      </Button>
      {msg && <span className="text-xs text-destructive">{msg}</span>}
    </div>
  );
}

export function DropButton({ enrollmentId }: { enrollmentId: string }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => {
          if (!confirm("Drop this course?")) return;
          setMsg(null);
          start(async () => {
            const res = await dropEnrollment(enrollmentId);
            if (!res.ok) setMsg(res.error);
          });
        }}
      >
        {pending ? "Dropping..." : "Drop"}
      </Button>
      {msg && <span className="text-xs text-destructive">{msg}</span>}
    </div>
  );
}
