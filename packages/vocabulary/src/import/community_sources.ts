import type { CommunityImportFormat, VocabularyColumnMapping } from "./community_csv.js";

export interface CommunityVocabularySourcePreset {
  readonly id: string;
  readonly name: string;
  readonly repo: string;
  readonly url: string;
  readonly format: CommunityImportFormat;
  readonly language: "en" | "zh-CN";
  readonly description: string;
  readonly column_mapping?: VocabularyColumnMapping;
}

/** Curated community Danbooru tag datasets offered as user-selectable defaults. */
export const COMMUNITY_VOCABULARY_SOURCES: readonly CommunityVocabularySourcePreset[] =
  Object.freeze([
    {
      id: "deepghs-site-tags",
      name: "deepghs/site_tags (Danbooru)",
      repo: "deepghs/site_tags",
      url: "https://huggingface.co/datasets/deepghs/site_tags/resolve/main/danbooru.donmai.us/tags.csv",
      format: "deepghs_site_tags_csv",
      language: "en",
      description:
        "Full Danbooru tag table with categories and post counts from deepghs/site_tags.",
      column_mapping: {
        tag_col: "name",
        category_col: "category",
        count_col: "post_count",
        has_header: true,
      },
    },
    {
      id: "amenorira-danbooru-zh",
      name: "amenorira/danbooru-tags-data-zh",
      repo: "amenorira/danbooru-tags-data-zh",
      url: "https://huggingface.co/datasets/amenorira/danbooru-tags-data-zh/resolve/main/danbooru_tags_zh.csv",
      format: "amenorira_zh_csv",
      language: "zh-CN",
      description: "Bilingual Danbooru tags with Chinese translations, aliases, counts, and notes.",
      column_mapping: {
        tag_col: "tag",
        category_col: "category",
        aliases_col: "aliases",
        zh_col: "zh",
        count_col: "count",
        notes_col: "notes",
        has_header: true,
      },
    },
    {
      id: "wangjue520-danbooru-zh-dict",
      name: "wangjue520/danbooru-zh-dict",
      repo: "wangjue520/danbooru-zh-dict",
      url: "https://github.com/wangjue520/danbooru-zh-dict/raw/main/danbooru.csv",
      format: "tagcomplete_csv",
      language: "zh-CN",
      description: "Community bilingual Danbooru dictionary in tagcomplete CSV format.",
    },
    {
      id: "newtextdoc1111-danbooru-tag-csv",
      name: "newtextdoc1111/danbooru-tag-csv",
      repo: "newtextdoc1111/danbooru-tag-csv",
      url: "https://huggingface.co/datasets/newtextdoc1111/danbooru-tag-csv/resolve/main/danbooru.csv",
      format: "tagcomplete_csv",
      language: "en",
      description: "Standard Danbooru tagcomplete CSV with categories, post counts, and aliases.",
    },
  ]);

export function find_community_vocabulary_source(
  id: string,
): CommunityVocabularySourcePreset | undefined {
  return COMMUNITY_VOCABULARY_SOURCES.find((source) => source.id === id);
}
