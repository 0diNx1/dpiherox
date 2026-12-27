import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import rehypeHighlight from "rehype-highlight";
import { CodeBlock } from "./code-block";
import "highlight.js/styles/github-dark.css";
import "./markdown.css";

const storage = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/post-images/`;

export function Markdown({ text }: { text: string }) {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize, rehypeHighlight]}
        components={{
          // A ```spoiler fence stays hidden until clicked; other fences get a copy button.
          pre: ({ children, node }) => {
            const code = node?.children[0] as { properties?: { className?: string[] } } | undefined;
            return code?.properties?.className?.includes("language-spoiler") ? (
              <details className="rounded border border-neon p-3">
                <summary className="cursor-pointer font-semibold text-neon">Spoiler: click to reveal</summary>
                <CodeBlock>{children}</CodeBlock>
              </details>
            ) : (
              <CodeBlock>{children}</CodeBlock>
            );
          },
          // Only our own uploads render, so remote tracking images cannot load.
          img: ({ src, alt }) =>
            typeof src === "string" && src.startsWith(storage)
              ? <img src={src} alt={alt ?? ""} loading="lazy" />
              : <span>[external image blocked]</span>,
          a: ({ href, children }) => <a href={href} rel="nofollow ugc noopener noreferrer" target="_blank">{children}</a>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
