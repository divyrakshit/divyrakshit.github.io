import { useRef } from 'react';

export default function Tilt3D({
  children,
  className = '',
  maxTilt = 8,
  scale = 1.015,
  style = {},
  onClick,
  ...rest
}) {
  const ref = useRef(null);

  function handlePointerMove(e) {
    if (e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = ((0.5 - py) * maxTilt * 2).toFixed(2);
    const ry = ((px - 0.5) * maxTilt * 2).toFixed(2);
    el.style.setProperty('--rx', `${rx}deg`);
    el.style.setProperty('--ry', `${ry}deg`);
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--tilt-scale', String(scale));
  }

  function handlePointerLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--tilt-scale', '1');
  }

  return (
    <div
      ref={ref}
      className={`tilt-3d ${className}`}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      {...rest}
    >
      {children}
    </div>
  );
}
