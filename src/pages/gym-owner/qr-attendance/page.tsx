import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { accessLogs } from "@/mocks/doorAccess";

const resultStyles: Record<string, string> = {
  Granted: "bg-syngh-success/10 text-syngh-success border-syngh-success/20",
  Denied: "bg-syngh-danger/10 text-syngh-danger border-syngh-danger/20",
  "Manual Open": "bg-syngh-warning/10 text-syngh-warning border-syngh-warning/20",
};

export default function QrAttendancePage() {
  const [scannedMember, setScannedMember] = useState<typeof accessLogs[0] | null>(null);
  const [scanning, setScanning] = useState(false);
  const [recentScans, setRecentScans] = useState<typeof accessLogs[0][]>([]);

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => {
      const random = accessLogs[Math.floor(Math.random() * accessLogs.length)];
      setScannedMember(random);
      setRecentScans((prev) => [random, ...prev.slice(0, 9)]);
      setScanning(false);
    }, 1500);
  };

  const isActive = scannedMember?.result === "Granted";
  const isDenied = scannedMember?.result === "Denied";

  return (
    <GymOwnerLayout title="QR Attendance" subtitle="Scan member QR codes for access" headerActions={
      <button className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all">
        <i className="ri-qr-scan-line" /> Fullscreen
      </button>
    }>
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-syngh-card border border-syngh-border rounded-lg p-8 flex flex-col items-center justify-center min-h-[480px]">
            <div className="relative mb-8">
              <div className="w-64 h-64 lg:w-72 lg:h-72 border-2 border-syngh-gold/30 rounded-lg flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 border border-syngh-gold/20">
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-syngh-gold" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-syngh-gold" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-syngh-gold" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-syngh-gold" />
                </div>
                {scanning ? (
                  <div className="flex flex-col items-center gap-3">
                    <i className="ri-qr-scan-line text-6xl text-syngh-gold animate-pulse" />
                    <p className="text-sm text-syngh-textMuted">Scanning...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <i className="ri-qr-scan-line text-6xl text-syngh-textDark" />
                    <p className="text-sm text-syngh-textMuted">Scan member QR code</p>
                  </div>
                )}
                <div className={`absolute top-1/2 left-0 right-0 h-0.5 bg-syngh-gold/50 transition-opacity duration-300 ${scanning ? "opacity-100 animate-[scan_2s_ease-in-out_infinite]" : "opacity-0"}`} />
              </div>
            </div>
            <button onClick={handleScan} disabled={scanning} className="px-8 py-3 bg-syngh-gold text-syngh-bg font-semibold rounded-lg text-sm hover:bg-syngh-goldDark transition-colors disabled:opacity-50">
              {scanning ? "Scanning..." : "Simulate Scan"}
            </button>
            <p className="text-xs text-syngh-textDark mt-3">Point QR code at the scanner above</p>
          </div>

          <div className="space-y-4">
            <div className={`bg-syngh-card border rounded-lg p-6 transition-colors ${isActive ? "border-syngh-success/30" : isDenied ? "border-syngh-danger/30" : "border-syngh-border"}`}>
              {scannedMember ? (
                <div className="text-center space-y-4">
                  <div className={`w-20 h-20 rounded-full border-2 flex items-center justify-center mx-auto ${isActive ? "border-syngh-success bg-syngh-success/10" : isDenied ? "border-syngh-danger bg-syngh-danger/10" : "border-syngh-gold bg-syngh-gold/10"}`}>
                    <i className={`text-3xl ${isActive ? "ri-check-line text-syngh-success" : isDenied ? "ri-close-line text-syngh-danger" : "ri-user-line text-syngh-gold"}`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{scannedMember.member}</h3>
                    <p className="text-sm text-syngh-textMuted">{scannedMember.mobile}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-left">
                    <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                      <p className="text-xs text-syngh-textMuted">Plan</p>
                      <p className="text-sm font-medium text-white">{scannedMember.plan}</p>
                    </div>
                    <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                      <p className="text-xs text-syngh-textMuted">Status</p>
                      <p className="text-sm font-medium text-white">{scannedMember.status}</p>
                    </div>
                    <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                      <p className="text-xs text-syngh-textMuted">Device</p>
                      <p className="text-sm font-medium text-white">{scannedMember.device}</p>
                    </div>
                    <div className="bg-syngh-bg border border-syngh-border rounded-lg p-3">
                      <p className="text-xs text-syngh-textMuted">Time</p>
                      <p className="text-sm font-medium text-syngh-gold">{scannedMember.entryTime}</p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium border ${resultStyles[scannedMember.result]}`}>
                    {scannedMember.result}
                  </span>
                  {scannedMember.reason && (
                    <p className="text-xs text-syngh-danger">{scannedMember.reason}</p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <i className="ri-qr-scan-line text-4xl text-syngh-textDark mb-3" />
                  <p className="text-sm text-syngh-textMuted">No scan yet</p>
                  <p className="text-xs text-syngh-textDark mt-1">Scan a member QR code to see details</p>
                </div>
              )}
            </div>

            <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Recent Scans</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {recentScans.length === 0 ? (
                  <p className="text-xs text-syngh-textDark text-center py-4">No scans yet</p>
                ) : (
                  recentScans.map((scan, idx) => (
                    <div key={idx} className="flex items-center gap-3 py-2 border-b border-syngh-border/50 last:border-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${scan.result === "Granted" ? "bg-syngh-success/10" : "bg-syngh-danger/10"}`}>
                        <i className={`text-sm ${scan.result === "Granted" ? "ri-check-line text-syngh-success" : "ri-close-line text-syngh-danger"}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{scan.member}</p>
                        <p className="text-xs text-syngh-textMuted">{scan.entryTime}</p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${resultStyles[scan.result]}`}>{scan.result}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </GymOwnerLayout>
  );
}