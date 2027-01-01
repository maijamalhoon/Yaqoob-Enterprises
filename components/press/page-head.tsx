import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SheetFigure, type FigureId } from "./sheet-figures";

export type Ink = "cyan" | "magenta" | "yellow" | "key" | "desk";

export function BackLink({ href = "/", label = "Home" }: { href?: string; label?: string }) {
  return <Link className="page-back" href={href}><ArrowLeft size={14} aria-hidden="true" />{label}</Link>;
}

interface PageHeadProps {
  title: string;
  /** Shown small under the title, and read by search engines as part of it. */
  place?: string;
  ink: Ink;
  figure?: FigureId;
  aside?: ReactNode;
  trail?: ReactNode;
  back?: { href: string; label: string };
  children?: ReactNode;
}

export function PageHead({ title, place, ink, figure, aside, back, trail, children }: PageHeadProps) {
  return (
    <section className={`band band--${ink} page-head`} data-has-figure={figure || aside ? "" : undefined}>
      <div className="wrap">
        {trail}
        <div className="page-head__copy">
          {!trail && <BackLink {...back} />}
          <h1>{title.split("e-Sahulat").map((part, index) => <Fragment key={index}>{index > 0 && <span className="nowrap">e-Sahulat</span>}{part}</Fragment>)}{place && <small> in {place}</small>}</h1>
          {children}
        </div>
        {figure && (
          <div className="page-head__sheet" data-figure={figure}>
            <SheetFigure id={figure} sizes="(max-width: 799px) 90vw, (max-width: 1440px) 39vw, 500px" lead />
          </div>
        )}
        {aside}
      </div>
    </section>
  );
}
