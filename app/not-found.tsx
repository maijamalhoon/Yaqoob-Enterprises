import Link from "next/link";

export default function NotFound() {
  return (
    <main className="press jam">
      <div className="wrap">
        <h1>We can’t find this page</h1>
        <p>The link may be old or have a typo.</p>
        <nav aria-label="Helpful pages">
          <Link className="btn btn--key btn--big" href="/">Home</Link>
          <Link className="btn btn--line btn--big" href="/services">Services</Link>
          <Link className="btn btn--line btn--big" href="/rates">Rate list</Link>
          <Link className="btn btn--line btn--big" href="/contact">Contact</Link>
        </nav>
      </div>
    </main>
  );
}
