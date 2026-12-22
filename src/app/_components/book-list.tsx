import { parseEntries } from "@/lib/books";
import markdownToHtml from "@/lib/markdownToHtml";

/** Markdown for a phrase or single paragraph, without the wrapping <p>. */
async function inline(markdown: string) {
  const html = await markdownToHtml(markdown);
  return { __html: html.trim().replace(/^<p>|<\/p>$/g, "") };
}

/** A run of book notes, one row per entry. */
export default async function BookList({ markdown }: { markdown: string }) {
  const rows = await Promise.all(
    parseEntries(markdown).map(async (e) =>
      typeof e === "string"
        ? { text: await markdownToHtml(e) }
        : {
            title: await inline(e.title),
            by: await inline(`${e.by} ${e.years}`),
            note: await inline(e.note),
          },
    ),
  );
  return rows.map((r, i) =>
    "text" in r ? (
      <div key={i} dangerouslySetInnerHTML={{ __html: r.text ?? "" }} />
    ) : (
      <article key={i} className="bk">
        <div>
          <h3 dangerouslySetInnerHTML={r.title} />
          <p className="by" dangerouslySetInnerHTML={r.by} />
        </div>
        <p dangerouslySetInnerHTML={r.note} />
      </article>
    ),
  );
}
