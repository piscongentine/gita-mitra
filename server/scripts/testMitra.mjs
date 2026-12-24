// Asks Mitra a few questions and checks language and citations.  node scripts/testMitra.mjs
const hindi = (t) => (t.match(/[\u0900-\u097F]/g) || []).length > (t.match(/[A-Za-z]/g) || []).length;
const cases = [
  ["Explain Gita 2.47", false, "2.47"],
  ["मुझे बहुत क्रोध आता है, क्या करूँ?", true, null],
  ["Which verse compares the soul changing bodies to changing clothes?", false, "2.22"],
  ["What does Gita 19.4 say?", false, null],
];
for (const [question, wantsHindi, wanted] of cases) {
  const d = await (await fetch("http://localhost:5000/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: [{ role: "user", text: question }] }) })).json();
  if (!d.reply) { console.log(question, "->", d.message); continue; }
  const sources = d.sources.map((s) => s.ref);
  console.log(`\n${question}\n  language ${hindi(d.reply) === wantsHindi ? "ok" : "WRONG"} | cited ${wanted ? (sources.includes(wanted) ? "ok" : "MISSING " + wanted) : "-"} | sources ${sources.join(" ") || "none"}\n  ${d.reply.replace(/\s+/g, " ").slice(0, 230)}`);
}
