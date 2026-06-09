import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { doorAccessDevices, accessLogs, doorAccessStats } from "@/mocks/doorAccess";

const deviceTypeIcons: Record<string, string> = {
  "Door Controller": "ri-door-lock-line",
  "Biometric Device": "ri-fingerprint-line",
  "QR Scanner": "ri-qr-scan-line",
  "RFID Reader": "ri-signal-tower-line",
  "Kiosk Terminal": "ri-computer-line",
};

const statusStyles: Record<string, string> = {
  Online: "bg-syngh-success/10 text-syngh-success border-syngh-success/20",
  Offline: "bg-syngh-danger/10 text-syngh-danger border-syngh-danger/20",
  Warning: "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20",
};

const resultStyles: Record<string, string> = {
  Granted: "bg-syngh-success/10 text-syngh-success",
  Denied: "bg-syngh-danger/10 text-syngh-danger",
  "Manual Open": "bg-syngh-warning/10 text-syngh-warning",
};

export default function DoorAccessPage() {
  const [activeTab, setActiveTab] = useState("devices");
  const [search, setSearch] = useState("");
  const [deviceFilter, setDeviceFilter] = useState("All");
  const [resultFilter, setResultFilter] = useState("All");
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<typeof doorAccessDevices[0] | null>(null);

  const filteredDevices = doorAccessDevices.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.location.toLowerCase().includes(search.toLowerCase()) ||
    d.ipAddress.includes(search)
  ).filter((d) => deviceFilter === "All" || d.status === deviceFilter);

  const filteredLogs = accessLogs.filter((l) =>
    resultFilter === "All" || l.result === resultFilter
  );

  return (
    <GymOwnerLayout title="Door Access" subtitle="Manage devices and access control" headerActions={
      <button onClick={() => { setSelectedDevice(null); setShowDeviceModal(true); }} className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all">
        <i className="ri-add-line" /> Add Device
      </button>
    }>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          <DashboardCard title="Connected Devices" value={doorAccessStats.connectedDevices} icon="ri-computer-line" color="info" />
          <DashboardCard title="Doors Online" value={doorAccessStats.doorsOnline} icon="ri-wifi-line" color="success" />
          <DashboardCard title="Access Granted Today" value={doorAccessStats.accessGrantedToday} icon="ri-check-line" color="success" />
          <DashboardCard title="Access Denied Today" value={doorAccessStats.accessDeniedToday} icon="ri-close-line" color="danger" />
          <DashboardCard title="Expired Attempts" value={doorAccessStats.expiredAttempts} icon="ri-error-warning-line" color="warning" />
          <DashboardCard title="Device Errors" value={doorAccessStats.deviceErrors} icon="ri-error-warning-line" color="danger" />
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
          <div className="flex items-center gap-4 px-4 py-3 border-b border-syngh-border">
            <button onClick={() => setActiveTab("devices")} className={`text-sm px-3 py-1.5 rounded-lg transition-all ${activeTab === "devices" ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" : "text-syngh-textMuted hover:text-syngh-text"}`}>Devices</button>
            <button onClick={() => setActiveTab("logs")} className={`text-sm px-3 py-1.5 rounded-lg transition-all ${activeTab === "logs" ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" : "text-syngh-textMuted hover:text-syngh-text"}`}>Access Logs</button>
          </div>

          <div className="px-4 py-3 border-b border-syngh-border flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
                <i className="ri-search-line text-sm" />
              </span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={activeTab === "devices" ? "Search devices..." : "Search logs..."} className="w-full pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textDark" />
            </div>
            <select value={activeTab === "devices" ? deviceFilter : resultFilter} onChange={(e) => activeTab === "devices" ? setDeviceFilter(e.target.value) : setResultFilter(e.target.value)} className="px-3 py-2 syngh-input-3d text-sm">
              <option value="All">All {activeTab === "devices" ? "Statuses" : "Results"}</option>
              {activeTab === "devices" ? (
                <>
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Warning">Warning</option>
                </>
              ) : (
                <>
                  <option value="Granted">Granted</option>
                  <option value="Denied">Denied</option>
                  <option value="Manual Open">Manual Open</option>
                </>
              )}
            </select>
          </div>

          {activeTab === "devices" && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Device</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Location</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Type</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">IP Address</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Last Sync</th>
                    <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {filteredDevices.map((d) => (
                    <tr key={d.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
                            <i className={`${deviceTypeIcons[d.type] || "ri-device-line"} text-syngh-gold text-sm`} />
                          </div>
                          <p className="text-sm font-medium text-white whitespace-nowrap">{d.name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{d.location}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textDark whitespace-nowrap">{d.type}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-gold font-mono whitespace-nowrap">{d.ipAddress}</span></td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap border ${statusStyles[d.status]}`}>{d.status}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{d.lastSync}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-success text-xs transition-colors" title="Open Door">
                            <i className="ri-lock-unlock-line" />
                          </button>
                          <button className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-danger text-xs transition-colors" title="Lock Door">
                            <i className="ri-lock-line" />
                          </button>
                          <button className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold text-xs transition-colors" title="Sync">
                            <i className="ri-refresh-line" />
                          </button>
                          <button className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold text-xs transition-colors" title="Reboot">
                            <i className="ri-restart-line" />
                          </button>
                          <button className="w-7 h-7 flex items-center justify-center rounded bg-syngh-bg border border-syngh-border text-syngh-textMuted hover:text-syngh-gold text-xs transition-colors" title="View Logs">
                            <i className="ri-file-list-3-line" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "logs" && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Member</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Mobile</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Plan</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Device</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Entry Time</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Result</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {filteredLogs.map((l) => (
                    <tr key={l.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><p className="text-sm font-medium text-white whitespace-nowrap">{l.member}</p></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{l.mobile}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-textMuted whitespace-nowrap">{l.plan}</span></td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${l.status === "active" ? "bg-syngh-success/10 text-syngh-success" : l.status === "expiring" ? "bg-syngh-warning/10 text-syngh-warning" : "bg-syngh-danger/10 text-syngh-danger"}`}>{l.status || "-"}</span>
                      </td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{l.device}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-gold whitespace-nowrap">{l.entryTime}</span></td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${resultStyles[l.result]}`}>{l.result}</span></td>
                      <td className="px-4 py-3"><span className="text-xs text-syngh-danger whitespace-nowrap">{l.reason || "-"}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showDeviceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto" onClick={() => setShowDeviceModal(false)}>
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">{selectedDevice ? "Edit Device" : "Add Device"}</h2>
              <button onClick={() => setShowDeviceModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-6 grid grid-cols-1 gap-4">
              <div><label className="block text-sm text-syngh-textMuted mb-2">Device Name</label><input type="text" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" placeholder="Device name" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm text-syngh-textMuted mb-2">Type</label>
                  <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                    <option>Door Controller</option>
                    <option>Biometric Device</option>
                    <option>QR Scanner</option>
                    <option>RFID Reader</option>
                    <option>Kiosk Terminal</option>
                  </select>
                </div>
                <div><label className="block text-sm text-syngh-textMuted mb-2">Location</label><input type="text" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" placeholder="Location" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm text-syngh-textMuted mb-2">IP Address</label><input type="text" className="w-full px-4 py-2.5 syngh-input-3d text-sm placeholder-syngh-textDark" placeholder="192.168.1.XXX" /></div>
                <div><label className="block text-sm text-syngh-textMuted mb-2">Status</label>
                  <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                    <option>Online</option>
                    <option>Offline</option>
                    <option>Warning</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowDeviceModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold">Cancel</button>
              <button onClick={() => setShowDeviceModal(false)} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark">Save</button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}