import type { Metadata } from "next";
import BookList from "@/app/_components/book-list";
import InnerPage from "@/app/_components/inner-page";
import { countEntries, getBookShelf } from "@/lib/books";

export const metadata: Metadata = {
  title: "Books | Dillon Laird",
  description: "Books Dillon Laird has read, with notes.",
};

const favorites = [
  {
    title: "A Brief History of Intelligence",
    author: "Max Bennett",
    year: "2023",
    note: "How evolution built our brains in five breakthroughs.",
  },
  {
    title: "Quantum",
    author: "Manjit Kumar",
    year: "2008",
    note: "Einstein, Bohr, and the great debate about reality.",
  },
  {
    title: "The Information",
    author: "James Gleick",
    year: "2011",
    note: "How information theory shaped the world.",
  },
  {
    title: "Behave",
    author: "Robert Sapolsky",
    year: "2017",
    note: "The biology of humans at our best and worst.",
  },
];

export default function Books() {
  const shelf = getBookShelf();

  return (
    <InnerPage
      title="Books"
      place={3}
      accent="#5e1c63"
      still="/assets/fly/san-giorgio-twilight.jpg"
    >
      <h2>Favorite picks</h2>
      <ul className="picks">
        {favorites.map((b) => (
          <li key={b.title}>
            <b>{b.title}</b>
            <i>
              {b.author}, {b.year}
            </i>
            {b.note}
          </li>
        ))}
      </ul>
      <div className="shelves">
        <nav className="jump" aria-label="Book lists">
          <ol>
            {shelf.map((s) => (
              <li key={s.slug}>
                <a href={`#${s.slug}`}>
                  {s.title}
                  <span>{countEntries(s)}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div>
          {shelf.map((s) => (
            <section key={s.slug} className="shelf" id={s.slug}>
              <h2>{s.title}</h2>
              <p>{s.excerpt}</p>
              {s.parts.map((part, i) => {
                if (part.kind === "text")
                  return <BookList key={i} markdown={part.markdown} />;
                const series = part.section;
                const n = series.content.match(/^\*\*/gm)?.length ?? 0;
                return (
                  <details key={i} className="series">
                    <summary>
                      <span>
                        {series.title}
                        <small>
                          Series, {n} {n === 1 ? "entry" : "entries"}.{" "}
                          {series.excerpt}
                        </small>
                      </span>
                    </summary>
                    <div>
                      <BookList markdown={series.content} />
                    </div>
                  </details>
                );
              })}
            </section>
          ))}
        </div>
      </div>
    </InnerPage>
  );
}
