import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowDown,
  ArrowLeft,
  ShieldCheck,
  Snowflake,
  Beef,
} from "lucide-react";
import { business } from "@/lib/products";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
const Scene = dynamic(() => import("./scene"), { ssr: false });
function Mark() {
  return (
    <span aria-hidden className="mark">
      <i />
      <i />
    </span>
  );
}
export function Brand() {
  return (
    <a href="#home" className="brand">
      <Mark />
      <span>
        KASAAB<sub>ARTISAN BUTCHERY</sub>
      </span>
    </a>
  );
}
function Shop({ shop }: { shop: () => void }) {
  return (
    <button className="cta" onClick={shop}>
      Shop fresh cuts
      <ArrowRight size={18} />
    </button>
  );
}
let supported: boolean | undefined;
function canRender() {
  if (supported === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    supported = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return supported;
}
function Picture({
  src,
  alt,
  progress,
}: {
  src: string;
  alt: string;
  progress: React.RefObject<number>;
}) {
  const ref = useRef<HTMLDivElement>(null),
    [active, set] = useState(false);
  useEffect(() => {
    const m = matchMedia(
      "(min-width:1024px) and (prefers-reduced-motion:no-preference)",
    );
    let visible = false;
    const update = () => set(visible && m.matches && canRender());
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      update();
    });
    observer.observe(ref.current!);
    m.addEventListener("change", update);
    return () => {
      observer.disconnect();
      m.removeEventListener("change", update);
    };
  }, []);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width:1024px) and (prefers-reduced-motion:no-preference)",
        () => {
          if (canRender() || src==='cleaver') return;
          const x = gsap.quickTo("img", "rotationY", { duration: 0.7 }),
            y = gsap.quickTo("img", "rotationX", { duration: 0.7 });
          const move = (e: PointerEvent) => {
            x(6 * (e.clientX / innerWidth - 0.5));
            y(-5 * (e.clientY / innerHeight - 0.5));
          };
          window.addEventListener("pointermove", move);
          gsap.to("img", {
            yPercent: 3,
            scrollTrigger: {
              trigger: ref.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
          return () => window.removeEventListener("pointermove", move);
        },
      );
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <div className="picture" ref={ref}>
      {src==='cleaver' ? <div className="blade-fallback" role="img" aria-label={alt}/> : <img
        src={src}
        alt={alt}
        fetchPriority={src === "/block.webp" ? "high" : "auto"}
        loading={src === "/block.webp" ? "eager" : "lazy"}
      />}
      {active && <Scene src={src} progress={progress} />}
    </div>
  );
}
export function Hero({ shop }: { shop: () => void }) {
  const ref = useRef<HTMLDivElement>(null),
    progress = useRef(0);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion:no-preference)", () => {
        gsap.from(".copy > *", {
          opacity: 0,
          y: 16,
          stagger: 0.08,
          duration: 0.7,
          ease: "power3.out",
        });
        gsap.from(".art", { opacity: 0, duration: 0.8, clearProps: "opacity" });
        const stage=ref.current!.querySelector('.hero')!
        const desktop=gsap.matchMedia()
        desktop.add('(min-width:1024px) and (min-height:520px)',()=>{
          const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:ref.current,start:()=>`top ${document.querySelector('header')!.offsetHeight}px`,pin:true,scrub:.32,end:'+=160%',invalidateOnRefresh:true,anticipatePin:1}})
          tl.to(progress,{current:1,duration:1},0)
          .to('.copy',{yPercent:-28,rotationX:22,transformPerspective:900,autoAlpha:0,duration:.22},0)
          .to('.seal',{rotation:100,opacity:0,duration:.16},0)
          .to('.art .picture',{scale:1.24,rotation:-8,duration:.39},0)
          .to('.art .picture',{autoAlpha:0,duration:.21},.16)
          .to(stage,{backgroundColor:'#651416',duration:.23},.14)
          .fromTo('.tool-view',{autoAlpha:0,scale:.65},{autoAlpha:1,scale:1,duration:.21},.25)
          .fromTo('.blade-copy > *',{y:50,autoAlpha:0},{y:0,autoAlpha:1,stagger:.045,duration:.19},.32)
          .fromTo('.blade-line',{scaleX:0},{scaleX:1,duration:.65},.35)
          tl.fromTo('.blade-fallback',{rotationY:-55,rotation:-42},{rotationY:322,rotation:6,duration:.76},.24)
          return ()=>{progress.current=0}
        })
        desktop.add('(max-width:1023px)',()=>{gsap.to('.art .picture',{rotation:-8,scale:1.16,yPercent:-6,scrollTrigger:{trigger:stage,start:'top top',end:'bottom top',scrub:true}})})
        return ()=>desktop.revert()
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <div id="home" ref={ref}>
      <div className="hero">
        <div className="copy">
          <small>The art of freshness</small>
          <h1>
            Better Cuts.
            <br />
            <em>Better Cooking.</em>
          </h1>
          <p>
            {business.verified
              ? "Responsibly sourced chicken and mutton, expertly prepared and cut fresh when you order."
              : "Fresh chicken and mutton for your kitchen, from everyday curries to slow-cooked Sunday biryanis."}
          </p>
          <div className="actions">
            <Shop shop={shop} />
            <a href="#craft">
              Explore our craft <ArrowDown size={16} />
            </a>
          </div>
        </div>
        <div className="art">
          <Picture
            src="/block.webp"
            alt="A steel cleaver and rosemary lamb chops on a walnut block"
            progress={progress}
          />
          <div className="seal" aria-hidden>
            <span>• KASAAB •</span>
            <Mark />
            <span>BUTCHERY</span>
          </div>
        </div>
        <div className="blade-copy"><small>Tools of the trade</small><h2>The Cleaver.</h2><p>A broad steel blade for bone-in cuts. A weighted spine for a clean stroke through the joint.</p><div className="blade-line"/><Shop shop={shop}/></div>
        <div className="tool-view"><Picture src="cleaver" alt="A rotating steel cleaver with a riveted handle" progress={progress}/></div>
      </div>
      <div className="trust">
        {[ShieldCheck, Beef, Snowflake].map((Icon, i) => (
          <a key={i} href={["#promise", "#shop", "#promise"][i]}>
            <Icon />
            {business.verified
              ? business.claims[i]
              : ["Sourcing Standards", "Choose Your Cut", "Cold-Chain Guide"][
                  i
                ]}
          </a>
        ))}
      </div>
    </div>
  );
}
const cuts = [
  ["Boneless Breast", "Pan sear", "12–18", "4", "Chicken tikka, pepper fry"],
  ["Curry Cut", "Simmer", "25–35", "4", "Mangalorean chicken curry"],
  ["Drumsticks", "Roast", "35–45", "4", "Tandoori tangdi"],
  ["Wings", "Grill", "20–30", "3", "Chilli garlic wings"],
  ["Biryani Cut", "Braise and steam", "65–95", "4", "Hyderabadi dum biryani"],
  ["Curry Cut", "Slow simmer", "75–110", "3", "Rogan josh, kosha mangsho"],
  ["Nalli / Shanks", "Braise", "120–180", "5", "Nalli nihari"],
  ["Boneless Mutton", "Slow fry", "45–70", "4", "Mutton sukka"],
];
export function Guide({ shop }: { shop: (c: string) => void }) {
  const ref = useRef<HTMLElement>(null),
    progress = useRef(0),
    [index, set] = useState(0),
    [name, method, time, rating, dish] = cuts[index],
    category = index < 4 ? "Chicken" : "Mutton";
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width:1024px) and (min-height:580px) and (prefers-reduced-motion:no-preference)",
        () => {
          let previous = 0;
          ScrollTrigger.create({
            trigger: ref.current,
            start: "center center",
            pin: true,
            end: "+=145%",
            onUpdate: (s) => {
              progress.current = s.progress;
              const next = Math.min(7, Math.floor(s.progress * 8));
              if (next !== previous) {
                previous = next;
                set(next);
              }
            },
          });
        },
      );
      return () => mm.revert();
    },
    { scope: ref },
  );
  useGSAP(
    () => {
      if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
        gsap.from(".details", { opacity: 0.3, y: 10, duration: 0.32 });
    },
    { scope: ref, dependencies: [index], revertOnUpdate: true },
  );
  return (
    <section id="craft" ref={ref} className="guide section">
      <Picture
        src={`/guide${index}.webp`}
        alt={`${category} ${name}`}
        progress={progress}
      />
      <div>
        <small>Know your cuts</small>
        <div className="flex gap-6 mt-5">
          {["Chicken", "Mutton"].map((c, i) => (
            <button
              className={category === c ? "underline underline-offset-8" : ""}
              key={c}
              onClick={() => set(i * 4)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="details" aria-live="polite">
          <h2>{name}</h2>
          <p>
            {method} · Approx. {time} min
          </p>
          <p>Tenderness after cooking: {rating}/5</p>
          <p>Try in: {dish}</p>
        </div>
        <p className="text-sm opacity-75 my-5">
          Times vary by piece size and heat. Check doneness with a thermometer.
        </p>
        <div className="flex gap-5 items-center">
          <button
            aria-label="Previous cut"
            onClick={() => set((index + 7) % 8)}
          >
            <ArrowLeft />
          </button>
          0{index + 1} / 08
          <button aria-label="Next cut" onClick={() => set((index + 1) % 8)}>
            <ArrowRight />
          </button>
          <button className="underline" onClick={() => shop(category)}>
            Shop {category}
          </button>
        </div>
      </div>
    </section>
  );
}
export function Story({ shop }: { shop: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion:no-preference)", () => {
        for (const el of gsap.utils.toArray<HTMLElement>("img,h2,blockquote"))
          gsap.from(el, {
            y: 26,
            opacity: 0,
            duration: 0.7,
            scrollTrigger: { trigger: el, start: "top 95%" },
          });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <div ref={ref}>
      <section className="section promise" id="promise">
        <div>
          <small>Our promise · Proposed standards</small>
          <h2>Freshness Is Never an Afterthought.</h2>
          {[
            [
              "Sourced with care",
              "Start with traceable farms and quality checks at intake.",
            ],
            [
              "Cut to order",
              "Use clean tools and separate prep surfaces for every cut and weight.",
            ],
            [
              "Chilled & delivered",
              "Keep the cold chain intact with insulated packs and temperature checks.",
            ],
          ].map(([title, text], i) => (
            <div key={title} className="border-t py-5">
              <strong>
                0{i + 1} — {title.toUpperCase()}
              </strong>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <img
          loading="lazy"
          width={500}
          height={500}
          alt="Tying a paper parcel with twine"
          src="/11.webp"
        />
      </section>
      <section className="quotes section text-center">
        <small>Customer notes · Sample testimonials</small>
        <blockquote>
          “The nalli gave our Sunday nihari the richness I remember from home.”
        </blockquote>
        <blockquote>“I love picking just enough chicken for two.”</blockquote>
      </section>
      <section className="section text-center">
        <h2 className="text-balance">Make Every Meal Worth Remembering.</h2>
        <Shop shop={shop} />
      </section>
    </div>
  );
}
