import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MemberLayout from "@/components/feature/MemberLayout";
import { useMember } from "@/contexts/MemberContext";
import { memberProfile } from "@/mocks/memberPortal";

export default function MemberProfile() {
  const navigate = useNavigate();
  const { user, logout } = useMember();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: memberProfile.name,
    email: memberProfile.email,
    mobile: memberProfile.mobile,
    address: memberProfile.address,
    emergencyName: memberProfile.emergencyContact.name,
    emergencyRelation: memberProfile.emergencyContact.relation,
    emergencyMobile: memberProfile.emergencyContact.mobile,
  });
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    setIsEditing(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <MemberLayout title="My Profile" showBack>
      <div className="p-4 space-y-4">
        {/* Profile Photo */}
        <div className="p-4 rounded-2xl text-center" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-white font-bold text-2xl mb-3" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}>
            {user?.name?.charAt(0) || "J"}
          </div>
          <h2 className="text-base font-bold" style={{ color: "var(--syngh-text)" }}>{user?.name || memberProfile.name}</h2>
          <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{memberProfile.id}</p>
          <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>{memberProfile.plan || "Premium"}</p>
          {isEditing && (
            <button className="mt-3 px-4 py-2 rounded-xl text-xs font-semibold" style={{ color: "#B8960B", border: "1px solid rgba(212, 175, 55, 0.3)", background: "rgba(212, 175, 55, 0.04)" }}>
              <i className="ri-camera-line mr-1" /> Change Photo
            </button>
          )}
        </div>

        {/* Personal Info */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold" style={{ color: "var(--syngh-text)" }}>Personal Information</h3>
            <button
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              className="text-xs font-semibold"
              style={{ color: "#B8960B" }}
            >
              {isEditing ? "Save" : "Edit"}
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>Full Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                />
              ) : (
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{form.name}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>Email</label>
              {isEditing ? (
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                />
              ) : (
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{form.email}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>Mobile</label>
              {isEditing ? (
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                />
              ) : (
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{form.mobile}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>Address</label>
              {isEditing ? (
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                />
              ) : (
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{form.address}</p>
              )}
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Emergency Contact</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={form.emergencyName}
                  onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                />
              ) : (
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{form.emergencyName}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>Relation</label>
              {isEditing ? (
                <input
                  type="text"
                  value={form.emergencyRelation}
                  onChange={(e) => setForm({ ...form, emergencyRelation: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                />
              ) : (
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{form.emergencyRelation}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--syngh-text-muted)" }}>Mobile</label>
              {isEditing ? (
                <input
                  type="tel"
                  value={form.emergencyMobile}
                  onChange={(e) => setForm({ ...form, emergencyMobile: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: "var(--syngh-input-bg)", border: "1px solid var(--syngh-border)", color: "var(--syngh-text)" }}
                />
              ) : (
                <p className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{form.emergencyMobile}</p>
              )}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="p-4 rounded-2xl" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--syngh-text)" }}>Additional Info</h3>
          <div className="space-y-2.5">
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Gender</span>
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberProfile.gender}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Date of Birth</span>
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberProfile.dateOfBirth}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Age</span>
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberProfile.age}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>Member Since</span>
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>{memberProfile.memberSince}</span>
            </div>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
          style={{ color: "#DC2626", border: "1px solid rgba(220, 38, 38, 0.3)", background: "rgba(220, 38, 38, 0.04)" }}
        >
          <i className="ri-logout-box-r-line" /> Logout
        </button>
      </div>

      {showSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl flex items-center gap-2 shadow-lg" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
          <i className="ri-check-double-line text-emerald-600" />
          <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Profile updated successfully!</span>
        </div>
      )}
    </MemberLayout>
  );
}