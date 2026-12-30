export interface ChunkMarkdownOptions {
  /** Target tokens per chunk (approximated from words). */
  targetTokens?: number;
  /** Overlap ratio 0–0.5 */
  overlapRatio?: number;
}

export interface MarkdownChunk {
  index: number;
  text: string;
  estimatedTokens: number;
}

export function estimateChunkTokens(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words * 1.3));
}

/** Split on heading boundaries, then sentence boundaries. */
export function splitMarkdownSections(markdown: string): string[] {
  const parts = markdown.split(/\n(?=#{1,6}\s)/).map((p) => p.trim()).filter(Boolean);
  if (parts.length) return parts;
  return markdown.trim() ? [markdown.trim()] : [];
}

export function splitSentences(block: string): string[] {
  const sentences: string[] = [];
  const re = /[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(block))) {
    const s = m[0].trim();
    if (s) sentences.push(s);
  }
  return sentences.length ? sentences : block.trim() ? [block.trim()] : [];
}

export function chunkMarkdown(
  markdown: string,
  options: ChunkMarkdownOptions = {},
): MarkdownChunk[] {
  const targetTokens = options.targetTokens ?? 115;
  const overlapRatio = options.overlapRatio ?? 0.2;
  const overlapTokens = Math.floor(targetTokens * overlapRatio);

  const units: string[] = [];
  for (const section of splitMarkdownSections(markdown)) {
    const headingLine = section.match(/^#{1,6}\s.+$/m)?.[0];
    const body = headingLine
      ? section.slice(section.indexOf(headingLine) + headingLine.length).trim()
      : section;
    if (headingLine) units.push(headingLine);
    for (const s of splitSentences(body)) units.push(s);
  }

  if (!units.length) return [];

  const chunks: MarkdownChunk[] = [];
  let buf: string[] = [];
  let bufTokens = 0;
  let chunkIndex = 0;

  const flush = () => {
    if (!buf.length) return;
    const text = buf.join("\n\n").trim();
    if (text) {
      chunks.push({
        index: chunkIndex++,
        text,
        estimatedTokens: estimateChunkTokens(text),
      });
    }
  };

  for (const unit of units) {
    const t = estimateChunkTokens(unit);
    if (bufTokens + t > targetTokens && buf.length) {
      flush();
      if (overlapTokens > 0 && buf.length) {
        const overlap: string[] = [];
        let ot = 0;
        for (let i = buf.length - 1; i >= 0 && ot < overlapTokens; i--) {
          overlap.unshift(buf[i]!);
          ot += estimateChunkTokens(buf[i]!);
        }
        buf = overlap;
        bufTokens = ot;
      } else {
        buf = [];
        bufTokens = 0;
      }
    }
    buf.push(unit);
    bufTokens += t;
  }
  flush();
  return chunks;
}
