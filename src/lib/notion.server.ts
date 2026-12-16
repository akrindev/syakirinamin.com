import { Client } from "@notionhq/client";
import type { NotionBlock, Posts, Project } from "@/lib/types";

function getNotionClient() {
  return new Client({
    auth: process.env.NOTION_TOKEN,
  });
}

export const getPosts = async (): Promise<Posts[]> => {
  const notion = getNotionClient();
  const databaseId = process.env.NOTION_POSTS_DATABASE_ID!;
  // @ts-ignore - latest client uses dataSources.query
  const response = await (notion as any).dataSources.query({
    data_source_id: databaseId,
    filter: {
      property: "published",
      checkbox: {
        equals: true,
      },
    },
    sorts: [
      {
        property: "date",
        direction: "descending",
      },
    ],
  });

  return response.results.map((page: any) => {
    const props = page.properties;
    return {
      id: page.id,
      title: props.title?.title?.map((t: any) => t.plain_text).join("") || "",
      slug: props.slug?.rich_text?.[0]?.plain_text || "",
      published: props.published?.checkbox || false,
      tags: props.tags?.multi_select?.map((tag: any) => tag.name) || [],
      thumbnail:
        props.thumbnail?.files?.map((file: any) => ({
          name: file.name,
          url: file.type === "external" ? file.external.url : file.file.url,
        })) || [],
      date: props.date?.date?.start || "",
    };
  });
};

export const getProjects = async (): Promise<Project[]> => {
  const notion = getNotionClient();
  const databaseId = process.env.NOTION_PROJECTS_DATABASE_ID!;
  // @ts-ignore - latest client uses dataSources.query
  const response = await (notion as any).dataSources.query({
    data_source_id: databaseId,
  });

  return response.results.map((page: any) => {
    const props = page.properties;
    return {
      id: page.id,
      Name: props.Name?.title?.[0]?.plain_text || "",
      description: props.description?.rich_text?.map((t: any) => t.plain_text).join("") || "",
      link:
        props.link?.url ||
        props.Link?.url ||
        props.link?.rich_text?.[0]?.plain_text ||
        props.Link?.rich_text?.[0]?.plain_text ||
        "",
      image:
        props.image?.files?.map((file: any) => ({
          name: file.name,
          url: file.type === "external" ? file.external.url : file.file.url,
        })) || [],
    };
  });
};

export const getPageBlocks = async (blockId: string): Promise<NotionBlock[]> => {
  const notion = getNotionClient();
  const blocks: NotionBlock[] = [];
  let cursor: string | undefined;

  do {
    const response = await notion.blocks.children.list({
      block_id: blockId,
      page_size: 100,
      start_cursor: cursor,
    });

    for (const rawBlock of response.results) {
      if (!("type" in rawBlock)) continue;
      const block = rawBlock as NotionBlock;
      if (block.has_children) {
        block.children = await getPageBlocks(block.id);
      }
      blocks.push(block);
    }

    cursor = response.has_more && response.next_cursor ? response.next_cursor : undefined;
  } while (cursor);

  return blocks;
};
