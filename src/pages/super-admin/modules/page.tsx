import { useState } from "react";
import SuperAdminLayout from "@/components/feature/SuperAdminLayout";
import { gymsData, allModules } from "@/mocks/superAdminExtended";

export default function ModulesPage() {
  const [search, setSearch] = useState("");
  const [moduleStates, setModuleStates] = useState<Record<number, Record<string, boolean>>>(
    () => {
      const initial: Record<number, Record<string, boolean>> = {};
      gymsData.forEach((gym) => {
        initial[gym.id] = {};
        allModules.forEach((mod) => {
          initial[gym.id][mod] = gym.modules.includes(mod);
        });
      });
      return initial;
    }
  );

  const toggleModule = (gymId: number, module: string) => {
    setModuleStates((prev) => ({
      ...prev,
      [gymId]: {
        ...prev[gymId],
        [module]: !prev[gymId][module],
      },
    }));
  };

  const filteredGyms = gymsData.filter(
    (gym) =>
      gym.name.toLowerCase().includes(search.toLowerCase()) ||
      gym.owner.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SuperAdminLayout
      title="Modules Control"
      subtitle="Enable or disable modules per gym"
    >
      <div className="space-y-6">
        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative w-full sm:w-72">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search gyms..."
                className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark w-full"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-syngh-textMuted">
              <span className="w-3 h-3 rounded-full bg-syngh-success" />
              Enabled
              <span className="w-3 h-3 rounded-full bg-syngh-textDark ml-2" />
              Disabled
            </div>
          </div>
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                <tr>
                  <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3 sticky left-0 bg-syngh-bg/50 z-10">
                    Gym
                  </th>
                  {allModules.map((mod) => (
                    <th
                      key={mod}
                      className="text-center text-xs font-medium text-syngh-textMuted px-2 py-3 whitespace-nowrap"
                    >
                      {mod}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-syngh-border">
                {filteredGyms.map((gym) => (
                  <tr key={gym.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                    <td className="px-4 py-3 sticky left-0 bg-syngh-card z-10">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
                          <i className="ri-building-line text-syngh-gold text-xs" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white whitespace-nowrap">{gym.name}</p>
                          <p className="text-xs text-syngh-textDark">{gym.plan}</p>
                        </div>
                      </div>
                    </td>
                    {allModules.map((mod) => {
                      const enabled = moduleStates[gym.id]?.[mod] ?? false;
                      return (
                        <td key={mod} className="px-2 py-3 text-center">
                          <button
                            onClick={() => toggleModule(gym.id, mod)}
                            className={`w-10 h-5 rounded-full relative transition-colors duration-200 ${
                              enabled ? "bg-syngh-success" : "bg-syngh-textDark/30"
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                                enabled ? "translate-x-5" : "translate-x-0.5"
                              }`}
                            />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredGyms.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-sm text-syngh-textMuted">No gyms found.</p>
            </div>
          )}
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Module Descriptions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {allModules.map((mod) => (
              <div key={mod} className="flex items-center gap-3 px-3 py-2 bg-syngh-bg rounded-lg border border-syngh-border">
                <div className="w-7 h-7 flex items-center justify-center rounded bg-syngh-gold/10 text-syngh-gold">
                  <i className="ri-apps-line text-xs" />
                </div>
                <span className="text-sm text-syngh-text">{mod}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
}