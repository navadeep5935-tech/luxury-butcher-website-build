import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useTexture } from "@react-three/drei";
import {
  useMemo,
  useEffect,
  Component,
  type ReactNode,
  type RefObject,
} from "react";
import * as T from "three";
import Cleaver from './cleaver';
type Props = { src: string; progress: RefObject<number> };
class Fallback extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function Relief({ src, progress }: Props) {
  const hero = src === "/block.webp",
    texture = useTexture(src);
  texture.colorSpace = T.SRGBColorSpace;
  const [surface, metal] = useMemo(() => {
    const g = new T.PlaneGeometry(hero ? 8 : 6, 6, 180, 140),
      p = g.attributes.position,
      mask = new Uint8Array(180 * 140 * 4);
    // Project the photographed block, blade and handle into different depth bands.
    for (let i = 0; i < p.count; i++) {
      const u = g.attributes.uv.getX(i),
        v = 1 - g.attributes.uv.getY(i),
        x = u * 420,
        y = v * 315;
      const blade = T.MathUtils.smoothstep(
        Math.min(
          x - 130 - (y - 124) * 0.34,
          253 - x + (y - 123) * 0.41,
          y + 0.48 * x - 192,
          255 - y - 0.51 * x,
        ),
        -4,
        6,
      );
      const wood = T.MathUtils.smoothstep(
        1 - ((x - 210) / 135) ** 2 - ((y - 204) / 78) ** 2,
        -0.04,
        0.18,
      );
      const grip = T.MathUtils.smoothstep(
        Math.min(x - 234, 316 - x, 13 - Math.abs(y + 0.6 * x - 222)),
        -3,
        5,
      );
      const depth = hero
        ? Math.max(0.32 * wood, 0.23 * blade, 0.19 * grip) +
          0.18 * wood * Math.exp(-((x - 210) ** 2 + (y - 194) ** 2) / 3400)
        : 0.28 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
      p.setXYZ(
        i,
        p.getX(i) * (1 - depth / 7),
        p.getY(i) * (1 - depth / 7),
        depth,
      );
      if (i % 181 < 180 && i < 181 * 140)
        mask[(Math.floor(i / 181) * 180 + (i % 181)) * 4 + 2] = Math.round(
          255 * blade,
        );
    }
    g.computeVertexNormals();
    const m = new T.DataTexture(mask, 180, 140, T.RGBAFormat);
    m.needsUpdate = true;
    return [g, m];
  }, [hero]);
  useEffect(
    () => () => {
      surface.dispose();
      metal.dispose();
    },
    [surface, metal],
  );
  useFrame(({ camera, pointer }, dt) => {
    camera.position.x = T.MathUtils.damp(
      camera.position.x,
      pointer.x * 0.62 + progress.current * 0.33,
      5,
      dt,
    );
    camera.position.y = T.MathUtils.damp(
      camera.position.y,
      pointer.y * 0.42 - progress.current * 0.58,
      5,
      dt,
    );
    camera.position.z=hero?7-3*Math.min(1,progress.current*2.4):6.9-.72*Math.sin(progress.current*Math.PI);
    camera.lookAt(0, hero?progress.current*.7:0, 0);
  });
  return (
    <>
      <Environment resolution={64}>
        <Lightformer intensity={3} position={[2, 4, 4]} scale={[6, 2, 1]} />
        <Lightformer intensity={2} position={[-4, 1, 3]} scale={[2, 6, 1]} />
      </Environment>
      <ambientLight intensity={Math.PI} />
      <mesh geometry={surface}>
        <meshStandardMaterial
          map={texture}
          toneMapped={false}
          metalnessMap={metal}
          metalness={hero ? 0.22 : 0}
          roughness={0.42}
          envMapIntensity={0.22}
        />
      </mesh>
    </>
  );
}
export default function Scene(props: Props) {
  return (
    <Fallback>
      <div className="webgl">
        <Canvas
          camera={{ position: [0, 0, 7], fov: 46 }}
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true }}
        >
          {props.src==='cleaver'?<Cleaver progress={props.progress}/>:<Relief {...props} />}
        </Canvas>
      </div>
    </Fallback>
  );
}
