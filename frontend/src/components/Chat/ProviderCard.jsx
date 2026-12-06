import { MapPin, Star } from "lucide-react";

export default function ProviderCard({ providers }) {
  if (!providers || providers.length === 0) {
    return (
      <div className="mt-2 text-sm text-gray-500 italic">
        No providers found for that search.
      </div>
    );
  }
  return (
    <div className="mt-3 grid gap-2">
      {providers.slice(0, 5).map((p) => (
        <div
          key={p.id}
          className="border rounded-lg p-3 bg-white text-gray-800 text-sm"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold">{p.name}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3" /> {p.area || "Area N/A"}
                {p.category && <span className="ml-2">· {p.category}</span>}
              </p>
            </div>
            {typeof p.rating === "number" && (
              <span className="flex items-center gap-1 text-yellow-600 text-xs">
                <Star className="w-3 h-3 fill-yellow-500" />
                {p.rating.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      ))}
      {providers.length > 5 && (
        <p className="text-xs text-gray-500">
          …and {providers.length - 5} more providers
        </p>
      )}
    </div>
  );
}