export interface Img {
  name: string;
  url: string;
  rawUrl?: string;
}

export interface Posts {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  tags: string[];
  thumbnail: Img[];
  date?: string;
}

export interface Project {
  id: string;
  link: string;
  description: string;
  image: Img[];
  Name: string;
}

export interface NotionRichText {
  plain_text: string;
  href?: string | null;
  annotations: {
    bold: boolean;
    italic: boolean;
    strikethrough: boolean;
    underline: boolean;
    code: boolean;
    color: string;
  };
}

export interface NotionBlock {
  id: string;
  type: string;
  has_children?: boolean;
  children?: NotionBlock[];
  [key: string]: any;
}
