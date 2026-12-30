import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import {
  business,
  Line,
  merge,
  money,
  products,
  weights,
} from "@/lib/products";
export default function Bag({
  lines,
  setLines,
  show,
  review,
  pin,
  shop,
}: {
  lines: Line[];
  setLines: (l: Line[]) => void;
  show: (s: string) => void;
  review: boolean;
  pin: string;
  shop: () => void;
}) {
  const subtotal = lines.reduce(
      (s, l) => s + products[l.id].prices[l.w] * l.q,
      0,
    ),
    left = business.threshold - subtotal,
    fee = left > 0 ? business.fee : 0;
  if (!lines.length)
    return (
      <>
        <p>Your bag is empty.</p>
        <button className="cta" onClick={shop}>
          Shop fresh cuts <ArrowRight />
        </button>
      </>
    );
  return (
    <>
      <div>
        {left > 0
          ? `Add ${money(left)} for free delivery`
          : "Free delivery unlocked"}
        <progress
          className="block mt-3 w-full h-1"
          max={business.threshold}
          value={subtotal}
        />
      </div>
      {lines.map((l, i) => {
        const p = products[l.id],
          without = lines.filter((_, j) => i !== j);
        return (
          <div className="flex gap-4" key={`${l.id}-${l.w}`}>
            <img className="size-20" alt="" src={`/${l.id}.webp`} />
            <div className="flex-1">
              <strong>{p.name}</strong>
              <div className="flex items-center justify-between my-2">
                {review ? (
                  `${weights[l.w]} × ${l.q}`
                ) : (
                  <select
                    aria-label={`Weight for ${p.name}`}
                    value={l.w}
                    onChange={(e) =>
                      setLines(merge(without, { ...l, w: +e.target.value }))
                    }
                  >
                    {weights.map((w, j) => (
                      <option value={j} key={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                )}
                {money(l.q * p.prices[l.w])}
              </div>
              {!review && (
                <div className="flex gap-4 items-center">
                  <button
                    aria-label="Decrease quantity"
                    onClick={() => setLines(merge(lines, { ...l, q: -1 }))}
                  >
                    <Minus size={17} />
                  </button>
                  {l.q}
                  <button
                    aria-label="Increase quantity"
                    onClick={() => setLines(merge(lines, { ...l, q: 1 }))}
                  >
                    <Plus size={17} />
                  </button>
                  <button
                    className="ml-auto"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => setLines(without)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
      <div className="mt-auto border-t pt-5">
        <p className="flex justify-between">
          Subtotal <span>{money(subtotal)}</span>
        </p>
        <p className="flex justify-between">
          Delivery {pin}
          <span>{money(fee)}</span>
        </p>
        <strong className="flex justify-between text-xl mt-3">
          Total <span>{money(subtotal + fee)}</span>
        </strong>
      </div>
      <p>
        {review
          ? "Order review only. No payments, orders or deliveries are processed."
          : "Sample pricing · Preview checkout"}
      </p>
      <button
        className="cta justify-between"
        onClick={() => show(review ? "Your bag" : "Checkout")}
      >
        {review ? "Back to bag" : "Checkout"}
        <ArrowRight />
      </button>
    </>
  );
}
