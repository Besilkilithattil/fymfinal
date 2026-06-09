/* ======================== SPARKLINE ======================== */
function Sparkline({ data, color = "#D4AF37" }: { data: number[]; color?: string }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 28;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  }).join(" ");
  const lastX = w;
  const lastY = h - ((data[data.length - 1] - min) / range) * (h - 4) - 2;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" points={points} />
      <circle cx={lastX} cy={lastY} r={3} fill={color} />
    </svg>
  );
}

/* ======================== KPI CARD ======================== */
interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color?: string;
  trend?: { value: number; positive: boolean };
  sparkline?: number[];
  sparklineColor?: string;
  onClick?: () => void;
}

export function KpiCard({ title, value, subtitle, icon, color = "gold", trend, sparkline, sparklineColor, onClick }: KpiCardProps) {
  const clickable = !!onClick;
  const Wrapper = clickable ? "button" : "div";
  return (
    <Wrapper
      onClick={onClick}
      className={`syngh-kpi-premium ${color} ${clickable ? "cursor-pointer transition-transform duration-200 hover:translate-y-[-2px]" : ""}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`icon-box ${color}`}>
          <i className={`${icon} text-base`} />
        </div>
        {sparkline && sparkline.length > 1 && (
          <Sparkline data={sparkline} color={sparklineColor || (color === "gold" ? "#D4AF37" : color === "success" ? "#16A34A" : color === "warning" ? "#F59E0B" : color === "danger" ? "#EF4444" : "#3B82F6")} />
        )}
      </div>
      <div className="flex items-end gap-2 mb-1">
        <h3 className="text-2xl font-bold" style={{ color: "var(--syngh-text)" }}>{value}</h3>
        {trend && (
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full mb-0.5"
            style={{
              background: trend.positive ? "rgba(22,163,74,0.1)" : "rgba(220,38,38,0.1)",
              color: trend.positive ? "#16A34A" : "#DC2626",
            }}
          >
            {trend.positive ? "+" : ""}{trend.value}%
          </span>
        )}
      </div>
      <p className="text-sm font-medium" style={{ color: "var(--syngh-text-muted)" }}>{title}</p>
      {subtitle && <p className="text-xs mt-1" style={{ color: "var(--syngh-text-dark)" }}>{subtitle}</p>}
    </Wrapper>
  );
}

/* ======================== DASHBOARD CARD ======================== */
interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color?: string;
  trend?: { value: number; positive: boolean };
}

export function DashboardCard({ title, value, subtitle, icon, color = "gold", trend }: DashboardCardProps) {
  return (
    <div className={`syngh-kpi-premium ${color}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`icon-box ${color}`}>
          <i className={`${icon} text-base`} />
        </div>
        {trend && (
          <span
            className="text-xs font-semibold px-2 py-1 rounded-full"
            style={{
              background: trend.positive ? "rgba(22,163,74,0.1)" : "rgba(220,38,38,0.1)",
              color: trend.positive ? "#16A34A" : "#DC2626",
            }}
          >
            {trend.positive ? "+" : ""}{trend.value}%
          </span>
        )}
      </div>
      <h3 className="text-2xl font-bold mb-1" style={{ color: "var(--syngh-text)" }}>{value}</h3>
      <p className="text-sm font-medium" style={{ color: "var(--syngh-text-muted)" }}>{title}</p>
      {subtitle && <p className="text-xs mt-1" style={{ color: "var(--syngh-text-dark)" }}>{subtitle}</p>}
    </div>
  );
}

/* ======================== QUICK ACTION BUTTON ======================== */
interface QuickActionProps {
  icon: string;
  label: string;
  color?: string;
  onClick?: () => void;
}

export function QuickActionButton({ icon, label, color = "gold", onClick }: QuickActionProps) {
  const colorMap: Record<string, string> = {
    gold: "gold",
    success: "success",
    warning: "danger",
    danger: "danger",
    info: "info",
  };
  const mapped = colorMap[color] || color;
  return (
    <button
      onClick={onClick}
      className={`syngh-pill ${mapped}`}
    >
      <span className="w-4 h-4 flex items-center justify-center">
        <i className={`${icon} text-sm`} />
      </span>
      {label}
    </button>
  );
}

/* ======================== SECTION HEADER ======================== */
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: { label: string; onClick: () => void };
}

export function SectionHeader({ title, subtitle, action }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="syngh-section-title">
        <div className="accent-line" />
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className="syngh-view-all"
        >
          {action.label}
          <i className="ri-arrow-right-line" />
        </button>
      )}
    </div>
  );
}

/* ======================== GLASS PANEL ======================== */
interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export function GlassPanel({ children, className = "", title }: GlassPanelProps) {
  return (
    <div className={`syngh-glass rounded-2xl overflow-hidden ${className}`}>
      {title && (
        <div className="px-5 py-4" style={{ borderBottom: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>{title}</h3>
        </div>
      )}
      {children}
    </div>
  );
}

/* ======================== BENTO GRID ======================== */
interface BentoGridProps { children: React.ReactNode; className?: string; }

export function BentoGrid({ children, className = "" }: BentoGridProps) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 auto-rows-min ${className}`}>
      {children}
    </div>
  );
}

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  hover?: boolean;
}

export function BentoCard({ children, className = "", hover = true }: BentoCardProps) {
  return (
    <div className={`${hover ? "syngh-card-elevated" : "syngh-card"} ${className}`}>
      {children}
    </div>
  );
}

/* ======================== MINI CHARTS ======================== */
export function MiniAreaChart({ data, color = "#D4AF37" }: { data: number[]; color?: string }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 100; const h = 40;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  });
  const linePoints = points.map(p => p).join(" ");
  const areaPoints = `${points[0].split(",")[0]},${h} ${linePoints} ${w},${h}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polygon points={areaPoints} fill={color} opacity={0.12} />
      <polyline fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" points={linePoints} />
    </svg>
  );
}

export function MiniBarChart({ data, color = "#D4AF37" }: { data: number[]; color?: string }) {
  const max = Math.max(...data);
  return (
    <div className="flex items-end gap-1 h-10">
      {data.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-sm transition-all"
          style={{ height: `${(v / max) * 100}%`, backgroundColor: color, opacity: 0.3 + (i / data.length) * 0.7 }}
        />
      ))}
    </div>
  );
}

/* ======================== STAT CARD ======================== */
interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  accentColor?: string;
}

export function StatCard({ label, value, icon, accentColor = "#D4AF37" }: StatCardProps) {
  return (
    <div className="syngh-kpi-premium gold">
      <div
        className="icon-box gold"
        style={{
          background: `${accentColor}12`,
          border: `1px solid ${accentColor}25`,
          color: accentColor,
        }}
      >
        <i className={`${icon} text-base`} />
      </div>
      <h3 className="text-2xl font-bold mb-1 mt-3" style={{ color: "var(--syngh-text)" }}>{value}</h3>
      <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>{label}</p>
    </div>
  );
}