export type Post = {
  slug: string;
  title: string;
  /** Meta description, about 150 characters. */
  description: string;
  category: "YGIC" | "Students" | "Institutions" | "Investors" | "Founders" | "News";
  keywords: string[];
  /** Name of a real event photo in lib/media. */
  image: string;
  /** Plain text with "## heading", "- list item" and [label](url) links. Blank line between blocks. */
  body: string;
};
