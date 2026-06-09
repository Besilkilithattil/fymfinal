import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberMeasurements } from "@/mocks/memberPortal";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function MemberMeasurements() {
  const [activeMetric, setActiveMetric] = useState<"weight" | "bodyFat" | "chest" | "waist" | "hips">("weight");
  const [showPhoto, setShowPhoto] = useState<string | null>(null);

  const current = memberMeasurements.current;
  const previous = memberMeasurements.previous;

  const metricLabels: Record<string, string> = {
    weight: "Weight (kg)",
    bodyFat: "Body Fat (%)",
    chest: "Chest (cm)",
    waist: "Waist (cm)",
    hips: "Hips (cm)",
  };

  const metricColors: Record<string, string> = {
    weight: "#D4AF37",
    bodyFat: "#DC2626",
    chest: "#2563EB",
    waist: "#16A34A",
    hips: "#7C3AED",
  };

  const chartData = memberMeasurements.history.map((h) => ({
    date: h.date.slice(5),
    weight: h.weight,
    bodyFat: h.bodyFat,
    chest: h.chest,
    waist: h.waist,
    hips: h.hips,
  }));

  const getChange = (current: number, previous: number) => {
    const diff = current - previous;
    const pct = ((diff / previous) * 100).toFixed(1);
    return { diff: diff.toFixed(1), pct, positive: diff > 0 };
  };

  return (
    <MemberLayout title="Measurements" showBack>
      <div className="p-4 space-y-4">
        {/* Current Stats */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>Current Stats</h2>
            <span className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{current.date}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Weight", value: current.weight, unit: "kg", prev: previous.weight },
              { label: "BMI", value: current.bmi, unit: "", prev: previous.bmi },
              { label: "Body Fat", value: current.bodyFat, unit: "%", prev: previous.bodyFat },
              { label: "Chest", value: current.chest, unit: "cm", prev: previous.chest },
              { label: "Waist", value: current.waist, unit: "cm", prev: previous.waist },
              { label: "Hips", value: current.hips, unit: "cm", prev: previous.hips },
            ].map((stat) => {
              const change = getChange(Number(stat.value), Number(stat.prev));
              const isGood = stat.label === "Weight" || stat.label === "Body Fat" || stat.label === "Waist" ? !change.positive : change.positive;
              return (
                <div key={stat.label} className="p-2 rounded-xl text-center" style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)" }}>
                  <p className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{stat.label}</p>
                  <p className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{stat.value}{stat.unit}</p>
                  <p className={`text-[10px] font-medium ${isGood ? "text-emerald-600" : "text-red-600"}`}>
                    {change.positive ? "+" : ""}{change.diff} {stat.unit}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Progress Chart</h3>
          </div>
          <div className="flex gap-2 mb-3 overflow-x-auto">
            {(["weight", "bodyFat", "chest", "waist", "hips"] as const).map((metric) => (
              <button
                key={metric}
                onClick={() => setActiveMetric(metric)}
                className="px-3 py-1.5 rounded-lg text-[10px] font-semibold whitespace-nowrap transition-all"
                style={{
                  background: activeMetric === metric ? metricColors[metric] + "15" : "var(--syngh-input-bg)",
                  border: activeMetric === metric ? `1px solid ${metricColors[metric]}40` : "1px solid var(--syngh-border)",
                  color: activeMetric === metric ? metricColors[metric] : "var(--syngh-text-muted)",
                }}
              >
                {metricLabels[metric]}
              </button>
            ))}
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={metricColors[activeMetric]} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={metricColors[activeMetric]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="var(--syngh-text-muted)" fontSize={10} />
                <YAxis stroke="var(--syngh-text-muted)" fontSize={10} width={30} />
                <Tooltip
                  contentStyle={{
                    background: "var(--syngh-card)",
                    border: "1px solid var(--syngh-border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={activeMetric}
                  stroke={metricColors[activeMetric]}
                  fill="url(#metricGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Progress Photos */}
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Progress Photos</h3>
          <div className="grid grid-cols-3 gap-2">
            {memberMeasurements.progressPhotos.map((photo) => (
              <button
                key={photo.id}
                onClick={() => setShowPhoto(photo.url)}
                className="relative rounded-xl overflow-hidden"
                style={{ aspectRatio: "3/4" }}
              >
                <img src={photo.url} alt={`Progress ${photo.label}`} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0 p-1.5" style={{ background: "rgba(0,0,0,0.5)" }}>
                  <p className="text-[10px] text-white font-medium">{photo.label}</p>
                  <p className="text-[9px] text-white/80">{photo.date}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* History Table */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>History</h3>
          <div className="space-y-2">
            {memberMeasurements.history.map((h) => (
              <div key={h.date} className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid var(--syngh-border)" }}>
                <span className="text-xs font-medium" style={{ color: "var(--syngh-text)" }}>{h.date}</span>
                <div className="flex gap-3">
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{h.weight}kg</span>
                  <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{h.waist}cm</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Photo Modal */}
      {showPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.8)" }}>
          <button onClick={() => setShowPhoto(null)} className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-white/20">
            <i className="ri-close-line text-white text-xl" />
          </button>
          <img src={showPhoto} alt="Progress" className="max-w-full max-h-[80vh] rounded-xl object-contain" />
        </div>
      )}
    </MemberLayout>
  );
}