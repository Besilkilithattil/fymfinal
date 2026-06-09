import { useState } from "react";
import { useActivityLogStatic } from "@/hooks/useActivityLog";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  documentTitle: string;
  documentId: string;
  moduleName: string;
}

export default function ShareModal({ open, onClose, documentTitle, documentId, moduleName }: ShareModalProps) {
  const { logAction } = useActivityLogStatic();
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [showEmailSent, setShowEmailSent] = useState(false);
  const [showWhatsAppSent, setShowWhatsAppSent] = useState(false);

  if (!open) return null;

  const handleCopyLink = () => {
    const link = `${window.location.origin}/document/${documentId}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      logAction(moduleName, "Share - Copy Link", documentTitle, `Link copied: ${link}`);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleEmailShare = () => {
    if (!email.trim()) return;
    logAction(moduleName, "Share - Email", documentTitle, `Shared via email to: ${email}`);
    setShowEmailSent(true);
    setTimeout(() => setShowEmailSent(false), 2000);
  };

  const handleWhatsAppShare = () => {
    if (!mobile.trim()) return;
    const msg = encodeURIComponent(`SYNGH OS Document: ${documentTitle}\nView: ${window.location.origin}/document/${documentId}`);
    window.open(`https://wa.me/${mobile.replace(/\D/g, "")}?text=${msg}`, "_blank");
    logAction(moduleName, "Share - WhatsApp", documentTitle, `Shared via WhatsApp to: ${mobile}`);
    setShowWhatsAppSent(true);
    setTimeout(() => setShowWhatsAppSent(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div
        className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-share-line text-syngh-gold" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Share Document</h2>
              <p className="text-xs text-syngh-textMuted truncate max-w-[200px]">{documentTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Copy Link */}
          <div className="rounded-lg p-4" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-white">Copy Link</span>
              {copied && <span className="text-xs text-syngh-success">Copied!</span>}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={`${window.location.origin}/document/${documentId}`}
                className="flex-1 px-3 py-2 rounded-lg text-sm syngh-input-3d text-syngh-textMuted"
              />
              <button
                onClick={handleCopyLink}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 hover:bg-syngh-gold/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-clipboard-line mr-1" /> Copy
              </button>
            </div>
          </div>

          {/* Email */}
          <div className="rounded-lg p-4" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-white">Email</span>
              {showEmailSent && <span className="text-xs text-syngh-success">Sent!</span>}
            </div>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="recipient@email.com"
                className="flex-1 px-3 py-2 rounded-lg text-sm syngh-input-3d"
              />
              <button
                onClick={handleEmailShare}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 hover:bg-syngh-gold/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-mail-send-line mr-1" /> Send
              </button>
            </div>
          </div>

          {/* WhatsApp */}
          <div className="rounded-lg p-4" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-white">WhatsApp</span>
              {showWhatsAppSent && <span className="text-xs text-syngh-success">Opened!</span>}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+63 912 345 6789"
                className="flex-1 px-3 py-2 rounded-lg text-sm syngh-input-3d"
              />
              <button
                onClick={handleWhatsAppShare}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-whatsapp-line mr-1" /> Share
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-syngh-border flex justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors cursor-pointer whitespace-nowrap">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}