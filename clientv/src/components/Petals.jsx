// Fixed, evenly spread values so the petals do not jump between renders.
const PETALS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37 + 5) % 100}vw`,
  animationDuration: `${11 + ((i * 7) % 12)}s`,
  animationDelay: `-${(i * 13) % 20}s`,
  scale: `${0.6 + ((i * 3) % 8) / 10}`,
}));

function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {PETALS.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
}

export default Petals;
