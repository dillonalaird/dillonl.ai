import type { CSSProperties, ReactNode } from "react";
import Painting from "./painting";
import SocialLinks from "./social-links";

type Props = {
  title: string;
  /** which scene of the painting engine sits behind the title */
  place: number;
  /** pigment taken from that painting, used for accents and the footer */
  accent: string;
  /** still image shown where WebGL isn't available */
  still: string;
  children: ReactNode;
};

/** An inner page: the title painted into its Monet, with a white sheet sliding up over it. */
export default function InnerPage({
  title,
  place,
  accent,
  still,
  children,
}: Props) {
  const style = { "--a": accent, "--img": `url(${still})` } as CSSProperties;
  return (
    <div className="inner" style={style}>
      <Painting place={place} />
      <main>
        <div className="band">
          <h1 className="sr">{title}</h1>
        </div>
        <div className="sheet">
          <div className="wrap">{children}</div>
          <footer>
            <SocialLinks />
          </footer>
        </div>
      </main>
    </div>
  );
}
