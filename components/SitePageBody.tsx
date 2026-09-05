function paragraphs(text: string) {
  return text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
}

export default function SitePageBody({
  title,
  subtitle,
  body,
}: {
  title: string
  subtitle?: string
  body: string
}) {
  return (
    <article className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="font-display text-4xl text-stone-900 mb-4">{title}</h1>
      {subtitle ? <p className="text-lg text-stone-600 mb-8">{subtitle}</p> : null}
      <div className="space-y-4 text-stone-700 leading-relaxed">
        {paragraphs(body).map((part) => (
          <p key={part.slice(0, 40)}>{part}</p>
        ))}
      </div>
    </article>
  )
}
