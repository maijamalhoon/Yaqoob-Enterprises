type Questions = { q: string; a: string }[];

/** The answers are one or two sentences, so they are always shown. */
export function FaqItems({ items }: { items: Questions }) {
  return (
    <dl className="answers">
      {items.map(({ q, a }) => (
        <div key={q}>
          <dt>{q}</dt>
          <dd>{a}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FaqList({ title, items }: { title: string; items: Questions }) {
  return (
    <section className="band faq">
      <div className="wrap">
        <h2>{title}</h2>
        <FaqItems items={items} />
      </div>
    </section>
  );
}
