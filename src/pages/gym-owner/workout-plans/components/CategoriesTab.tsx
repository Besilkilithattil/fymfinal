import { useState } from "react";
import { workoutCategories } from "@/mocks/workoutPlans";

export default function CategoriesTab() {
  const [search, setSearch] = useState("");

  const filteredCategories = workoutCategories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
              <i className="ri-search-line text-sm" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full sm:w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg hover:bg-syngh-gold/20 transition-all whitespace-nowrap">
            <i className="ri-add-line" /> Add Category
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCategories.map((c) => (
          <div key={c.id} className="bg-syngh-card border border-syngh-border rounded-lg p-5 hover:border-syngh-borderLight transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
                <i className={`${c.icon} text-syngh-gold text-lg`} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">{c.name}</h3>
                <p className="text-xs text-syngh-gold">{c.count} plans</p>
              </div>
            </div>
            <p className="text-sm text-syngh-textMuted">{c.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}