/** Parse Workers AI bge-m3 batch embeddings — one vector per input row (`data[i]`). */
export function vectorsFromEmbeddingResponse(
  result: { data?: number[] | number[][] } | number[][] | number[],
  rowCount: number,
  dimensions?: number,
): number[][] {
  if (Array.isArray(result) && Array.isArray(result[0])) {
    return result as number[][];
  }
  if (Array.isArray(result) && typeof result[0] === "number") {
    const flat = result as number[];
    const dim = dimensions ?? flat.length / rowCount;
    return splitFlat(flat, rowCount, dim);
  }
  const data = (result as { data?: number[] | number[][] }).data;
  if (!data) throw new Error("Missing embedding data");
  if (Array.isArray(data) && Array.isArray(data[0])) {
    return data as number[][];
  }
  const flat = data as number[];
  const dim = dimensions ?? flat.length / rowCount;
  return splitFlat(flat, rowCount, dim);
}

function splitFlat(flat: number[], rowCount: number, dim: number): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < rowCount; i++) {
    out.push(flat.slice(i * dim, (i + 1) * dim));
  }
  return out;
}
