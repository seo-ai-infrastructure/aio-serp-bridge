/** Schema-agnostic protobuf wire decoder (mirrors userscript). */
export function decodeProtobufWire(
  base64Str: string | null | undefined,
): Record<string, unknown> | null {
  if (!base64Str || typeof base64Str !== "string") return null;
  let b64 = base64Str.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";

  let binaryString: string;
  try {
    binaryString = atob(b64);
  } catch {
    return null;
  }

  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const results: Record<string, unknown> = {};
  let offset = 0;

  function readVarint(): number {
    let result = 0n;
    let shift = 0n;
    while (offset < bytes.length) {
      const b = BigInt(bytes[offset]!);
      offset++;
      result |= (b & 0x7n) << shift;
      if (!(b & 0x80n)) break;
      shift += 7n;
    }
    return Number(result);
  }

  while (offset < bytes.length) {
    const key = readVarint();
    const fieldNumber = key >> 3;
    const wireType = key & 0x07;

    if (wireType === 0) {
      results[`field_${fieldNumber}`] = readVarint();
    } else if (wireType === 2) {
      const length = readVarint();
      const chunk = bytes.slice(offset, offset + length);
      offset += length;

      const str = new TextDecoder().decode(chunk);
      if (/^[\x20-\x7E]+$/.test(str)) {
        results[`field_${fieldNumber}`] = str;
      } else {
        try {
          const nested = decodeProtobufWire(
            btoa(String.fromCharCode(...chunk)),
          );
          results[`field_${fieldNumber}_nested`] =
            nested ??
            Array.from(chunk)
              .map((b) => b.toString(16).padStart(2, "0"))
              .join("");
        } catch {
          results[`field_${fieldNumber}_hex`] = Array.from(chunk)
            .map((b) => b.toString(16).padStart(2, "0"))
            .join("");
        }
      }
    } else if (wireType === 1) {
      offset += 8;
    } else if (wireType === 5) {
      offset += 4;
    } else {
      break;
    }
  }
  return results;
}
