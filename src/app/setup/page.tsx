import type { Metadata } from "next";
import { SetupForm } from "./setup-form";

export const metadata: Metadata = {
  title: "Set up your owner account",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function SetupPage() {
  return <SetupForm />;
}
