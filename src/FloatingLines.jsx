import './FloatingLines.css';

export default function FloatingLines() {
  return (
    <div className="floating-lines-container" aria-hidden="true">
      <div className="floating-wave floating-wave-one" />
      <div className="floating-wave floating-wave-two" />
      <div className="floating-wave floating-wave-three" />
      <div className="floating-glow floating-glow-one" />
      <div className="floating-glow floating-glow-two" />
    </div>
  );
}
