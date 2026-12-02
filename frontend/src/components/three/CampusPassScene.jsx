import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox, PresentationControls, Environment } from "@react-three/drei";

function PassMesh({ accent = "#18181B" }) {
  const group = useRef();

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.25;
    group.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.45) * 0.07;
  });

  return (
    <Float speed={1.8} rotationIntensity={0.2} floatIntensity={0.45}>
      <group ref={group}>
        <RoundedBox args={[2.55, 1.58, 0.14]} radius={0.14} smoothness={4}>
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.2} clearcoat={0.55} />
        </RoundedBox>
        <RoundedBox args={[2.35, 0.34, 0.16]} radius={0.06} position={[0, 0.48, 0.02]}>
          <meshPhysicalMaterial color={accent} roughness={0.25} clearcoat={0.4} />
        </RoundedBox>
        <mesh position={[-0.78, -0.22, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.06, 20]} />
          <meshPhysicalMaterial color="#10B981" roughness={0.22} clearcoat={0.45} />
        </mesh>
        <RoundedBox args={[1.15, 0.13, 0.05]} radius={0.03} position={[0.35, -0.1, 0.08]}>
          <meshStandardMaterial color="#111827" roughness={0.3} />
        </RoundedBox>
        <RoundedBox args={[0.85, 0.1, 0.05]} radius={0.03} position={[0.2, -0.34, 0.08]}>
          <meshStandardMaterial color="#FB7185" roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.92, 0]}>
          <torusGeometry args={[0.15, 0.032, 12, 24]} />
          <meshStandardMaterial color="#D4D4D8" metalness={0.5} roughness={0.2} />
        </mesh>
      </group>
    </Float>
  );
}

export default function CampusPassScene({ accent = "#18181B", dpr = [1, 1.5] }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <Canvas dpr={dpr} camera={{ position: [0, 0, 4.1], fov: 40 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 5, 4]} intensity={1.55} color="#FFFFFF" />
      <pointLight position={[-3, -2, 3]} intensity={0.85} color="#ECFDF5" />
      <PresentationControls
        global={false}
        cursor
        snap
        speed={1.4}
        polar={[-Math.PI / 5, Math.PI / 5]}
        azimuth={[-Math.PI / 2.5, Math.PI / 2.5]}
      >
        <PassMesh accent={accent} />
      </PresentationControls>
      <Environment preset="studio" environmentIntensity={0.25} />
    </Canvas>
  );
}
