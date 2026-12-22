import Link from "next/link";
import Painting from "@/app/_components/painting";
import SocialLinks from "@/app/_components/social-links";
import { getAllPosts } from "@/lib/api";
import { countEntries, getBookShelf } from "@/lib/books";
import { monthYear } from "@/lib/dates";

const work = [
  {
    name: "Anthropic",
    years: "2026 to now",
    note: "Vision and multimodal research.",
  },
  {
    name: "LandingAI",
    years: "2017 to 2026",
    note: "Built the ML team for LandingLens, co-created Data-Centric AI with Andrew Ng, led VisionAgent.",
  },
  {
    name: "Stanford",
    years: "2016 to 2019",
    note: "AI for medical imaging in Andrew Ng’s lab, including MURA.",
  },
  {
    name: "PitchBook",
    years: "2015 to 2016",
    note: "Company search and similarity from word and entity embeddings.",
  },
];

export default function Index() {
  const posts = getAllPosts().slice(0, 3);
  const shelf = getBookShelf()
    .map((s) => ({ ...s, entries: countEntries(s) }))
    .sort((a, b) => b.entries - a.entries);

  return (
    <div className="home">
      <Painting />
      <main>
        <section className="hero" id="top">
          <h1 className="sr">Dillon Laird</h1>
          <p>
            Researcher at Anthropic, working on vision and multimodal models.
          </p>
        </section>

        <section className="place" id="about">
          <h2 className="sr">About</h2>
          <div className="panel">
            <ul>
              {work.map((w) => (
                <li key={w.name}>
                  <b>{w.name}</b>
                  <i>{w.years}</i>
                  <span>{w.note}</span>
                </li>
              ))}
            </ul>
            <Link className="more" href="/about">
              Work, papers and projects
            </Link>
          </div>
        </section>

        <section className="place" id="writing">
          <h2 className="sr">Writing</h2>
          <div className="panel">
            <ul>
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/posts/${p.slug}`}>
                    <b>{p.title}</b>
                    <time dateTime={p.date}>{monthYear(p.date)}</time>
                    <span>{p.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className="more" href="/posts">
              All writing
            </Link>
          </div>
        </section>

        <section className="place" id="books">
          <h2 className="sr">Books</h2>
          <div className="panel">
            <ul>
              {shelf.map((s) => (
                <li key={s.slug}>
                  <Link href={`/books#${s.slug}`}>
                    <b>{s.title}</b>
                    <i>{s.entries} entries</i>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className="more" href="/books">
              All book lists
            </Link>
          </div>
        </section>

        <section className="end">
          <SocialLinks />
        </section>
      </main>
    </div>
  );
}
