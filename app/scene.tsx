'use client'

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Group, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'

export type Motion = { step: number; x: number; y: number; draw: () => void }
type Props = { motion: Motion; ready: () => void }

function Sculpture({motion, ready}: Props) {
  const textures = useLoader(TextureLoader, ['/ribeye.webp','/seared.webp','/seasoning.webp'])
  const cut = useRef<Group>(null!)
  const seasoning = useRef<Group>(null!)
  const raw = useRef<MeshBasicMaterial>(null!)
  const cooked = useRef<MeshBasicMaterial>(null!)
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
    raw.current.opacity = 1-blend
    cooked.current.opacity = blend
    seasoning.current.rotation.set(-y*.18,x*.15,1.55*step)
    seasoning.current.position.set(-x*.12,-y*.12,-.4+zoom*.75)
  })
  return <>
    <group ref={seasoning}>
      <mesh><planeGeometry args={[4.52,4.52]}/><meshBasicMaterial map={textures[2]} map-colorSpace={SRGBColorSpace} transparent depthWrite={false} toneMapped={false}/></mesh>
    </group>
    <group ref={cut} renderOrder={2}>
      {textures.slice(0,2).map((texture,i) => <mesh key={texture.uuid} geometry={relief} renderOrder={i+1}>
        <meshBasicMaterial ref={i?cooked:raw} map={texture} map-colorSpace={SRGBColorSpace} transparent depthWrite={false} toneMapped={false}/>
      </mesh>)}
    </group>
  </>
}

export default function Scene(props: Props) {
  return <Canvas frameloop="demand" dpr={[1,1.6]} camera={{position:[0,0,6],fov:42}} gl={{alpha:true,antialias:true}}><Sculpture {...props}/></Canvas>
}
