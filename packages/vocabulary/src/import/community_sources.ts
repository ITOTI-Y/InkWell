import type { CommunityImportFormat, VocabularyColumnMapping } from "./community_csv.js";

export interface CommunityVocabularySourcePreset {
  readonly id: string;
  readonly name: string;
  readonly repo: string;
  readonly url: string;
  readonly additional_urls?: readonly string[];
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
      name: "ame-la/danbooru-tags-data-zh",
      repo: "ame-la/danbooru-tags-data-zh",
      url: "https://huggingface.co/datasets/ame-la/danbooru-tags-data-zh/resolve/main/tags/general.csv",
      additional_urls: ["character", "artist", "copyright", "meta"].map(
        (kind) =>
          `https://huggingface.co/datasets/ame-la/danbooru-tags-data-zh/resolve/main/tags/${kind}.csv`,
      ),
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
      id: "storyaura-character-tags",
      name: "StoryAura/Danbooru-Dataset-csv",
      repo: "StoryAura/Danbooru-Dataset-csv",
      url: "https://huggingface.co/datasets/StoryAura/Danbooru-Dataset-csv/resolve/main/danbooru_character_tags.csv",
      format: "community_csv",
      language: "en",
      description: "Character tags with alternative names, copyrights and post counts.",
      column_mapping: {
        tag_col: "character_tag",
        aliases_col: "other_names",
        count_col: "post_count",
        notes_col: "copyright",
        has_header: true,
        default_category: "character",
      },
    },
    {
      id: "newtextdoc1111-danbooru-tag-csv",
      name: "newtextdoc1111/danbooru-tag-csv",
      repo: "newtextdoc1111/danbooru-tag-csv",
      url: "https://huggingface.co/datasets/newtextdoc1111/danbooru-tag-csv/resolve/main/danbooru_tags.csv",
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
