import { useState } from "react";

interface AccessDeniedModalProps {
  isOpen: boolean;
  onClose: () => void;
  gymName?: string;
  targetGymId?: string;
}

export default function AccessDeniedModal({ isOpen, onClose, gymName, targetGymId }: AccessDeniedModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{ background: "var(--syngh-card)", border: "1px solid var(--syngh-border)" }}>
        <div className="flex flex-col items-center gap-4 p-6 text-center">
          <div className="w-16 h-16 flex items-center justify-center rounded-full" style={{ background: "rgba(220, 38, 38, 0.1)", border: "1px solid rgba(220, 38, 38, 0.2)" }}>
            <i className="ri-forbid-line text-3xl" style={{ color: "#EF4444" }} />
          </div>
          <div>
            <h3 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>Access Denied</h3>
            <p className="text-sm mt-1" style={{ color: "var(--syngh-text-muted)" }}>
              You do not have permission to view this gym data.
            </p>
          </div>
          <div className="w-full p-3 rounded-xl text-left" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center gap-2 mb-2">
              <i className="ri-lock-line text-sm" style={{ color: "#EF4444" }} />
              <span className="text-sm font-medium" style={{ color: "var(--syngh-text)" }}>Permission Required</span>
            </div>
            <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>
              Target Gym: {gymName || "Unknown Gym"}
            </p>
            {targetGymId && (
              <p className="text-xs" style={{ color: "var(--syngh-text-muted)" }}>
                Gym ID: {targetGymId}
              </p>
            )}
            <p className="text-xs mt-2" style={{ color: "var(--syngh-text-muted)" }}>
              Your current role does not allow access to this gym. Contact your Super Admin or Gym Owner to request access.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-center gap-3 px-6 pb-6">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl text-sm font-medium text-white"
            style={{ background: "linear-gradient(135deg, #D4AF37, #B8960B)" }}
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}

export function useAccessDeniedModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [modalProps, setModalProps] = useState<{ gymName?: string; targetGymId?: string }>();

  const open = (props?: { gymName?: string; targetGymId?: string }) => {
    setModalProps(props || {});
    setIsOpen(true);
  };

  const close = () => setIsOpen(false);

  return {
    isOpen,
    open,
    close,
    modalProps,
    Modal: ({ gymName, targetGymId }: { gymName?: string; targetGymId?: string }) => (
      <AccessDeniedModal
        isOpen={isOpen}
        onClose={close}
        gymName={gymName || modalProps.gymName}
        targetGymId={targetGymId || modalProps.targetGymId}
      />
    ),
  };
}