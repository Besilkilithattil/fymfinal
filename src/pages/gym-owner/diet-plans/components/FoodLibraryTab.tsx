import { useState } from "react";
import { foodLibrary } from "@/mocks/dietPlans";

const categoryColors: Record<string, string> = {
  Protein: "bg-red-500/10 text-red-500",
  Dairy: "bg-syngh-info/10 text-syngh-info",
  Grains: "bg-syngh-warning/10 text-syngh-warning",
  Vegetables: "bg-syngh-success/10 text-syngh-success",
  Fruits: "bg-orange-500/10 text-orange-500",
  Nuts: "bg-amber-600/10 text-amber-600",
  Fats: "bg-syngh-gold/10 text-syngh-gold",
  Supplements: "bg-syngh-info/10 text-syngh-info",
};

export default function FoodLibraryTab({ onAddFood }: { onAddFood?: () => void }) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTag, setSelectedTag] = useState("All");

  const allTags = Array.from(new Set(foodLibrary.flatMap((f) => f.dietaryTags)));
  const categories = ["All", ...Array.from(new Set(foodLibrary.map((f) => f.category)))];

  const filtered = foodLibrary.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || f.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || f.category === selectedCategory;
    const matchesTag = selectedTag === "All" || f.dietaryTags.includes(selectedTag);
    return matchesSearch && matchesCategory && matchesTag;
  });

  return (
    <div className="space-y-4">
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search food items..." className="pl-9 pr-4 py-2 syngh-input-3d text-sm w-full sm:w-60" />
            </div>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={selectedTag} onChange={(e) => setSelectedTag(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              <option value="All">All Tags</option>
              {allTags.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <button onClick={onAddFood} className="flex items-center gap-2 px-3 py-2 text-sm bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg hover:bg-syngh-gold/20 transition-all whitespace-nowrap">
            <i className="ri-add-line" /> Add Food
          </button>
        </div>
      </div>

      <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-syngh-border">
              {["Food Name", "Category", "Serving", "Calories", "Protein", "Carbs", "Fats", "Dietary Tags", "Notes"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-syngh-textMuted whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-syngh-border">
            {filtered.map((f) => (
              <tr key={f.id} className="hover:bg-syngh-bg/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-syngh-text">{f.name}</p>
                  <p className="text-xs text-syngh-textMuted">{f.commonUses}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${categoryColors[f.category] || "bg-syngh-info/10 text-syngh-info"}`}>
                    {f.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-syngh-textMuted whitespace-nowrap">{f.servingSize}</td>
                <td className="px-4 py-3">
                  <span className="text-sm font-medium text-syngh-gold">{f.calories}</span>
                </td>
                <td className="px-4 py-3 text-sm text-syngh-text">{f.protein}g</td>
                <td className="px-4 py-3 text-sm text-syngh-text">{f.carbs}g</td>
                <td className="px-4 py-3 text-sm text-syngh-text">{f.fats}g</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {f.dietaryTags.slice(0, 3).map((tag) => (
                      <span key={tag} className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-syngh-bg border border-syngh-border text-syngh-textMuted whitespace-nowrap">
                        {tag}
                      </span>
                    ))}
                    {f.dietaryTags.length > 3 && (
                      <span className="text-xs text-syngh-textMuted">+{f.dietaryTags.length - 3}</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-syngh-textMuted">{f.notes}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-syngh-textMuted">
            <i className="ri-restaurant-line text-4xl mb-3 block" />
            <p className="text-sm">No food items found</p>
          </div>
        )}
      </div>
    </div>
  );
}