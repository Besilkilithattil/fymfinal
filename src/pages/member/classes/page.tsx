import { useState } from "react";
import MemberLayout from "@/components/feature/MemberLayout";
import { memberClasses } from "@/mocks/memberPortal";

export default function MemberClasses() {
  const [activeTab, setActiveTab] = useState<"available" | "booked" | "history">("available");
  const [bookedIds, setBookedIds] = useState<number[]>(memberClasses.bookedClasses.map((b) => b.id));
  const [showBookingConfirm, setShowBookingConfirm] = useState<number | null>(null);

  const handleBook = (id: number) => {
    setBookedIds([...bookedIds, id]);
    setShowBookingConfirm(null);
  };

  const handleCancel = (id: number) => {
    setBookedIds(bookedIds.filter((b) => b !== id));
  };

  const availableClasses = memberClasses.availableClasses.filter((c) => !bookedIds.includes(c.id));

  return (
    <MemberLayout title="Class Booking" showBack>
      <div className="p-4 space-y-4">
        {/* Tabs */}
        <div className="flex gap-2">
          {(["available", "booked", "history"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${activeTab === tab ? "text-white" : ""}`}
              style={activeTab === tab ? { background: "linear-gradient(135deg, #D4AF37, #B8960B)" } : { background: "var(--syngh-card)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text-muted)" }}
            >
              {tab === "available" ? "Available" : tab === "booked" ? "My Bookings" : "History"}
            </button>
          ))}
        </div>

        {/* Available Classes */}
        {activeTab === "available" && (
          <div className="space-y-3">
            {availableClasses.map((cls) => (
              <div key={cls.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{cls.name}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cls.intensity === "High" ? "badge-danger" : cls.intensity === "Medium" ? "badge-warning" : "badge-success"}`}>
                    {cls.intensity}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                    <i className="ri-user-line" /> {cls.instructor}
                  </p>
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                    <i className="ri-calendar-line" /> {cls.date}
                  </p>
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                    <i className="ri-time-line" /> {cls.time}
                  </p>
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                    <i className="ri-map-pin-line" /> {cls.location}
                  </p>
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                    <i className="ri-group-line" /> Slots: {cls.slots}
                  </p>
                </div>
                <button
                  onClick={() => setShowBookingConfirm(cls.id)}
                  className="w-full mt-3 py-2.5 rounded-xl text-xs font-semibold text-white"
                  style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
                >
                  Book Class
                </button>
              </div>
            ))}
            {availableClasses.length === 0 && (
              <div className="p-8 text-center rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>No available classes right now.</p>
              </div>
            )}
          </div>
        )}

        {/* Booked Classes */}
        {activeTab === "booked" && (
          <div className="space-y-3">
            {memberClasses.availableClasses
              .filter((c) => bookedIds.includes(c.id))
              .map((cls) => (
                <div key={cls.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{cls.name}</h3>
                    <span className="badge-info text-[10px] px-2 py-0.5">Upcoming</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                      <i className="ri-user-line" /> {cls.instructor}
                    </p>
                    <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                      <i className="ri-calendar-line" /> {cls.date}
                    </p>
                    <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                      <i className="ri-time-line" /> {cls.time}
                    </p>
                    <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                      <i className="ri-map-pin-line" /> {cls.location}
                    </p>
                  </div>
                  <button
                    onClick={() => handleCancel(cls.id)}
                    className="w-full mt-3 py-2.5 rounded-xl text-xs font-semibold"
                    style={{ color: "#DC2626", border: "1px solid rgba(220, 38, 38, 0.3)", background: "rgba(220, 38, 38, 0.04)" }}
                  >
                    Cancel Booking
                  </button>
                </div>
              ))}
            {bookedIds.length === 0 && (
              <div className="p-8 text-center rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-sm" style={{ color: "var(--syngh-text-muted)" }}>No upcoming bookings.</p>
              </div>
            )}
          </div>
        )}

        {/* History */}
        {activeTab === "history" && (
          <div className="space-y-3">
            {memberClasses.classHistory.map((cls) => (
              <div key={cls.id} className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>{cls.name}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cls.status === "Attended" ? "badge-success" : "badge-cancelled"}`}>
                    {cls.status}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                    <i className="ri-user-line" /> {cls.instructor}
                  </p>
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                    <i className="ri-calendar-line" /> {cls.date}
                  </p>
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                    <i className="ri-time-line" /> {cls.time}
                  </p>
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--syngh-text-muted)" }}>
                    <i className="ri-map-pin-line" /> {cls.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Confirmation Modal */}
      {showBookingConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="w-full max-w-[430px] p-4 rounded-t-[24px]" style={{ background: "var(--syngh-card)", borderTop: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>Confirm Booking</h3>
              <button onClick={() => setShowBookingConfirm(null)} className="w-8 h-8 flex items-center justify-center">
                <i className="ri-close-line text-lg" style={{ color: "var(--syngh-text-muted)" }} />
              </button>
            </div>
            <p className="text-sm mb-4" style={{ color: "var(--syngh-text-muted)" }}>
              Are you sure you want to book this class?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowBookingConfirm(null)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold"
                style={{ color: "var(--syngh-text)", border: "1px solid var(--syngh-border)", background: "var(--syngh-input-bg)" }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleBook(showBookingConfirm)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-white"
                style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </MemberLayout>
  );
}