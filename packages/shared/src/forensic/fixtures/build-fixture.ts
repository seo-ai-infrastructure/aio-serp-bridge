/** Builds HTML fixture string for tests. */
export function buildMinimalAioFixture(): string {
  const inner: unknown[] = Array(23).fill(null);
  inner[13] = [1_700_000_000_000, 1, 2];
  inner[22] = btoa("Hello");
  const payload = [
    [0, inner],
    [
      "Acme Demo Law",
      "Trial attorneys in Riverside",
      "https://www.gstatic.com/faviconV2",
      "demo.example.com",
      "https://www.demo.example.com/page",
    ],
  ];
  const comment = `TgQPHd|||${JSON.stringify(payload)}`;
  return `<!DOCTYPE html><html><body>
<button data-icl-uuid="cluster-uuid-1" aria-label="Acme Demo Law">1</button>
<div><a class="PMDqCb" href="https://www.demo.example.com/page">Hoffman</a></div>
<li><div class="n6owBd">Riverside car accident attorneys work on contingency.</div></li>
<div data-suuid="pfx|cluster-uuid-1-0" jsuid="js1"><!--${comment}--></div>
</body></html>`;
}
