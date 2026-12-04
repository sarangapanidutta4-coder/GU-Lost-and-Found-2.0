export function StaticPage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-10 sm:py-14">
      <h1 className="font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">{title}</h1>
      {intro && <p className="mt-3 text-lg text-navy-600">{intro}</p>}
      <div className="prose-gu mt-8">{children}</div>
    </div>
  );
}
