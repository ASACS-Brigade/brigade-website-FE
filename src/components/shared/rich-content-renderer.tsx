import Markdown, { type Components, type UrlTransform } from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

const website = "https://allsaintssurulerebrigade.com";
const imageHosts = new Set(["allsaintssurulerebrigade.com", "ik.imagekit.io"]);
const linkProtocols = new Set(["https:", "http:", "mailto:", "tel:"]);

// Tiptap serializes underline as inline HTML rather than a Markdown mark.
const contentSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "u"],
  protocols: { ...defaultSchema.protocols, href: ["https", "http", "mailto", "tel"], src: ["https"] },
};

const safeUrl: UrlTransform = (value, key) => {
  try {
    const url = new URL(value, website);
    if (key === "src") {
      return url.protocol === "https:" && imageHosts.has(url.hostname) ? url.href : undefined;
    }
    return linkProtocols.has(url.protocol) && !url.username && !url.password ? value : undefined;
  } catch {
    return undefined;
  }
};

// The event hero already provides the page's H1.
const components: Components = {
  h1: ({ children }) => <h2>{children}</h2>,
  h2: ({ children }) => <h3>{children}</h3>,
  h3: ({ children }) => <h4>{children}</h4>,
  h4: ({ children }) => <h5>{children}</h5>,
  h5: ({ children }) => <h6>{children}</h6>,
  img: ({ src, alt }) => typeof src === "string" && src
    ? <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" />
    : alt ? <span>{alt}</span> : null,
};

export default function RichContentRenderer({ content }: { content: string }) {
  return (
    <div className="event-prose">
      <Markdown
        urlTransform={safeUrl}
        components={components}
        remarkPlugins={[remarkGfm, remarkBreaks]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, contentSchema]]}
      >
        {content}
      </Markdown>
    </div>
  );
}
