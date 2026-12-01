/** Smoothly centre an item inside its horizontally scrolling row, without scrolling the page or other ancestors. */
export function centerInRow(el: HTMLElement) {
  let row = el.parentElement;
  while (row && !/(auto|scroll)/.test(getComputedStyle(row).overflowX)) row = row.parentElement;
  if (!row || row.scrollWidth <= row.clientWidth) return;
  const r = el.getBoundingClientRect();
  const rr = row.getBoundingClientRect();
  row.scrollBy({ left: r.left + r.width / 2 - (rr.left + rr.width / 2), behavior: "smooth" });
}
