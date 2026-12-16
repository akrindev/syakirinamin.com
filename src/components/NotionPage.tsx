import { Fragment } from "react";
import type { NotionBlock, NotionRichText } from "@/lib/types";

function RichText({ items }: { items?: NotionRichText[] }) {
  if (!items || items.length === 0) return null;

  return (
    <>
      {items.map((item, idx) => {
        const { annotations, href, plain_text } = item;
        const classes = [
          annotations?.bold ? "font-semibold text-zinc-900 dark:text-zinc-100" : "",
          annotations?.italic ? "italic" : "",
          annotations?.strikethrough ? "line-through" : "",
          annotations?.underline ? "underline underline-offset-4" : "",
          annotations?.color === "red_background" ? "notion-red_background" : "",
          annotations?.color === "red" ? "text-primary" : "",
        ]
          .filter(Boolean)
          .join(" ");

        let content: React.ReactNode = plain_text;

        if (annotations?.code) {
          content = (
            <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-[0.9em] text-primary">
              {plain_text}
            </code>
          );
        } else if (classes) {
          content = <span className={classes}>{plain_text}</span>;
        }

        if (href) {
          return (
            <a
              key={idx}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="notion-link"
            >
              {content}
            </a>
          );
        }

        return <Fragment key={idx}>{content}</Fragment>;
      })}
    </>
  );
}

function getPlainText(items?: NotionRichText[]): string {
  return items?.map((item) => item.plain_text).join("") ?? "";
}

function renderChildren(block: NotionBlock, className = "pl-4 mt-2"): React.ReactNode {
  if (!block.children || block.children.length === 0) return null;
  return <div className={className}>{renderBlocks(block.children)}</div>;
}

function renderHeading(
  block: NotionBlock,
  Tag: "h1" | "h2" | "h3",
  className: string,
): React.ReactNode {
  const data = block[block.type] ?? {};
  const children = renderChildren(block);

  if (data.is_toggleable) {
    return (
      <details key={block.id} className="my-4">
        <summary className="cursor-pointer list-item">
          <Tag className={`${className} inline`}>
            <RichText items={data.rich_text} />
          </Tag>
        </summary>
        {children}
      </details>
    );
  }

  const heading = (
    <Tag key={children ? undefined : block.id} className={className}>
      <RichText items={data.rich_text} />
    </Tag>
  );

  if (!children) return heading;

  return (
    <Fragment key={block.id}>
      {heading}
      {children}
    </Fragment>
  );
}

function renderBlock(block: NotionBlock): React.ReactNode {
  const data = block[block.type] ?? {};

  switch (block.type) {
    case "paragraph": {
      const children = renderChildren(block);
      const paragraph =
        !data.rich_text || data.rich_text.length === 0 ? (
          <div key={children ? undefined : block.id} className="h-3" />
        ) : (
          <p
            key={children ? undefined : block.id}
            className="notion-text text-zinc-700 dark:text-zinc-300 leading-relaxed mb-4"
          >
            <RichText items={data.rich_text} />
          </p>
        );

      if (!children) return paragraph;

      return (
        <Fragment key={block.id}>
          {paragraph}
          {children}
        </Fragment>
      );
    }

    case "heading_1":
      return renderHeading(block, "h1", "notion-h1 text-3xl");

    case "heading_2":
      return renderHeading(block, "h2", "notion-h2 text-2xl");

    case "heading_3":
      return renderHeading(block, "h3", "notion-h3 text-xl");

    case "quote":
      return (
        <blockquote key={block.id} className="notion-quote text-zinc-700 dark:text-zinc-300 my-6">
          <RichText items={data.rich_text} />
          {block.children && block.children.length > 0 ? (
            <div className="mt-2">{renderBlocks(block.children)}</div>
          ) : null}
        </blockquote>
      );

    case "image": {
      const url = data.type === "external" ? data.external?.url : data.file?.url;
      if (!url) return null;
      const caption = getPlainText(data.caption);
      return (
        <figure key={block.id} className="my-8">
          <img
            src={url}
            alt={caption || "Blog illustration"}
            loading="lazy"
            decoding="async"
            className="w-full rounded-2xl border border-zinc-200/60 dark:border-zinc-800/60"
          />
          {caption ? (
            <figcaption className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
              {caption}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    case "code":
      return (
        <pre key={block.id} className="notion-code my-6">
          <code className="text-zinc-800 dark:text-zinc-200">{getPlainText(data.rich_text)}</code>
        </pre>
      );

    case "callout": {
      const icon = data.icon?.type === "emoji" ? data.icon.emoji : null;
      return (
        <div
          key={block.id}
          className="rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 p-4 my-6 flex gap-3"
        >
          {icon ? <span className="text-lg shrink-0">{icon}</span> : null}
          <div className="min-w-0 flex-1 text-zinc-700 dark:text-zinc-300">
            <RichText items={data.rich_text} />
            {block.children && block.children.length > 0 ? (
              <div className="mt-2">{renderBlocks(block.children)}</div>
            ) : null}
          </div>
        </div>
      );
    }

    case "divider":
      return <hr key={block.id} className="my-8 border-zinc-200 dark:border-zinc-800" />;

    case "to_do":
      return (
        <div key={block.id} className="my-2">
          <div className="flex items-start gap-2.5 text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={Boolean(data.checked)}
              readOnly
              className="mt-1 accent-primary"
            />
            <span className={data.checked ? "line-through text-zinc-400" : ""}>
              <RichText items={data.rich_text} />
            </span>
          </div>
          {renderChildren(block, "pl-6 mt-1")}
        </div>
      );

    case "toggle":
      return (
        <details
          key={block.id}
          className="my-4 rounded-xl border border-zinc-200/70 dark:border-zinc-800/70 px-4 py-3"
        >
          <summary className="cursor-pointer font-medium text-zinc-900 dark:text-zinc-100">
            <RichText items={data.rich_text} />
          </summary>
          {block.children && block.children.length > 0 ? (
            <div className="mt-3">{renderBlocks(block.children)}</div>
          ) : null}
        </details>
      );

    case "bookmark": {
      const url = data.url;
      if (!url) return null;
      const caption = getPlainText(data.caption);
      return (
        <a
          key={block.id}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="block my-4 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 hover:border-primary/50 transition-colors"
        >
          <div className="text-sm font-medium text-primary truncate">{url}</div>
          {caption ? (
            <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{caption}</div>
          ) : null}
        </a>
      );
    }

    case "table": {
      const rows = block.children ?? [];
      return (
        <div key={block.id} className="my-6 overflow-x-auto">
          <table className="w-full border-collapse text-sm border border-zinc-200 dark:border-zinc-800">
            <tbody>
              {rows.map((row, rowIdx) => {
                const cells: NotionRichText[][] = row.table_row?.cells ?? [];
                const isHeader = Boolean(data.has_column_header && rowIdx === 0);
                return (
                  <tr
                    key={row.id}
                    className="border-b border-zinc-200 dark:border-zinc-800 last:border-b-0"
                  >
                    {cells.map((cell, cellIdx) => {
                      const CellTag = isHeader ? "th" : "td";
                      return (
                        <CellTag
                          key={cellIdx}
                          className={`px-3 py-2 text-left border-r border-zinc-200 dark:border-zinc-800 last:border-r-0 ${isHeader ? "font-semibold bg-zinc-50 dark:bg-zinc-900" : "text-zinc-700 dark:text-zinc-300"}`}
                        >
                          <RichText items={cell} />
                        </CellTag>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
    }

    case "column_list":
      return (
        <div
          key={block.id}
          className="my-6 grid grid-cols-1 md:grid-flow-col md:auto-cols-fr gap-6"
        >
          {block.children ? renderBlocks(block.children) : null}
        </div>
      );

    case "column":
      return (
        <div key={block.id} className="min-w-0">
          {block.children ? renderBlocks(block.children) : null}
        </div>
      );

    default:
      return null;
  }
}

function renderListItem(block: NotionBlock) {
  const data = block[block.type] ?? {};
  return (
    <li key={block.id} className="leading-relaxed">
      <RichText items={data.rich_text} />
      {block.children && block.children.length > 0 ? (
        <div className="mt-2">{renderBlocks(block.children)}</div>
      ) : null}
    </li>
  );
}

function renderBlocks(blocks: NotionBlock[]): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];

    if (block.type === "bulleted_list_item" || block.type === "numbered_list_item") {
      const listType = block.type;
      const items: NotionBlock[] = [];
      while (i < blocks.length && blocks[i].type === listType) {
        items.push(blocks[i]);
        i += 1;
      }

      if (listType === "bulleted_list_item") {
        nodes.push(
          <ul
            key={`ul-${items[0].id}`}
            className="list-disc pl-6 my-4 space-y-2 text-zinc-700 dark:text-zinc-300"
          >
            {items.map(renderListItem)}
          </ul>,
        );
      } else {
        nodes.push(
          <ol
            key={`ol-${items[0].id}`}
            className="list-decimal pl-6 my-4 space-y-2 text-zinc-700 dark:text-zinc-300"
          >
            {items.map(renderListItem)}
          </ol>,
        );
      }
      continue;
    }

    nodes.push(renderBlock(block));
    i += 1;
  }

  return nodes;
}

const NotionPage = ({ blocks }: { blocks: NotionBlock[] }) => {
  return <div className="notion notion-page">{renderBlocks(blocks)}</div>;
};

export default NotionPage;
