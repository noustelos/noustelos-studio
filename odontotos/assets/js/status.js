/* ΚΑΤΑΣΤΑΣΗ ΓΡΑΜΜΗΣ
   Όταν ανοίξει ο Οδοντωτός: άλλαξε το "closed" σε "open" και την ημερομηνία.
   Η αλλαγή ισχύει σε όλες τις σελίδες. */
window.LINE = {
  status: "closed",        // "closed" ή "open"
  updated: "2026-12-24"    // τελευταία επιβεβαίωση, ΕΕΕΕ-ΜΜ-ΗΗ
};
document.documentElement.classList.add("js");
if (window.LINE.status === "open") document.documentElement.classList.add("line-open");
/* Όποιος έχει ζητήσει λιγότερη κίνηση βλέπει την ακίνητη εκδοχή. */
if (matchMedia("(prefers-reduced-motion:reduce)").matches) document.documentElement.classList.add("still");
