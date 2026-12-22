import type { Metadata } from "next";
import Link from "next/link";
import InnerPage from "@/app/_components/inner-page";
import { getAllPosts } from "@/lib/api";
import { longDate } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Writing | Dillon Laird",
  description: "Writing on machine learning by Dillon Laird.",
};

export default function PostsIndex() {
  return (
    <InnerPage
      title="Writing"
      place={2}
      accent="#b4501f"
      still="/assets/fly/parliament-fog.jpg"
    >
      <ul className="posts">
        {getAllPosts().map((p) => (
          <li key={p.slug}>
            <Link href={`/posts/${p.slug}`}>
              <div>
                <h2>{p.title}</h2>
                <p>{p.excerpt}</p>
                <time dateTime={p.date}>{longDate(p.date)}</time>
              </div>
              <div
                className={p.coverImage.endsWith(".svg") ? "pic logo" : "pic"}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.coverImage} alt="" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </InnerPage>
  );
}
