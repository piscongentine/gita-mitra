// How closely a recitation matches the verse, ignoring spaces, punctuation and verse numbers.
export const clean = (text) => text.replace(/[^ऀ-ॣ]/g, "").replace(/ऽ/g, "");

export function similarity(a, b) {
  const x = [...clean(a)];
  const y = [...clean(b)];
  if (!x.length || !y.length) return 0;
  let row = y.map((_, j) => j + 1);
  x.forEach((char, i) => {
    let diagonal = i;
    let left = i + 1;
    row = row.map((up, j) => {
      left = Math.min(left + 1, up + 1, diagonal + (char === y[j] ? 0 : 1));
      diagonal = up;
      return left;
    });
  });
  return Math.max(0, 1 - row[row.length - 1] / Math.max(x.length, y.length));
}
