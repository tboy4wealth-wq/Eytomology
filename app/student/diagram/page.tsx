import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { InteractiveChordateDiagram } from "@/components/biology/InteractiveChordateDiagram";
import { PageSkeleton } from "@/components/ui/DataState";

async function DiagramGate() {
  await requireRole(["student"]);
  return <InteractiveChordateDiagram showTermLinks />;
}

export default function StudentDiagramPage() {
  return (
    <div className="space-y-6">
      <Link
        href="/student/multimedia"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Multimedia
      </Link>

      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-accent font-semibold">
          Anatomical Field Plate
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Generalised Chordate Anatomy
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Select each numbered structure on the plate to inspect its biological role and classical etymology.
        </p>
      </div>

      <Suspense fallback={<PageSkeleton label="Loading diagram…" />}>
        <DiagramGate />
      </Suspense>
    </div>
  );
}
