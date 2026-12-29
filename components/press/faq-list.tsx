type Questions = { q: string; a: string }[];

export function FaqItems({ items }: { items: Questions }) {
  return items.map(({ q, a }) => (
    <details key={q}>
      <summary>{q}</summary>
      <p>{a}</p>
    </details>
  ));
}

export function FaqList({ title, items }: { title: string; items: Questions }) {
  return (
    <section className="band faq">
      <div className="wrap faq__grid">
        <h2>{title}</h2>
        <div>
          <FaqItems items={items} />
        </div>
      </div>
    </section>
  );
}
