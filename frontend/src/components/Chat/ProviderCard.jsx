import { MapPin, Star, BadgeCheck } from "lucide-react";

export default function ProviderCard({ providers }) {
  if (!providers || providers.length === 0) {
    return <p className="mt-2 text-sm italic text-slate-500">No matching providers found.</p>;
  }
  return (
    <div className="mt-3 grid gap-2">
      {providers.slice(0, 5).map((p) => (
        <div key={p.id} className="rounded-lg border border-slate-200 bg-white p-3 text-slate-800">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="flex items-center gap-1 font-semibold text-slate-900">
                {p.name}
                {p.verified && <BadgeCheck className="h-4 w-4 text-emerald-600" />}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3 w-3" /> {p.area || "N/A"}
                {p.category && <span>· {p.category}</span>}
              </p>
            </div>
            {typeof p.rating === "number" && p.rating > 0 && (
              <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-amber-600">
                <Star className="h-3 w-3 fill-amber-500" /> {p.rating.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      ))}
      {providers.length > 5 && (
        <p className="text-xs text-slate-500">+ {providers.length - 5} more results</p>
      )}
    </div>
  );
}