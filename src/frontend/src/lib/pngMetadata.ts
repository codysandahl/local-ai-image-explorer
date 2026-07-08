const PNG_SIGNATURE_LENGTH = 8;
const CRC_TABLE = buildCrcTable();

function buildCrcTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type);
  const chunk = new Uint8Array(4 + 4 + data.length + 4);
  const view = new DataView(chunk.buffer);

  view.setUint32(0, data.length, false);
  chunk.set(typeBytes, 4);
  chunk.set(data, 8);

  const crcInput = new Uint8Array(typeBytes.length + data.length);
  crcInput.set(typeBytes, 0);
  crcInput.set(data, typeBytes.length);
  view.setUint32(8 + data.length, crc32(crcInput), false);

  return chunk;
}

function buildITXtChunk(keyword: string, text: string): Uint8Array {
  const encoder = new TextEncoder();
  const keywordBytes = encoder.encode(keyword);
  const textBytes = encoder.encode(text);

  const data = new Uint8Array(keywordBytes.length + 1 + 1 + 1 + 1 + 1 + textBytes.length);
  let offset = 0;
  data.set(keywordBytes, offset);
  offset += keywordBytes.length;
  data[offset++] = 0; // null terminator after keyword
  data[offset++] = 0; // compression flag: uncompressed
  data[offset++] = 0; // compression method
  data[offset++] = 0; // empty language tag + terminator
  data[offset++] = 0; // empty translated keyword + terminator
  data.set(textBytes, offset);

  return buildChunk("iTXt", data);
}

async function insertMetadataChunk(pngBytes: ArrayBuffer, metadataJson: string): Promise<Blob> {
  const bytes = new Uint8Array(pngBytes);
  const view = new DataView(bytes.buffer);

  const ihdrLength = view.getUint32(PNG_SIGNATURE_LENGTH, false);
  const ihdrChunkEnd = PNG_SIGNATURE_LENGTH + 4 + 4 + ihdrLength + 4;

  const metadataChunk = buildITXtChunk("Metadata", metadataJson);

  const result = new Uint8Array(bytes.length + metadataChunk.length);
  result.set(bytes.subarray(0, ihdrChunkEnd), 0);
  result.set(metadataChunk, ihdrChunkEnd);
  result.set(bytes.subarray(ihdrChunkEnd), ihdrChunkEnd + metadataChunk.length);

  return new Blob([result], { type: "image/png" });
}

export interface DownloadMetadata {
  Prompt: string;
  Model: string;
  TextModel: string;
  Seed: string;
  CreativityLevel: string;
  Width: string;
  Height: string;
  GeneratedAt: string;
}

export async function embedPngMetadata(
  base64: string,
  sourceMimeType: string,
  metadata: DownloadMetadata
): Promise<Blob> {
  const image = new Image();
  const loaded = new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Failed to decode image for download"));
  });
  image.src = `data:${sourceMimeType};base64,${base64}`;
  await loaded;

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.drawImage(image, 0, 0);

  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to encode PNG"));
    }, "image/png");
  });

  const pngBytes = await pngBlob.arrayBuffer();
  return insertMetadataChunk(pngBytes, JSON.stringify(metadata));
}
