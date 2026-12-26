export type ReferenceImageMediaType = "image/png" | "image/jpeg" | "image/webp";

export interface DecodedDataUrlImage {
  readonly bytes: Uint8Array;
  readonly media_type: ReferenceImageMediaType;
}

const DATA_URL_PREFIX = /^data:(image\/(?:png|jpeg|webp));base64,/iu;

/** Decodes a Base64 data URL into raw image bytes. */
export function reference_image_bytes(data_url: string): Uint8Array {
  const comma = data_url.indexOf(",");
  const base64 = comma === -1 ? data_url : data_url.slice(comma + 1);
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
}

/** Parses an image Base64 data URL into bytes and MIME type, or `null` if it is not a data URL. */
export function parse_data_url_image(value: string): DecodedDataUrlImage | null {
  const match = DATA_URL_PREFIX.exec(value);
  if (match === null) {
    return null;
  }
  const media_type = match[1]?.toLowerCase() as ReferenceImageMediaType;
  return {
    bytes: reference_image_bytes(value),
    media_type,
  };
}

/** Encodes raw image bytes into a Base64 data URL. */
export function encode_data_url_bytes(
  bytes: Uint8Array,
  media_type: ReferenceImageMediaType,
): string {
  let binary = "";
  const chunk_size = 32_768;
  for (let offset = 0; offset < bytes.length; offset += chunk_size) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunk_size));
  }
  return `data:${media_type};base64,${btoa(binary)}`;
}
