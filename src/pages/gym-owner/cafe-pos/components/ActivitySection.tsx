import { posActivityLogs } from "@/mocks/posInventory";

interface ActivitySectionProps {
  localActivityLogs: typeof posActivityLogs;
}

export default function ActivitySection({ localActivityLogs }: ActivitySectionProps) {
  return (
    <div className="space-y-3">
      {localActivityLogs.map((log) => (
        <div key={log.id} className="flex items-start gap-3 rounded-xl p-4 bg-syngh-bg/50 border border-syngh-border">
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-syngh-gold/10 border border-syngh-gold/20 text-syngh-gold flex-shrink-0">
            <i className={`${log.icon} text-sm`} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-syngh-text">{log.action}</p>
            <p className="text-xs text-syngh-textMuted">{log.details}</p>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs text-syngh-textMuted">{log.date}</span>
              <span className="text-xs text-syngh-gold">{log.staffName}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}