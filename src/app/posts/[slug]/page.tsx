import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import SocialLinks from "@/app/_components/social-links";
import { getAllPosts } from "@/lib/api";
import { longDate } from "@/lib/dates";
import markdownToHtml from "@/lib/markdownToHtml";

/** Posts take turns opening under these paintings. */
const strips = [
  {
    src: "/assets/art/monet-poplars-autumn.jpg",
    at: "50% 38%",
    accent: "#8a5714",
  },
  { src: "/assets/art/monet-graystacks.jpg", at: "50% 55%", accent: "#8a3f2b" },
  {
    src: "/assets/art/monet-sunset-lavacourt.jpg",
    at: "50% 52%",
    accent: "#97452a",
  },
];

async function render(markdown: string) {
  let html = await markdownToHtml(markdown);
  html = html
    .replace(/<img /g, '<img loading="lazy" ')
    .replace(/<table>/g, '<div class="tbl"><table>')
    .replace(/<\/table>/g, "</table></div>")
    .replace(
      /<a href="http/g,
      '<a target="_blank" rel="noopener noreferrer" href="http',
    );
  // posts whose sections start at ### still get properly nested headings
  return html.includes("<h2>") ? html : html.replace(/<(\/?)h3>/g, "<$1h2>");
}

export default async function PostPage(props: Params) {
  const { slug } = await props.params;
  const posts = getAllPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  if (i < 0) return notFound();

  const post = posts[i];
  const next = posts[(i + 1) % posts.length];
  // counted from the oldest, so a post keeps its painting when new ones are added
  const strip = strips[(posts.length - 1 - i) % strips.length];
  const minutes = Math.max(
    1,
    Math.round(post.content.split(/\s+/).length / 230),
  );

  return (
    <div className="post" style={{ "--a": strip.accent } as CSSProperties}>
      <main>
        <div
          className="strip"
          style={{
            backgroundImage: `url(${strip.src})`,
            backgroundPosition: strip.at,
          }}
        />
        <div className="sheet">
          <article>
            <div className="head">
              <h1>{post.title}</h1>
              <p>
                <time dateTime={post.date}>{longDate(post.date)}</time>,{" "}
                {minutes} minute read
              </p>
            </div>
            <div
              className="read"
              dangerouslySetInnerHTML={{ __html: await render(post.content) }}
            />
          </article>
          {next.slug !== slug && (
            <div className="next">
              <p>Read next</p>
              <Link href={`/posts/${next.slug}`}>{next.title}</Link>
            </div>
          )}
          <footer>
            <SocialLinks />
          </footer>
        </div>
      </main>
    </div>
  );
}

type Params = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata(props: Params): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getAllPosts().find((p) => p.slug === slug);
  if (!post) return notFound();

  const title = `${post.title} | Dillon Laird`;
  return {
    title,
    description: post.excerpt,
    openGraph: { title, images: [post.ogImage.url] },
  };
}

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}
