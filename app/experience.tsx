'use client'

import dynamic from 'next/dynamic'
import { useCallback, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import type { Motion } from './scene'

const Scene = dynamic(() => import('./scene'), {ssr:false})
gsap.registerPlugin(useGSAP, ScrollTrigger)

const chapters = [
  ['Overview','Fine Meat Atelier','The Art of','Butchery','Hand-selected beef, precision cuts, and the timeless craft of whole-animal butchery.','Explore the cut'],
  ['The Cut','Signature cut','Prime','Ribeye','Fine ribbons of fat run through the ribeye. As they melt, they give each bite its rich flavor and tender texture.','See the sear'],
  ['The Sear','From block to pan','The Final','Sear','Pat the steak dry, season generously, and sear in a hot cast-iron pan. Finish with butter and rosemary.','Back to start'],
]

export default function Experience() {
  const root = useRef<HTMLElement>(null)
  const guide = useRef<HTMLDialogElement>(null)
  const motion = useRef<Motion>({step:0,x:0,y:0,draw:()=>{}}).current
  const [index,setIndex] = useState(0)
  const [webgl,enable] = useState(false)
  const [loaded,setLoaded] = useState(false)
  const ready = useCallback(()=>setLoaded(true),[])
  const go = (i:number) => {
    const distance = root.current!.offsetHeight-document.documentElement.clientHeight
    window.scrollTo({top:distance*((i+3)%3)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  useGSAP(()=>{
    const mm = gsap.matchMedia()
    mm.add({reduce:'(prefers-reduced-motion: reduce)',animate:'(prefers-reduced-motion: no-preference)'},ctx=>{
      const reduce = ctx.conditions!.reduce
      const stage = root.current!
      const fallback = stage.querySelector('.fallback')!
      const supported = !reduce && !!document.createElement('canvas').getContext('webgl2')
      enable(supported)
      setLoaded(false)
      const update = () => {
        setIndex(Math.round(motion.step))
        motion.draw()
      }
      const timeline = gsap.timeline({defaults:{ease:'none',duration:2},scrollTrigger:{trigger:stage,start:'top top',end:'bottom bottom',scrub:reduce?true:.48,snap:reduce?undefined:{snapTo:(value:number)=>Math.abs(value-Math.round(value*2)/2)<.11?value:Math.round(value*2)/2,inertia:false,directional:false,delay:.18,duration:{min:.25,max:.62},ease:'power2.inOut'}}})
      timeline.to(motion,{step:2,onUpdate:update},0)
      if (!reduce) {
        for (const start of [0,1]) {
          timeline.to('.visual',{duration:.56,'--travel':start?'0%':'-48%',ease:'power2.inOut'},start+.22)
            .to('.copy',{duration:.24,opacity:0,scale:.94,ease:'power2.in'},start+.23)
            .to('.copy',{duration:.24,opacity:1,scale:1,ease:'power2.out'},start+.53)
            .to('.scene',{duration:.29,scale:1.16,yoyo:true,repeat:1,ease:'sine.inOut'},start+.21)
        }
        timeline.to('.steam',{opacity:.65,duration:.56},1.44)
        gsap.from('.visual > .arrival',{scale:.74,rotation:14,duration:1.6,ease:'power3.out'})
        if(!supported) {
          timeline.to(fallback.firstElementChild,{rotationZ:165,rotationX:22,transformPerspective:1100},0)
          timeline.to(fallback.lastElementChild,{rotationY:24,rotationZ:-47,scale:1.04,yoyo:true,repeat:1,duration:1,transformPerspective:1100},0)
          timeline.fromTo('.roast',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.58},1.22)
          timeline.to('.fresh',{clipPath:'inset(0 0 0 100%)',duration:.58},1.22)
        }
        const x = gsap.quickTo(motion,'x',{duration:.8,onUpdate:()=>motion.draw()})
        const y = gsap.quickTo(motion,'y',{duration:.8,onUpdate:()=>motion.draw()})
        const move = (e:PointerEvent) => {
          if(e.pointerType==='mouse'){x(e.clientX/innerWidth*2-1);y(1-e.clientY/innerHeight*2)}
        }
        window.addEventListener('pointermove',move)
        return ()=> window.removeEventListener('pointermove',move)
      }
    })
    return ()=>mm.revert()
  },{scope:root})
  useGSAP(()=>{
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from('.copy > *',{opacity:0,y:36,rotationX:-35,clipPath:'inset(0 0 100% 0)',stagger:.07,duration:.85,ease:'power3.out'})
  },{scope:root,dependencies:[index],revertOnUpdate:true})
  const [ ,kicker,title,emphasis,description,action] = chapters[index]
  return <main ref={root}>
    <div className="stage">
      <header className="flex items-center justify-between">
        <button className="brand flex items-center font-serif" onClick={()=>go(0)}><img src="/bull.webp" alt=""/>MARROW</button>
        <nav className="hidden items-center gap-10 md:flex" aria-label="Chapters">{chapters.map(([name],i)=><button aria-current={index===i?'step':undefined} key={name} onClick={()=>go(i)}>{name}</button>)}</nav>
        <button className="guide" onClick={()=>guide.current?.showModal()}>Steak guide <ArrowUpRight size={17}/></button>
      </header>
      <div className="middle" data-chapter={index}>
        <div className="visual" aria-hidden="true">
          <div className="arrival size-full"><div className="scene size-full">
            <div className="fallback" hidden={loaded && webgl}>
              <img src="/seasoning.webp" alt=""/>
              <div className="absolute inset-0"><img className="fresh" src="/ribeye.webp" alt=""/><img className="roast" src="/seared.webp" alt=""/></div>
            </div>
            {webgl && <Scene motion={motion} ready={ready}/>}
          </div></div>
          <div className="steam"><img src="/steam.webp" alt=""/><img src="/steam.webp" alt=""/></div>
        </div>
        <section className="copy" aria-live="polite">
          <div className="kicker">{kicker}</div>
          <h1 className="font-serif">{title}<br/><em>{emphasis}</em></h1>
          <p>{description}</p>
          <button className="cta" onClick={()=>go(index+1)}>{action}<ArrowRight size={20} strokeWidth={1.5}/></button>
        </section>
      </div>
      <footer className="flex items-center justify-between">
        <button className="scroll" onClick={()=>go(index+1)}><ArrowDown size={20} className={index===2?'rotate-180':''}/>{index===2?'Return to top':'Scroll to explore'}</button>
        <div className="flex items-center gap-3">
          <div className="counter">0{index+1}<span><i style={{width:`${(index+1)*100/3}%`}}/></span><b>03</b></div>
          <button aria-label="Previous chapter" className="circle" onClick={()=>go(index-1)}><ArrowLeft size={19}/></button>
          <button aria-label="Next chapter" className="circle" onClick={()=>go(index+1)}><ArrowRight size={19}/></button>
        </div>
      </footer>
    </div>
    <dialog ref={guide} aria-labelledby="guide-title">
      <button aria-label="Close guide" className="float-end" onClick={()=>guide.current?.close()}><X/></button>
      <h2 className="font-serif" id="guide-title">Ribeye guide</h2>
      <ol className="flex flex-col gap-5"><li>Choose a steak about 1½ inches thick with fine, evenly distributed marbling.</li><li>Pat dry and season both sides with salt. Heat a thin layer of oil in a heavy pan.</li><li>Sear both sides until browned. Reduce heat, add butter and rosemary, and baste.</li><li>Check the thickest part with a thermometer. Cook to at least 145°F (63°C) and rest for at least 3 minutes before slicing across the grain.</li></ol>
    </dialog>
  </main>
}
