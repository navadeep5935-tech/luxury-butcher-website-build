'use client'

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Group, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'

export type Motion = { step: number; x: number; y: number; draw: () => void }
type Props = { motion: Motion; ready: () => void }

function Sculpture({motion, ready}: Props) {
  const textures = useLoader(TextureLoader, ['/ribeye.webp','/seared.webp','/seasoning.webp'])
  const cut = useRef<Group>(null!)
  const seasoning = useRef<Group>(null!)
  const crystals = useRef<Group>(null!)
  const surface = useRef<import('three').ShaderMaterial>(null!)
  const uniforms = useMemo(() => {
    textures.forEach(texture => { texture.colorSpace = SRGBColorSpace })
    return { raw: {value:textures[0]}, cooked:{value:textures[1]}, heat:{value:0} }
  },[textures])
  const invalidate = useThree(s => s.invalidate)
  const relief = useMemo(() => {
    const plane = new PlaneGeometry(4,4,96,96)
    const vertices = plane.attributes.position
    for(let i=0;i<vertices.count;i++) {
      const x = vertices.getX(i), y = vertices.getY(i)
      const depth = .42 - .08*(x*x+y*y) - .06*(x-y)**2
      vertices.setZ(i,depth)
    }
    return plane
  }, [])
  useEffect(() => {
    motion.draw = invalidate
    invalidate()
    ready()
    return () => { motion.draw = () => {} }
  }, [invalidate, motion, ready])
  useFrame(() => {
    const {step, x, y} = motion
    const zoom = Math.sin(step*Math.PI/2)
    const blend = Math.min(1,Math.max(0,(step-1.35)*3.4))
    cut.current.rotation.set(y*.12 + .28*zoom,x*.19-.46*zoom, -.98*zoom + .12*step)
    cut.current.position.set(x*.055,y*.055, .42*zoom)
    surface.current.uniforms.heat.value = blend
    crystals.current.rotation.set(.22*y,.35*x,step*2.8+x*.13)
    crystals.current.scale.setScalar(1-.22*Math.sin(step*Math.PI)**2)
    crystals.current.position.z = .5*Math.sin(step*Math.PI*2)
    seasoning.current.rotation.set(-y*.18,x*.15,1.55*step)
    seasoning.current.position.set(-x*.12,-y*.12,-.4+zoom*.75)
  })
  return <>
    <group ref={seasoning}>
      <mesh><planeGeometry args={[4.52,4.52]}/><meshBasicMaterial map={textures[2]} map-colorSpace={SRGBColorSpace} transparent depthWrite={false} toneMapped={false}/></mesh>
    </group>
    <group ref={cut} renderOrder={2}>
      <mesh geometry={relief}>
        <shaderMaterial ref={surface} transparent depthWrite={false} uniforms={uniforms}
          vertexShader={`varying vec2 st;
            void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`uniform sampler2D raw, cooked;
            uniform float heat;
            varying vec2 st;
            void main(){
              float edge=dot(st,vec2(.65,.35))+.025*sin(st.y*37.)+.012*sin(st.x*84.);
              float front=heat*1.4-.2-edge;
              vec4 color=mix(texture2D(raw,st),texture2D(cooked,st),smoothstep(-.13,.13,front));
              color.rgb*=1.+vec3(.7,.24,.04)*exp(-abs(front)*22.);
              gl_FragColor=color;
              #include <colorspace_fragment>
            }`}/>
      </mesh>
    </group>
    <group ref={crystals} renderOrder={3}>
      {Array.from({length:38},(_,i)=>{
        const angle=i*2.4, radius=1.4+.54*Math.sin(i*13)
        return <mesh key={i} position={[Math.cos(angle)*radius,Math.sin(angle)*radius, .65+.55*Math.cos(i)]} rotation={[angle,i,angle]}>
          <octahedronGeometry args={[.009+.003*(i%5)]}/>
          <meshBasicMaterial color="#f8f3e9" transparent opacity={.35+i%4*.14}/>
        </mesh>
      })}
    </group>
  </>
}

export default function Scene(props: Props) {
  return <Canvas frameloop="demand" dpr={[1,1.6]} camera={{position:[0,0,6],fov:42}} gl={{alpha:true,antialias:true}}><Sculpture {...props}/></Canvas>
}
