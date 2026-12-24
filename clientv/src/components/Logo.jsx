import "./Logo.css";

// The GitaMitra emblem: the petals turn slowly around a still ॐ and feather.
function Logo({ size = 44 }) {
  return (
    <span className="gm-logo" style={{ "--size": `${size}px` }} aria-hidden="true">
      <img className="gm-petals" src="/logo/petals.webp" alt="" />
      <img className="gm-centre" src="/logo/centre.webp" alt="" />
    </span>
  );
}

export default Logo;
