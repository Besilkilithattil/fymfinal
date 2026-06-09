import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { biometricDevices, biometricEnrollments } from "@/mocks/doorAccess";

const statusStyles: Record<string, string> = {
  Active: "bg-syngh-success/10 text-syngh-success",
  Inactive: "bg-syngh-danger/10 text-syngh-danger",
  Pending: "bg-syngh-warning/10 text-syngh-warning",
};

const syncStyles: Record<string, string> = {
  Synced: "bg-syngh-success/10 text-syngh-success",
  Pending: "bg-syngh-warning/10 text-syngh-warning",
  Error: "bg-syngh-danger/10 text-syngh-danger",
};

export default function BiometricPage() {
  const [activeTab, setActiveTab] = useState("devices");
  const [search, setSearch] = useState("");
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollType, setEnrollType] = useState("Fingerprint");

  const filteredEnrollments = biometricEnrollments.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.mobile.includes(search) ||
    e.type.toLowerCase().includes(search.toLowerCase())
  );

  const totalFingerprints = biometricDevices.reduce((s, d) => s + d.fingerprints, 0);
  const totalRFIDs = biometricDevices.reduce((s, d) => s + d.rfids, 0);
  const totalPending = biometricDevices.reduce((s, d) => s + d.pendingSync, 0);

  return (
    <GymOwnerLayout title="Biometric" subtitle="Fingerprint, face and RFID enrollment" headerActions={
      <button onClick={() => setShowEnrollModal(true)} className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all">
        <i className="ri-fingerprint-line" /> Enroll
      </button>
    }>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard title="Devices Online" value={biometricDevices.filter(d => d.status === "Online").length} icon="ri-wifi-line" color="success" />
          <DashboardCard title="Fingerprints" value={totalFingerprints} icon="ri-fingerprint-line" color="gold" />
          <DashboardCard title="RFID Cards" value={totalRFIDs} icon="ri-signal-tower-line" color="warning" />
          <DashboardCard title="Pending Sync" value={totalPending} icon="ri-refresh-line" color="info" />
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
          <div className="flex items-center gap-4 px-4 py-3 border-b border-syngh-border">
            <button onClick={() => setActiveTab("devices")} className={`text-sm px-3 py-1.5 rounded-lg transition-all ${activeTab === "devices" ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" : "text-syngh-textMuted hover:text-syngh-text"}`}>Devices</button>
            <button onClick={() => setActiveTab("enrollments")} className={`text-sm px-3 py-1.5 rounded-lg transition-all ${activeTab === "enrollments" ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" : "text-syngh-textMuted hover:text-syngh-text"}`}>Enrollments</button>
          </div>

          <div className="px-4 py-3 border-b border-syngh-border">
            <div className="relative w-full sm:w-64">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={activeTab === "devices" ? "Search devices..." : "Search enrollments..."} className="w-full pl-9 pr-4 py-2 syngh-input-3d text-sm" />
            </div>
          </div>

          {activeTab === "devices" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4">
              {biometricDevices.map((d) => (
                <div key={d.id} className="bg-syngh-bg border border-syngh-border rounded-lg p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
                        <i className="ri-fingerprint-line text-syngh-gold text-lg" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">{d.name}</h3>
                        <p className="text-xs text-syngh-textMuted">{d.location}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${statusStyles[d.status]}`}>{d.status}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-xs text-syngh-textMuted">Fingerprints</span><span className="text-sm font-medium text-white">{d.fingerprints}</span></div>
                    <div className="flex justify-between"><span className="text-xs text-syngh-textMuted">RFID Cards</span><span className="text-sm font-medium text-white">{d.rfids}</span></div>
                    <div className="flex justify-between"><span className="text-xs text-syngh-textMuted">Faces</span><span className="text-sm font-medium text-white">{d.faces}</span></div>
                    <div className="flex justify-between"><span className="text-xs text-syngh-textMuted">Last Sync</span><span className="text-xs text-syngh-gold">{d.lastSync}</span></div>
                    <div className="flex justify-between"><span className="text-xs text-syngh-textMuted">Sync Status</span><span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${syncStyles[d.syncStatus]}`}>{d.syncStatus}</span></div>
                    <div className="flex justify-between"><span className="text-xs text-syngh-textMuted">Pending</span><span className={`text-sm font-medium ${d.pendingSync > 0 ? "text-syngh-warning" : "text-syngh-success"}`}>{d.pendingSync}</span></div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button className="flex-1 py-2 text-xs font-medium rounded-lg border border-syngh-gold/20 bg-syngh-gold/10 text-syngh-gold hover:bg-syngh-gold/20 transition-colors">
                      <i className="ri-refresh-line mr-1" /> Sync
                    </button>
                    <button className="flex-1 py-2 text-xs font-medium rounded-lg border border-syngh-border bg-syngh-bg text-syngh-textMuted hover:text-syngh-text transition-colors">
                      <i className="ri-file-list-3-line mr-1" /> Logs
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "enrollments" && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Member</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Mobile</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Type</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Device</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Template ID</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Enrolled Date</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                    <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {filteredEnrollments.map((e) => (
                    <tr key={e.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><p className="text-sm font-medium text-white whitespace-nowrap">{e.name}</p></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{e.mobile}</span></td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-xs text-syngh-gold">
                          <i className={e.type === "Fingerprint" ? "ri-fingerprint-line" : e.type === "Face" ? "ri-user-smile-line" : "ri-signal-tower-line"} />
                          {e.type}
                        </span>
                      </td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{e.device}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{e.templateId}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{e.enrolledDate}</span></td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyles[e.status]}`}>{e.status}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold text-xs transition-colors" title="Sync">
                            <i className="ri-refresh-line" />
                          </button>
                          <button className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-danger text-xs transition-colors" title="Delete">
                            <i className="ri-delete-bin-line" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showEnrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto" onClick={() => setShowEnrollModal(false)}>
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Enroll Biometric</h2>
              <button onClick={() => setShowEnrollModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Enroll Type</label>
                <div className="flex gap-2">
                  {["Fingerprint", "Face", "RFID"].map((t) => (
                    <button key={t} onClick={() => setEnrollType(t)} className={`flex-1 py-3 text-sm rounded-lg border transition-all ${enrollType === t ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20" : "bg-syngh-bg text-syngh-textMuted border-syngh-border hover:text-syngh-text"}`}>
                      <i className={t === "Fingerprint" ? "ri-fingerprint-line" : t === "Face" ? "ri-user-smile-line" : "ri-signal-tower-line"} className="mr-1" />
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Select Member</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>Select member...</option>
                  <option>John Michael Santos</option>
                  <option>Maria Clara Reyes</option>
                  <option>Carlos Antonio Cruz</option>
                  <option>Patrick Dela Cruz</option>
                  <option>Diana Santos</option>
                  <option>Marcus Lim</option>
                  <option>Monica Fernandez</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Device</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>Biometric #1 - Main Entrance</option>
                  <option>Biometric #2 - Back Door</option>
                  <option>Biometric #3 - Staff Room</option>
                  <option>RFID Reader #1 - Main Entrance</option>
                  <option>RFID Reader #2 - Back Door</option>
                </select>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4 text-center">
                <i className="ri-fingerprint-line text-4xl text-syngh-gold mb-2" />
                <p className="text-sm text-syngh-textMuted">Place {enrollType.toLowerCase()} on the device to begin enrollment</p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowEnrollModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold">Cancel</button>
              <button onClick={() => setShowEnrollModal(false)} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark">Enroll Now</button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}