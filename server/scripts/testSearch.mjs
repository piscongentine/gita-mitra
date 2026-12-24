// Does meaning search find the well-known verse for each question?  node scripts/testSearch.mjs
const cases = [
  ["right to action but not to its fruits", ["2.47"]],
  ["the soul is never born and never dies", ["2.20", "2.19"]],
  ["changing bodies like changing old clothes", ["2.22"]],
  ["anger leads to delusion and loss of memory", ["2.63"]],
  ["whenever righteousness declines I appear", ["4.7", "4.8"]],
  ["better one's own duty than another's", ["3.35", "18.47"]],
  ["lift yourself by your own self; the mind is friend or enemy", ["6.5", "6.6"]],
  ["the restless mind is as hard to control as the wind", ["6.34", "6.35"]],
  ["offer me a leaf, a flower, fruit or water with devotion", ["9.26"]],
  ["I am Time, the destroyer of worlds", ["11.32"]],
  ["three gates of hell: lust, anger and greed", ["16.21"]],
  ["abandon all duties and take refuge in me, do not fear", ["18.66"]],
  ["क्रोध से कैसे बचें", ["2.63", "2.62", "16.21", "3.37", "5.23", "5.26", "16.4"]],
  ["मन को कैसे वश में करें", ["6.35", "6.34", "6.26", "6.36"]],
];
let first = 0, top5 = 0;
for (const [query, expected] of cases) {
  const data = await (await fetch(`http://localhost:5000/api/ai/search?q=${encodeURIComponent(query)}`)).json();
  const refs = (data.verses || []).slice(0, 5).map((v) => v.ref);
  const at = refs.findIndex((r) => expected.includes(r));
  if (at === 0) first++;
  if (at >= 0) top5++;
  console.log(at >= 0 ? `#${at + 1}` : "MISS", data.mode, query, "->", refs.join(" "));
}
console.log(`first place ${first}/${cases.length}, in top five ${top5}/${cases.length}`);
