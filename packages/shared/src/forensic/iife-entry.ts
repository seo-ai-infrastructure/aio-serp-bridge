import { runForensicAudit } from "./audit.js";
import type { ForensicDossier } from "./types.js";

declare global {
  interface Window {
    runForensicAudit?: (targetDomain?: string | null) => ForensicDossier;
    __AIO_FORENSIC_DOSSIER__?: ForensicDossier;
  }
}

window.runForensicAudit = (targetDomain?: string | null) => {
  const dossier = runForensicAudit({
    document,
    pageUrl: location.href,
    targetDomain,
  });
  window.__AIO_FORENSIC_DOSSIER__ = dossier;
  return dossier;
};
