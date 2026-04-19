import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut } from "lucide-react";

export function Topbar({
  name,
  role,
}: {
  name: string;
  role: "admin" | "professor" | "student";
}) {
  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-4 no-print">
      <div className="text-sm text-muted-foreground">
        Welcome, <span className="font-medium text-foreground">{name}</span>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="capitalize">
          {role}
        </Badge>
        <form action={logoutAction}>
          <Button variant="ghost" size="sm" type="submit">
            <LogOut className="h-4 w-4 mr-2" />
            Sign out
          </Button>
        </form>
      </div>
    </header>
  );
}
