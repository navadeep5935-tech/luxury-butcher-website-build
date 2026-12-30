import {useRef,type RefObject} from 'react'
import {useFrame} from '@react-three/fiber'
import {RoundedBox,Environment,Lightformer} from '@react-three/drei'
import {Shape,Path,Group,MathUtils} from 'three'

const blade=new Shape()
blade.moveTo(-2.96,1.05)
blade.lineTo(.52,1.05)
blade.lineTo(.52,.52)
blade.quadraticCurveTo(.26,.45,.28,.08)
blade.lineTo(.34,-.87)
blade.quadraticCurveTo(-1.46,-1.05,-2.98,-.91)
blade.quadraticCurveTo(-3.12,.1,-3.04,.97)
blade.closePath()
const hole=new Path()
hole.absarc(-2.67,.7,.13,0,Math.PI*2,true)
blade.holes.push(hole)
const edge=new Shape()
edge.moveTo(-2.98,-.91)
edge.quadraticCurveTo(-1.46,-1.05,.34,-.87)
edge.lineTo(.33,-.73)
edge.quadraticCurveTo(-1.46,-.91,-2.99,-.77)
edge.closePath()
const steel={color:'#e4dfd7',metalness:1,roughness:.28}
export default function Cleaver({progress}:{progress:RefObject<number>}){
const model=useRef<Group>(null!)
useFrame(({pointer},dt)=>{
 const t=MathUtils.clamp((progress.current-.2)/.8,0,1)
 const g=model.current
 g.rotation.order='ZXY'
 g.rotation.y=MathUtils.damp(g.rotation.y, -1.32+t*6.86+pointer.x*.18,12,dt)
 g.rotation.z=-.46+t*.91
 g.rotation.x=.18*Math.sin(t*Math.PI*2)-pointer.y*.12
 g.position.y=-.78+t*.55
 g.scale.setScalar(.87+.12*Math.sin(t*Math.PI))
})
return <><Environment resolution={128}>
{[0,1,2,3,4,5,6,7].map((i)=>{const a=i*Math.PI/4;return <Lightformer key={i} intensity={i%2?1:3} position={[Math.sin(a)*6,i%2?-1:1,Math.cos(a)*6]} rotation={[0,a,.36]} scale={[i%2?3.6:1.8,9,1]} color={i%3?'#fffaf1':'#f3c79b'}/>})}
<Lightformer intensity={4} position={[0,5,0]} rotation={[Math.PI/2,0,0]} scale={[12,8,1]}/>
</Environment><ambientLight intensity={1.8}/><directionalLight position={[2,3,5]} intensity={2}/>
<group ref={model}>
<mesh position={[0,0,-.055]}><extrudeGeometry args={[blade,{depth:.11,bevelThickness:.016,bevelSize:.018,bevelSegments:4}]}/><meshStandardMaterial {...steel}/></mesh>
{[-1,1].map(s=><group key={s}><mesh position={[0,0,s*.073]}><shapeGeometry args={[edge]}/><meshStandardMaterial side={2} color="#ffffff" metalness={.65} roughness={.14}/></mesh>
{[-.75,.75].map(angle=><mesh key={angle} position={[-.19,.52,s*.074]} rotation={[0,0,angle]}><boxGeometry args={[.045,.38,.006]}/><meshStandardMaterial color="#1c1917"/></mesh>)}</group>)}
<RoundedBox args={[2.64,.5,.13]} radius={.06} position={[1.79,.79,0]}><meshStandardMaterial {...steel}/></RoundedBox>
<RoundedBox args={[2.36,.54,.39]} radius={.15} position={[1.97,.79,0]}><meshStandardMaterial roughness={.32} color="#261a16"/></RoundedBox>
<RoundedBox args={[.36,.545,.4]} radius={.06} position={[.68,.79,0]}><meshStandardMaterial {...steel}/></RoundedBox>
{[1.15,1.96,2.77].map(x=><mesh key={x} position={[x,.79,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.068,.068,.4,32]}/><meshStandardMaterial {...steel}/></mesh>)}
</group></>}
