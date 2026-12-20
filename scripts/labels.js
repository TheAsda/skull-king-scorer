export function count(n, one, few, many) {
  const last = Math.abs(n) % 10;
  const teens = Math.abs(n) % 100 >= 11 && Math.abs(n) % 100 <= 14;
  const word = teens ? many : last === 1 ? one : last >= 2 && last <= 4 ? few : many;
  return `${n} ${word}`;
}
export function signed(n) {
  return n > 0 ? "+" + n : String(n).replace("-", "\u2212");
}
