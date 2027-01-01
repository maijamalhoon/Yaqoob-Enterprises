import Link from "next/link";
import { ShieldCheck } from "lucide-react";

/** Shown where a customer decides to send a file or a copy of their ID. */
export function FileCare() {
  return (
    <p className="file-care">
      <ShieldCheck aria-hidden="true" />
      <Link href="/privacy#your-files">We delete your files after printing</Link>
    </p>
  );
}
