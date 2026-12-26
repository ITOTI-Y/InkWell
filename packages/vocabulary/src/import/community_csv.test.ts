import "fake-indexeddb/auto";

import { deleteDB } from "idb";
import { afterEach, describe, expect, it } from "vitest";

import { DATABASE_NAME, dispose_database, open_database } from "@tavern-canvas/storage";

import { VocabularyPackageStore } from "../package_store.js";
import { decode_shard_bytes } from "../search/shard_codec.js";
import {
  extract_csv_header,
  normalize_danbooru_category,
  parse_community_csv,
  parse_community_jsonl,
  preview_community_csv,
} from "./community_csv.js";
import {
  COMMUNITY_VOCABULARY_SOURCES,
  find_community_vocabulary_source,
} from "./community_sources.js";
import {
  DEFAULT_MAX_BATCH_PAYLOAD_LENGTH,
  DEFAULT_MAX_TOTAL_RECORDS,
  ImportBuilder,
} from "./import_builder.js";

afterEach(async () => {
  await dispose_database();
  await deleteDB(DATABASE_NAME);
});

describe("community Danbooru CSV & JSONL parsers", () => {
  it("parses deepghs/site_tags CSV with name,category,post_count headers", () => {
    const csv = [
      "id,name,category,post_count,is_deprecated",
      "1,1girl,0,5000000,false",
      "2,hatsune_miku,4,150000,false",
      "3,vocaloid,3,300000,false",
    ].join("\n");

    const result = parse_community_csv(csv, { preset_hint: "deepghs_site_tags_csv" });
    expect(result.malformed).toEqual([]);
    expect(result.records).toEqual([
      { tag: "1girl", category: "general", popularity: 5_000_000, aliases: [] },
      { tag: "hatsune_miku", category: "character", popularity: 150_000, aliases: [] },
      { tag: "vocaloid", category: "copyright", popularity: 300_000, aliases: [] },
    ]);
  });

  it("parses amenorira/danbooru-tags-data-zh CSV with aliases, zh, count, and notes", () => {
    const csv = [
      "tag,category,aliases,zh,count,notes",
      'blue_eyes,0,"aqua_eyes,cyan_eyes",蓝眼睛,980000,"common eye color"',
      "rem_(re:zero),4,rem,雷姆,120000,",
    ].join("\n");

    const result = parse_community_csv(csv, { preset_hint: "amenorira_zh_csv" });
    expect(result.malformed).toEqual([]);
    expect(result.records).toEqual([
      {
        tag: "blue_eyes",
        category: "general",
        aliases: ["aqua_eyes", "cyan_eyes"],
        translation: "蓝眼睛",
        popularity: 980_000,
        description: "common eye color",
      },
      {
        tag: "rem_(re:zero)",
        category: "character",
        aliases: ["rem"],
        translation: "雷姆",
        popularity: 120_000,
      },
    ]);
  });

  it("parses headerless tagcomplete CSV (wangjue520 & newtextdoc1111 formats)", () => {
    const csv = [
      '1girl,0,5123456,"one_girl,single_girl"',
      "long_hair,0,4100000,longhair",
      "artist_name,1,1200,",
    ].join("\n");

    const result = parse_community_csv(csv, { preset_hint: "tagcomplete_csv" });
    expect(result.malformed).toEqual([]);
    expect(result.records).toEqual([
      {
        tag: "1girl",
        category: "general",
        popularity: 5_123_456,
        aliases: ["one_girl", "single_girl"],
      },
      {
        tag: "long_hair",
        category: "general",
        popularity: 4_100_000,
        aliases: ["longhair"],
      },
      {
        tag: "artist_name",
        category: "artist",
        popularity: 1_200,
        aliases: [],
      },
    ]);
  });

  it("parses bilingual two-column headerless CSV (tag,zh)", () => {
    const csv = ["solo,单人", "school_uniform,校服"].join("\n");
    const result = parse_community_csv(csv);
    expect(result.records).toEqual([
      { tag: "solo", translation: "单人", aliases: [], popularity: 0 },
      { tag: "school_uniform", translation: "校服", aliases: [], popularity: 0 },
    ]);
  });

  it("supports custom column-mapping options by header name or column index", () => {
    const csv = [
      "prompt_key,cn_label,grp,freq,alt_names",
      'red_ribbon,红丝带,5,4500,"ribbon_red|crimson_ribbon"',
    ].join("\n");

    const result = parse_community_csv(csv, {
      column_mapping: {
        tag_col: "prompt_key",
        zh_col: "cn_label",
        category_col: "grp",
        count_col: "freq",
        aliases_col: "alt_names",
      },
    });
    expect(result.records).toEqual([
      {
        tag: "red_ribbon",
        translation: "红丝带",
        category: "meta",
        popularity: 4_500,
        aliases: ["ribbon_red", "crimson_ribbon"],
      },
    ]);
  });

  it("parses community JSONL with auto-detected and custom column names", () => {
    const jsonl = [
      JSON.stringify({
        name: "smile",
        zh: "微笑",
        category: 0,
        post_count: 1000,
        aliases: ["smiling"],
      }),
      JSON.stringify({
        tag: "cat_ears",
        cn: "猫耳",
        cat: 0,
        count: "2000",
        alt: "nekomimi,cat_ear",
      }),
    ].join("\n");

    const result = parse_community_jsonl(jsonl);
    expect(result.malformed).toEqual([]);
    expect(result.records).toEqual([
      {
        tag: "smile",
        translation: "微笑",
        category: "general",
        popularity: 1000,
        aliases: ["smiling"],
      },
      {
        tag: "cat_ears",
        translation: "猫耳",
        category: "general",
        popularity: 2000,
        aliases: ["nekomimi", "cat_ear"],
      },
    ]);
  });

  it("previews CSV columns and extracts headers for multi-batch streaming", () => {
    const csv = "\uFEFFtag,category,aliases,zh,count\n1girl,0,solo_girl,一个女孩,500\n";
    const preview = preview_community_csv(csv);
    expect(preview.has_header).toBe(true);
    expect(preview.columns).toEqual(["tag", "category", "aliases", "zh", "count"]);
    expect(preview.resolved_mapping).toMatchObject({
      tag_col: "tag",
      category_col: "category",
      aliases_col: "aliases",
      zh_col: "zh",
      count_col: "count",
    });
    expect(preview.sample_records).toHaveLength(1);

    const extracted = extract_csv_header(csv);
    expect(extracted.has_header).toBe(true);
    expect(extracted.header_columns).toEqual(["tag", "category", "aliases", "zh", "count"]);
    expect(extracted.body.trim()).toBe("1girl,0,solo_girl,一个女孩,500");
  });

  it("normalizes Danbooru category codes and exposes curated community presets", () => {
    expect(normalize_danbooru_category(0)).toBe("general");
    expect(normalize_danbooru_category("4")).toBe("character");
    expect(normalize_danbooru_category("custom_cat")).toBe("custom_cat");
    expect(COMMUNITY_VOCABULARY_SOURCES.map((source) => source.repo)).toEqual([
      "deepghs/site_tags",
      "amenorira/danbooru-tags-data-zh",
      "wangjue520/danbooru-zh-dict",
      "newtextdoc1111/danbooru-tag-csv",
    ]);
    expect(find_community_vocabulary_source("deepghs-site-tags")?.url).toContain(
      "danbooru.donmai.us/tags.csv",
    );
    expect(DEFAULT_MAX_TOTAL_RECORDS).toBe(500_000);
    expect(DEFAULT_MAX_BATCH_PAYLOAD_LENGTH).toBe(33_554_432);
  });

  it("imports multi-batch community CSV through ImportBuilder into searchable shards", async () => {
    const database = await open_database();
    const store = new VocabularyPackageStore(database, "vocabulary");
    const builder = new ImportBuilder({
      store,
      package_id: "community-test",
      data_version: "1.0.0",
      minimum_extension_version: "3.0.0",
      changelog: "community csv import",
    });

    const header = ["tag", "category", "aliases", "zh", "count"];
    const first = await builder.import_batch({
      format: "amenorira_zh_csv",
      batch_index: 0,
      batch_count: 2,
      header_columns: header,
      payload: "1girl,0,one_girl,一个女孩,1000",
    });
    const second = await builder.import_batch({
      format: "amenorira_zh_csv",
      batch_index: 1,
      batch_count: 2,
      header_columns: header,
      payload: "blue_hair,0,azure_hair,蓝发,500",
    });

    expect(first.complete).toBe(false);
    expect(second.complete).toBe(true);

    const active = await store.find_active_or_confirmed();
    expect(active?.manifest.record_count).toBe(2);
    const detail = active?.manifest.shards.find((shard) => shard.kind === "detail");
    expect(detail).toBeDefined();
    if (detail !== undefined) {
      const payload = (await decode_shard_bytes(await store.shard_bytes(detail.path))).payload;
      expect(payload.kind).toBe("detail");
      if (payload.kind === "detail") {
        expect(payload.records.map((record) => record.translation)).toEqual(["一个女孩", "蓝发"]);
      }
    }
  });
});
