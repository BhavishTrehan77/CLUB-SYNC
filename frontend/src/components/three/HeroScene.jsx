import { useRef, useEffect, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Float,
  RoundedBox,
  Environment,
  ContactShadows,
  PresentationControls,
  Sparkles as DreiSparkles,
} from "@react-three/drei";
import * as THREE from "three";

function MagneticGroup({ basePos, children, scrollYRef, speed = 1, pullStrength = 0.45 }) {
  const ref = useRef();
  const target = useMemo(() => new THREE.Vector3(...basePos), [basePos]);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const pointerX = state.pointer.x * 2.1;
    const pointerY = state.pointer.y * 1.3;

    const dx = pointerX - basePos[0];
    const dy = pointerY - basePos[1];
    const dist = Math.sqrt(dx * dx + dy * dy);
    const pull = Math.max(0, 1 - dist / 5.2) * pullStrength;

    const scrollDriftY = (scrollYRef.current || 0) * 0.0016 * speed;
    const scrollDriftRot = (scrollYRef.current || 0) * 0.0009 * speed;

    target.set(
      basePos[0] + dx * pull + state.pointer.x * 0.2 * speed,
      basePos[1] + dy * pull + state.pointer.y * 0.16 * speed + scrollDriftY,
      basePos[2]
    );

    ref.current.position.lerp(target, Math.min(1, delta * 4.2));
    ref.current.rotation.y += delta * 0.22 * speed;
    ref.current.rotation.z = THREE.MathUtils.lerp(
      ref.current.rotation.z,
      scrollDriftRot,
      Math.min(1, delta * 3)
    );
  });

  return (
    <group ref={ref} position={basePos}>
      {children}
    </group>
  );
}

function CentralCampusOrbit() {
  const ring1 = useRef();
  const ring2 = useRef();

  useFrame((_, delta) => {
    if (ring1.current) ring1.current.rotation.z += delta * 0.3;
    if (ring2.current) ring2.current.rotation.x -= delta * 0.22;
  });

  return (
    <group position={[0, 0, -0.4]}>
      <Float speed={1.4} rotationIntensity={0.2} floatIntensity={0.35}>
        <mesh ref={ring1} rotation={[0.45, 0.2, 0]}>
          <torusGeometry args={[2.1, 0.034, 16, 64]} />
          <meshStandardMaterial color="#D4D4D8" roughness={0.25} metalness={0.35} />
        </mesh>
        <mesh ref={ring2} rotation={[-0.65, 0.5, 0.2]}>
          <torusGeometry args={[1.65, 0.026, 16, 64]} />
          <meshStandardMaterial color="#10B981" roughness={0.25} metalness={0.2} />
        </mesh>
      </Float>
    </group>
  );
}

function CalendarCube() {
  return (
    <Float speed={2.0} rotationIntensity={0.35} floatIntensity={0.55}>
      <group rotation={[0.3, -0.42, 0.1]}>
        <RoundedBox args={[1.22, 1.22, 1.22]} radius={0.16} smoothness={4} castShadow>
          <meshPhysicalMaterial
            color="#FFFFFF"
            roughness={0.2}
            clearcoat={0.55}
            clearcoatRoughness={0.12}
          />
        </RoundedBox>
        <RoundedBox
          args={[1.24, 0.34, 0.1]}
          radius={0.05}
          smoothness={3}
          position={[0, 0.44, 0.6]}
        >
          <meshPhysicalMaterial color="#18181B" roughness={0.25} clearcoat={0.45} />
        </RoundedBox>
        {[-0.32, 0.32].map((x) => (
          <mesh key={x} position={[x, 0.66, 0.42]}>
            <cylinderGeometry args={[0.06, 0.06, 0.22, 14]} />
            <meshStandardMaterial color="#71717A" metalness={0.55} roughness={0.2} />
          </mesh>
        ))}
        {[-0.3, 0, 0.3].map((x) =>
          [-0.06, -0.34].map((y) => (
            <RoundedBox
              key={`${x}_${y}`}
              args={[0.16, 0.16, 0.07]}
              radius={0.03}
              position={[x, y, 0.6]}
            >
              <meshStandardMaterial
                color={x === 0.3 && y === -0.06 ? "#10B981" : "#E4E4E7"}
                roughness={0.3}
              />
            </RoundedBox>
          ))
        )}
      </group>
    </Float>
  );
}

function Megaphone() {
  return (
    <Float speed={2.2} rotationIntensity={0.45} floatIntensity={0.65}>
      <group rotation={[0.2, 0.4, -0.3]}>
        <mesh rotation={[0, 0, -Math.PI / 2]} castShadow>
          <coneGeometry args={[0.52, 1.16, 24]} />
          <meshPhysicalMaterial color="#FB7185" roughness={0.25} clearcoat={0.45} />
        </mesh>
        <mesh position={[0.58, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.52, 0.06, 12, 32]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
        </mesh>
        <RoundedBox
          args={[0.18, 0.52, 0.16]}
          radius={0.05}
          position={[-0.2, -0.42, 0]}
          rotation={[0, 0, 0.25]}
        >
          <meshPhysicalMaterial color="#18181B" roughness={0.28} clearcoat={0.35} />
        </RoundedBox>
      </group>
    </Float>
  );
}

function CameraObject() {
  return (
    <Float speed={1.9} rotationIntensity={0.35} floatIntensity={0.55}>
      <group rotation={[0.22, 0.52, 0.08]}>
        <RoundedBox args={[1.24, 0.82, 0.56]} radius={0.12} smoothness={4} castShadow>
          <meshPhysicalMaterial color="#18181B" roughness={0.28} clearcoat={0.4} />
        </RoundedBox>
        <RoundedBox args={[0.45, 0.18, 0.34]} radius={0.04} position={[0, 0.46, 0]}>
          <meshPhysicalMaterial color="#F59E0B" roughness={0.25} />
        </RoundedBox>
        <mesh position={[0.04, 0, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.31, 0.28, 24]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
        </mesh>
        <mesh position={[0.04, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.08, 24]} />
          <meshPhysicalMaterial color="#10B981" roughness={0.12} clearcoat={0.95} />
        </mesh>
      </group>
    </Float>
  );
}

function CodeBrackets() {
  return (
    <Float speed={2.1} rotationIntensity={0.45} floatIntensity={0.65}>
      <group rotation={[-0.12, -0.35, 0]}>
        <RoundedBox args={[0.17, 0.54, 0.19]} radius={0.04} position={[-0.52, 0.17, 0]} rotation={[0, 0, 0.72]}>
          <meshPhysicalMaterial color="#10B981" roughness={0.22} clearcoat={0.45} />
        </RoundedBox>
        <RoundedBox args={[0.17, 0.54, 0.19]} radius={0.04} position={[-0.52, -0.17, 0]} rotation={[0, 0, -0.72]}>
          <meshPhysicalMaterial color="#10B981" roughness={0.22} clearcoat={0.45} />
        </RoundedBox>
        <RoundedBox args={[0.14, 1.0, 0.19]} radius={0.04} position={[0, 0, 0]} rotation={[0, 0, -0.28]}>
          <meshPhysicalMaterial color="#18181B" roughness={0.25} clearcoat={0.4} />
        </RoundedBox>
        <RoundedBox args={[0.17, 0.54, 0.19]} radius={0.04} position={[0.52, 0.17, 0]} rotation={[0, 0, -0.72]}>
          <meshPhysicalMaterial color="#10B981" roughness={0.22} clearcoat={0.45} />
        </RoundedBox>
        <RoundedBox args={[0.17, 0.54, 0.19]} radius={0.04} position={[0.52, -0.17, 0]} rotation={[0, 0, 0.72]}>
          <meshPhysicalMaterial color="#10B981" roughness={0.22} clearcoat={0.45} />
        </RoundedBox>
      </group>
    </Float>
  );
}

function MusicNote() {
  return (
    <Float speed={2.3} rotationIntensity={0.4} floatIntensity={0.65}>
      <group rotation={[0.1, -0.2, 0.16]}>
        <mesh position={[-0.22, -0.38, 0]} scale={[1.18, 0.9, 0.9]}>
          <sphereGeometry args={[0.26, 20, 20]} />
          <meshPhysicalMaterial color="#18181B" roughness={0.22} clearcoat={0.5} />
        </mesh>
        <mesh position={[0.04, 0.16, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 1.08, 14]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
        </mesh>
        <RoundedBox
          args={[0.62, 0.22, 0.14]}
          radius={0.04}
          position={[0.32, 0.58, 0]}
          rotation={[0, 0, -0.4]}
        >
          <meshPhysicalMaterial color="#FB7185" roughness={0.22} clearcoat={0.45} />
        </RoundedBox>
      </group>
    </Float>
  );
}

function Paintbrush() {
  return (
    <Float speed={2.0} rotationIntensity={0.4} floatIntensity={0.6}>
      <group rotation={[0.3, 0.2, -0.52]}>
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.08, 0.055, 1.05, 14]} />
          <meshPhysicalMaterial color="#F59E0B" roughness={0.25} clearcoat={0.35} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.11, 0.09, 0.22, 14]} />
          <meshStandardMaterial color="#FFFFFF" metalness={0.35} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.55, 0]}>
          <coneGeometry args={[0.15, 0.34, 16]} />
          <meshPhysicalMaterial color="#0D9488" roughness={0.28} />
        </mesh>
      </group>
    </Float>
  );
}

function CampusCluster({ scrollYRef }) {
  const rigRef = useRef();

  useFrame((state, delta) => {
    if (!rigRef.current) return;
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      state.pointer.x * 0.22,
      Math.min(1, delta * 3)
    );
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      -state.pointer.y * 0.16,
      Math.min(1, delta * 3)
    );
  });

  return (
    <group ref={rigRef}>
      <CentralCampusOrbit />

      <MagneticGroup basePos={[0, 0.08, 0.42]} scrollYRef={scrollYRef} speed={0.8}>
        <CalendarCube />
      </MagneticGroup>

      <MagneticGroup basePos={[-1.6, 1.0, 0.1]} scrollYRef={scrollYRef} speed={1.05}>
        <Megaphone />
      </MagneticGroup>

      <MagneticGroup basePos={[1.68, -0.92, 0.2]} scrollYRef={scrollYRef} speed={1.15}>
        <CodeBrackets />
      </MagneticGroup>

      <MagneticGroup basePos={[-1.55, -1.0, 0.15]} scrollYRef={scrollYRef} speed={0.9}>
        <CameraObject />
      </MagneticGroup>

      <MagneticGroup basePos={[1.5, 1.12, -0.25]} scrollYRef={scrollYRef} speed={1.2}>
        <MusicNote />
      </MagneticGroup>

      <MagneticGroup basePos={[0.05, -1.6, 0.2]} scrollYRef={scrollYRef} speed={1.0}>
        <Paintbrush />
      </MagneticGroup>

      <DreiSparkles count={20} scale={5.2} size={1.9} speed={0.28} color="#10B981" />
    </group>
  );
}

export default function HeroScene({ dpr = [1, 1.5] }) {
  const scrollYRef = useRef(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => {
      scrollYRef.current = window.scrollY || 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!mounted) return null;

  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 0, 6.2], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={1.15} color="#FAFAFA" />
      <directionalLight position={[5, 6, 5]} intensity={1.65} color="#FFFFFF" />
      <directionalLight position={[-5, -3, 3]} intensity={0.8} color="#F4F4F5" />
      <pointLight position={[2, 2, 4]} intensity={0.85} color="#ECFDF5" />

      <PresentationControls
        global={false}
        cursor
        snap
        speed={1.4}
        zoom={1}
        rotation={[0, -0.08, 0]}
        polar={[-Math.PI / 5, Math.PI / 5]}
        azimuth={[-Math.PI / 3, Math.PI / 3]}
      >
        <CampusCluster scrollYRef={scrollYRef} />
      </PresentationControls>

      <ContactShadows position={[0, -2.35, 0]} opacity={0.14} scale={9} blur={2.8} far={4} />
      <Environment preset="studio" environmentIntensity={0.3} />
    </Canvas>
  );
}
