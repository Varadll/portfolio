import "server-only";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import type { Root, Element, ElementContent, RootContent } from "hast";
import { toVideoSource } from "./video";

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface RenderedMarkdown {
  html: string;
  toc: TocItem[];
  hasDiagrams: boolean;
}

type Parent = Root | Element;

function walk(node: Parent, fn: (el: Element, index: number, parent: Parent) => void) {
  node.children.forEach((child, i) => {
    if (child.type === "element") {
      fn(child, i, node);
      walk(child, fn);
    }
  });
}

function textOf(node: ElementContent | RootContent): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(textOf).join("");
  return "";
}

const el = (
  tagName: string,
  properties: Element["properties"],
  children: ElementContent[] = []
): Element => ({ type: "element", tagName, properties, children });

/**
 * Runs after sanitising, on trusted structure only:
 *  - ```mermaid blocks become a placeholder the client renders as a diagram
 *  - images pointing at .mp4/.webm become <video>
 *  - a paragraph holding only a YouTube/Loom link becomes an embedded player
 */
function rehypeEmbeds(state: { hasDiagrams: boolean }) {
  return () => (tree: Root) => {
    walk(tree, (node, index, parent) => {
      if (node.tagName === "pre") {
        const code = node.children[0];
        const cls = code?.type === "element" ? code.properties?.className : null;
        if (Array.isArray(cls) && cls.includes("language-mermaid")) {
          state.hasDiagrams = true;
          parent.children[index] = el("figure", { className: ["mermaid-diagram"] }, [
            el("pre", { className: ["mermaid-source"] }, [
              { type: "text", value: textOf(code) },
            ]),
          ]);
        }
        return;
      }

      if (node.tagName === "img") {
        const video = toVideoSource(String(node.properties?.src ?? ""));
        if (video?.type === "file") {
          parent.children[index] = el("video", {
            src: video.src,
            controls: true,
            playsInline: true,
            preload: "metadata",
            className: ["md-video"],
            ariaLabel: String(node.properties?.alt ?? "Video"),
          });
        }
        return;
      }

      if (node.tagName === "p") {
        const kids = node.children.filter(
          (c) => !(c.type === "text" && !c.value.trim())
        );
        const only = kids.length === 1 ? kids[0] : null;
        if (only?.type === "element" && only.tagName === "a") {
          const video = toVideoSource(String(only.properties?.href ?? ""));
          if (video?.type === "iframe") {
            parent.children[index] = el("div", { className: ["md-embed"] }, [
              el("iframe", {
                src: video.src,
                title: video.title,
                loading: "lazy",
                allow: "accelerometer; encrypted-media; picture-in-picture; fullscreen",
                allowFullScreen: true,
              }),
            ]);
          }
        }
      }
    });
  };
}

function rehypeToc(toc: TocItem[]) {
  return () => (tree: Root) => {
    walk(tree, (node) => {
      if ((node.tagName === "h2" || node.tagName === "h3") && node.properties?.id) {
        toc.push({
          id: String(node.properties.id),
          text: textOf(node),
          depth: node.tagName === "h2" ? 2 : 3,
        });
      }
    });
  };
}

const schema = {
  ...defaultSchema,
  // Keep heading ids readable (no "user-content-" prefix) so links work.
  clobberPrefix: "",
};

export async function renderMarkdown(markdown: string): Promise<RenderedMarkdown> {
  const toc: TocItem[] = [];
  const state = { hasDiagrams: false };

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize, schema)
    .use(rehypeEmbeds(state))
    .use(rehypeSlug)
    .use(rehypeToc(toc))
    .use(rehypePrettyCode, {
      theme: { light: "github-light", dark: "github-dark-dimmed" },
      keepBackground: false,
      defaultLang: { block: "plaintext" },
    })
    .use(rehypeStringify)
    .process(markdown);

  return { html: String(file), toc, hasDiagrams: state.hasDiagrams };
}
