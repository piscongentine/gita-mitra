// A painting shown whole, never cropped, in a gilded frame.
function Art({ name, alt, caption }) {
  return (
    <figure className="art">
      <img src={`/art/${name}.webp`} alt={alt} width="1344" height="756" loading="lazy" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export default Art;
