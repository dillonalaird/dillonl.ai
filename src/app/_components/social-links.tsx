const socials = [
  { label: "LinkedIn", href: "https://linkedin.com/in/dillon-laird-5530305b" },
  { label: "GitHub", href: "https://github.com/dillonalaird" },
  { label: "Threads", href: "https://www.threads.net/@dillonlaird" },
  { label: "X", href: "https://twitter.com/DillonLaird" },
];

export default function SocialLinks() {
  return (
    <ul className="links">
      {socials.map(({ label, href }) => (
        <li key={label}>
          <a href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
