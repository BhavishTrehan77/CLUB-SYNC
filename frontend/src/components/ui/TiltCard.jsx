import { useRef, useState } from "react";
import { Sparkles } from "lucide-react";

export default function TiltCard({
  children,
  className = "",
  maxTilt = 5.5,
  glare = true,
  showStarsOnHover = true,
  onClick,
  as = "div",
  ...rest
}) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [transform, setTransform] = useState(
    "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)"
  );
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    setHovered(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = -(py - 0.5) * maxTilt * 2;
    setTransform(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(
        2
      )}deg) scale3d(1.012, 1.012, 1.012)`
    );
    setGlarePos({ x: px * 100, y: py * 100, opacity: 0.22 });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  const Tag = as;

  return (
    <Tag
      ref={cardRef}
      data-cursor="card"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transformStyle: "preserve-3d",
        transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`relative ${className}`}
      {...rest}
    >
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[16px] transition-opacity duration-200"
          style={{
            opacity: glarePos.opacity,
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.6), transparent 55%)`,
          }}
        />
      )}
      {showStarsOnHover && hovered && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 z-30 text-[#10B981]"
        >
          <Sparkles className="w-4 h-4 fill-[#ECFDF5]" />
        </div>
      )}
      {children}
    </Tag>
  );
}
