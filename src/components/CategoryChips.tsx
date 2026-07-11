"use client";

export default function CategoryChips({
  categories,
  active,
  onChange,
}: {
  categories: string[];
  active: string;
  onChange: (value: string) => void;
}) {
  const all = ["All", ...categories];

  return (
    <div className="flex overflow-x-auto no-scrollbar gap-sm px-margin-mobile py-sm max-w-content mx-auto">
      {all.map((cat) => {
        const isActive = cat === active;
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className={`px-md py-xs rounded-full text-label-md whitespace-nowrap transition-colors active:scale-95 ${
              isActive
                ? "bg-primary text-on-primary"
                : "bg-surface-container-high text-secondary hover:bg-surface-variant"
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
