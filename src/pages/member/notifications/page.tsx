import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MemberLayout from "@/components/feature/MemberLayout";
import { useMember } from "@/contexts/MemberContext";
import { memberNotifications } from "@/mocks/memberPortal";

export default function MemberNotifications() {
  const navigate = useNavigate();
  const { markAllRead } = useMember();
  const [notifications, setNotifications] = useState(memberNotifications);
  const [readIds, setReadIds] = useState<number[]>([]);

  const markRead = (id: number) => {
    setReadIds([...readIds, id]);
  };

  const handleAction = (link: string) => {
    navigate(link);
  };

  const allRead = notifications.every((n) => readIds.includes(n.id) || n.read);

  return (
    <MemberLayout
      title="Notifications"
      showBack
      rightAction={
        !allRead && (
          <button
            onClick={() => {
              setReadIds(notifications.map((n) => n.id));
              markAllRead();
            }}
            className="text-xs font-semibold"
            style={{ color: "#B8960B" }}
          >
            Mark All Read
          </button>
        )
      }
    >
      <div className="p-4 space-y-3">
        {notifications.map((notif) => {
          const isRead = readIds.includes(notif.id) || notif.read;
          return (
            <div
              key={notif.id}
              onClick={() => markRead(notif.id)}
              className="p-4 rounded-2xl cursor-pointer transition-all"
              style={{
                background: isRead ? "var(--syngh-card)" : "rgba(212, 175, 55, 0.04)",
                border: isRead ? "1px solid var(--syngh-border)" : "1px solid rgba(212, 175, 55, 0.25)",
              }}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 ${notif.type === "warning" ? "bg-red-50 border-red-200" : notif.type === "success" ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"}`} style={{ border: "1px solid" }}>
                  <i className={`${notif.type === "warning" ? "ri-time-line" : notif.type === "success" ? "ri-gift-line" : "ri-information-line"} text-lg`} style={{ color: notif.type === "warning" ? "#DC2626" : notif.type === "success" ? "#16A34A" : "#D97706" }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{notif.title}</h3>
                    {!isRead && <div className="w-2 h-2 rounded-full bg-red-500" />}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: "var(--syngh-text-muted)" }}>{notif.message}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px]" style={{ color: "var(--syngh-text-muted)" }}>{notif.date}</span>
                    {notif.actionLink && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleAction(notif.actionLink); }}
                        className="text-xs font-semibold"
                        style={{ color: "#B8960B" }}
                      >
                        {notif.action}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </MemberLayout>
  );
}