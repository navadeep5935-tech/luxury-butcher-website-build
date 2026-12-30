"use client";
import { useState, useEffect, useRef } from "react";
import {
  ChevronDown,
  MapPin,
  Search,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  Plus,
} from "lucide-react";
import {
  business,
  categories,
  weights,
  products,
  Product,
  Line,
  merge,
  money,
  info,
} from "@/lib/products";
import { Hero, Guide, Story, Brand } from "@/components/editorial";
import Bag from "@/components/bag";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/motion";
function Card({ p, add }: { p: Product; add: (line: Line) => void }) {
  const [w, set] = useState(1);
  return (
    <article>
      <div className="overflow-hidden">
        <img
          src={`/${p.id}.webp`}
          loading="lazy"
          alt={p.name}
          width={500}
          height={500}
        />
      </div>
      <small>{p.type}</small>
      <h3>{p.name}</h3>
      <p>{p.description}</p>
      <div className="flex my-4">
        {weights.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === w}
            className="option flex-1"
            onClick={() => set(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <button
        className="cta w-full justify-between"
        onClick={() => add({ id: p.id, w, q: 1 })}
      >
        <span>{money(p.prices[w])}</span>Add to cart <Plus size={16} />
      </button>
    </article>
  );
}
export default function Page() {
  const [cat, filter] = useState(categories[0]),
    [query, search] = useState(""),
    [pin, setPin] = useState(""),
    [panel, show] = useState(""),
    [lines, setLines] = useState<Line[]>([]),
    [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    shop = useRef<HTMLElement>(null);
  const count = lines.reduce((a, l) => a + l.q, 0);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("kasaab-v1") || "[]");
      if (Array.isArray(saved))
        setLines(
          saved.filter(
            (l) =>
              l &&
              Number.isInteger(l.id) &&
              products[l.id] &&
              Number.isInteger(l.w) &&
              weights[l.w] &&
              Number.isSafeInteger(l.q) &&
              l.q > 0,
          ),
        );
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("kasaab-v1", JSON.stringify(lines));
      } catch {}
  }, [ready, lines]);
  useEffect(() => {
    const d = dialog.current!;
    if (panel) {
      d.showModal();
      d.querySelector("input")?.focus();
    } else d.close();
  }, [panel]);
  function go(c = categories[0], q = "") {
    filter(c);
    search(q);
    show("");
    requestAnimationFrame(() => shop.current?.scrollIntoView());
  }
  const matches = products.filter(
    (p) =>
      (cat === categories[0] || p.category === cat) &&
      `${p.category} ${p.name} ${p.type} ${p.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  useGSAP(
    () => {
      ScrollTrigger.refresh();
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("article", {
          y: 22,
          opacity: 0,
          duration: 0.45,
          stagger: 0.045,
          scrollTrigger: { trigger: shop.current, start: "top 95%" },
        });
      });
      return () => mm.revert();
    },
    { scope: shop, dependencies: [cat, query], revertOnUpdate: true },
  );
  const links = categories.map((c, i) => (
    <button key={c} onClick={() => go(c)}>
      {i ? c : "Shop"}
    </button>
  ));
  const location = (
    <button className="location" onClick={() => show("Delivery pincode")}>
      <MapPin size={18} />
      {pin || "Set pincode"}
      <ChevronDown size={14} />
    </button>
  );
  return (
    <>
      <header data-ready={ready}>
        <button
          className="lg:hidden"
          aria-label="Menu"
          onClick={() => show("Menu")}
        >
          <Menu />
        </button>
        <Brand />
        <nav>{links}</nav>
        <div className="tools">
          {location}
          <button aria-label="Search" onClick={() => show("Search")}>
            <Search />
          </button>
          <button
            aria-label={`Shopping bag, ${count} items`}
            onClick={() => show("Your bag")}
            className="relative"
          >
            <ShoppingBag />
            <b>{count}</b>
          </button>
        </div>
      </header>
      <main>
        <Hero shop={() => go()} />
        <section id="shop" ref={shop} className="section">
          <small>THE BUTCHER’S COUNTER</small>
          <h2>Fresh Cuts</h2>
          <p>Preview catalogue · Sample prices</p>
          <div className="flex flex-wrap my-7">
            {categories.map((c) => (
              <button
                className="option"
                key={c}
                aria-pressed={c === cat && !query}
                onClick={() => {
                  filter(c);
                  search("");
                }}
              >
                {c}
              </button>
            ))}
          </div>
          {query && (
            <button
              className="flex items-center mb-5"
              onClick={() => search("")}
            >
              Results for “{query}” <X />
            </button>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
            {matches.map((p) => (
              <Card
                key={p.id}
                p={p}
                add={(l) => {
                  setLines((old) => merge(old, l));
                  show("Your bag");
                }}
              />
            ))}
          </div>
          {!matches.length && <p>No matching cuts. Try chicken or mutton.</p>}
        </section>
        <Guide shop={go} />
        <Story shop={() => go()} />
      </main>
      <footer>
        <div>
          <Brand />
          <p>Chicken & mutton for Indian kitchens.</p>
          {business.email && (
            <a href={`mailto:${business.email}`}>{business.email}</a>
          )}
          {business.instagram && <a href={business.instagram}>Instagram</a>}
          {business.facebook && <a href={business.facebook}>Facebook</a>}
        </div>
        <div>{links}</div>
        <div>
          {Object.keys(info).map((k) => (
            <button key={k} onClick={() => show(k)}>
              {k}
            </button>
          ))}
        </div>
      </footer>
      <dialog
        ref={dialog}
        aria-label={panel || "Menu"}
        onCancel={() => show("")}
        onClick={(e) => {
          if (e.target === e.currentTarget) show("");
        }}
      >
        <div className="drawer">
          <div className="flex items-center justify-between">
            <h3>{panel}</h3>
            <button aria-label="Close" onClick={() => show("")}>
              <X />
            </button>
          </div>
          {panel === "Menu" ? (
            <>
              {location}
              {links}
            </>
          ) : panel === "Search" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                go(
                  categories[0],
                  String(new FormData(e.currentTarget).get("q")).trim(),
                );
              }}
            >
              <input
                name="q"
                aria-label="Search cuts"
                placeholder="Search chicken, nalli, biryani…"
                defaultValue={query}
              />
              <button className="cta">
                Search <ArrowRight />
              </button>
            </form>
          ) : panel === "Delivery pincode" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPin(String(new FormData(e.currentTarget).get("pin")));
                show("");
              }}
            >
              <p>{info.Delivery}</p>
              <input
                required
                name="pin"
                aria-label="Six-digit pincode"
                placeholder="Six-digit pincode"
                defaultValue={pin}
                inputMode="numeric"
                pattern="[1-9][0-9]{5}"
                maxLength={6}
              />
              <button className="cta">Set pincode</button>
            </form>
          ) : panel === "Your bag" || panel === "Checkout" ? (
            <Bag
              {...{ lines, setLines, show, pin }}
              review={panel === "Checkout"}
              shop={() => go()}
            />
          ) : (
            <p>{info[panel as keyof typeof info]}</p>
          )}
        </div>
      </dialog>
    </>
  );
}
