"use client";

import { useRequireSignedIn } from "@/components/auth-provider";
import { ChronicleView } from "@/components/chronicle-view";
import { LoadingScreen } from "@/components/loading-screen";

// La Cronaca del mese (SPEC §8.9): one at a time, so no id in the address.
export default function ChroniclePage() {
  const { session } = useRequireSignedIn();
  if (!session) return <LoadingScreen label="Caricamento della Cronaca…" />;
  return <ChronicleView />;
}
