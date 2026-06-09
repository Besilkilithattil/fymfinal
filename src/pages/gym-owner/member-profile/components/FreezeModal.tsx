import { useState, useEffect } from "react";
import { planMaster } from "@/mocks/settings";

interface Member {
  id: string;
  name: string;
  plan: string;
  expiryDate: string;
  daysLeft: number;
  membershipStatus: string;
}

interface FreezeModalProps {
  member: Member;
  currentRole: string;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const warningMessages: Record<string, string> = {
  notFreezable: "This plan is not eligible for membership freeze.",
  freezeDaysExceeded: "Freeze days exceed the maximum allowed for this plan.",
  freezeCountExceeded: "Maximum freeze requests already used.",
  missingDoc: "Please upload required supporting document.",
  missingLetter: "Please upload required request letter.",
  roleNotAllowed: "You do not have permission to request this action.",
  minActiveDays: "Minimum active days requirement not met.",
};

const confirmationMessages: Record<string, string> = {
  freezeEligible: "This plan is eligible for membership freeze.",
  freezeApproved: "Freeze request meets all plan rules.",
};

const WarningBox = ({ message }: { message: string }) => (
  <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-sm">
    <i className="ri-error-warning-line mt-0.5 flex-shrink-0" />
    <span>{message}</span>
  </div>
);

const ConfirmBox = ({ message }: { message: string }) => (
  <div className="flex items-start gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-600 text-sm">
    <i className="ri-check-double-line mt-0.5 flex-shrink-0" />
    <span>{message}</span>
  </div>
);

export default function FreezeModal({ member, currentRole, onClose, onSubmit }: FreezeModalProps) {
  const master = planMaster.find((p) => p.name === member.plan);
  const fs = master?.freezeSettings;

  const [freezeStart, setFreezeStart] = useState("");
  const [freezeDays, setFreezeDays] = useState(0);
  const [reason, setReason] = useState("");
  const [requestLetterFile, setRequestLetterFile] = useState("");
  const [supportingDocFile, setSupportingDocFile] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [confirmations, setConfirmations] = useState<string[]>([]);

  const usedFreezes = 2; // mock: would count from history
  const activeDays = 45; // mock: would calculate from start date

  const freezeEnd = freezeStart && freezeDays > 0
    ? new Date(new Date(freezeStart).getTime() + freezeDays * 86400000).toISOString().split("T")[0]
    : "";

  useEffect(() => {
    const newWarnings: string[] = [];
    const newConfs: string[] = [];

    if (!fs?.freezable) {
      newWarnings.push(warningMessages.notFreezable);
    } else {
      newConfs.push(confirmationMessages.freezeEligible);
    }

    if (fs?.freezable && freezeDays > (fs.maxFreezeDaysPerRequest || 0) && freezeDays > 0) {
      newWarnings.push(warningMessages.freezeDaysExceeded);
    }

    if (fs?.freezable && usedFreezes >= (fs.maxFreezeRequests || 0)) {
      newWarnings.push(warningMessages.freezeCountExceeded);
    }

    if (fs?.freezable && activeDays < (fs.minActiveDaysBeforeFreeze || 0)) {
      newWarnings.push(warningMessages.minActiveDays);
    }

    if (fs?.requestLetterRequired && !requestLetterFile) {
      newWarnings.push(warningMessages.missingLetter);
    }

    if (fs?.supportingDocsRequired && !supportingDocFile) {
      newWarnings.push(warningMessages.missingDoc);
    }

    if (fs?.freezable && currentRole !== fs.roleRequestFreeze && currentRole !== "Owner") {
      newWarnings.push(warningMessages.roleNotAllowed);
    }

    if (fs?.freezable && freezeDays > 0 && freezeDays <= (fs.maxFreezeDaysPerRequest || 0) && usedFreezes < (fs.maxFreezeRequests || 0)) {
      newConfs.push(confirmationMessages.freezeApproved);
    }

    setWarnings(newWarnings);
    setConfirmations(newConfs);
  }, [freezeStart, freezeDays, reason, requestLetterFile, supportingDocFile, fs, currentRole, usedFreezes, activeDays]);

  const handleSubmit = () => {
    if (warnings.length > 0 && currentRole !== "Owner") return;
    onSubmit({
      freezeStart,
      freezeEnd,
      days: freezeDays,
      reason,
      requestLetterFile,
      supportingDocFile,
      requestedBy: currentRole,
      approvalRequired: fs?.freezeRequiresApproval,
      approveRole: fs?.roleApproveFreeze,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
              <i className="ri-snowflake-line text-amber-500 text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Freeze Request</h2>
              <p className="text-xs text-gray-500">{member.name} &middot; {member.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Warnings & Confirmations */}
          {(warnings.length > 0 || confirmations.length > 0) && (
            <div className="space-y-2">
              {warnings.map((w, i) => <WarningBox key={`w-${i}`} message={w} />)}
              {confirmations.map((c, i) => <ConfirmBox key={`c-${i}`} message={c} />)}
            </div>
          )}

          {/* Member Info Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Current Plan</p>
              <p className="text-sm font-semibold text-gray-900">{member.plan}</p>
            </div>
            <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Expiry Date</p>
              <p className="text-sm font-semibold text-gray-900">{member.expiryDate}</p>
            </div>
            <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Remaining Days</p>
              <p className={`text-sm font-semibold ${member.daysLeft <= 0 ? "text-red-600" : "text-gray-900"}`}>{member.daysLeft}</p>
            </div>
            <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Status</p>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${member.membershipStatus === "active" ? "bg-green-50 text-green-600 border-green-200" : member.membershipStatus === "expired" ? "bg-red-50 text-red-600 border-red-200" : "bg-yellow-50 text-yellow-600 border-yellow-200"}`}>
                {member.membershipStatus}
              </span>
            </div>
          </div>

          {/* Plan Rules Summary */}
          <div className="rounded-lg p-4 bg-gray-50 border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <i className="ri-shield-check-line text-gray-500" /> Plan Freeze Rules
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Freezable</span>
                <span className={`font-medium ${fs?.freezable ? "text-green-600" : "text-red-600"}`}>{fs?.freezable ? "Yes" : "No"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Max Days</span>
                <span className="font-medium text-gray-900">{fs?.maxFreezeDaysPerRequest || 0} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Max Requests</span>
                <span className="font-medium text-gray-900">{fs?.maxFreezeRequests || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Min Active Days</span>
                <span className="font-medium text-gray-900">{fs?.minActiveDaysBeforeFreeze || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Requests Used</span>
                <span className="font-medium text-gray-900">{usedFreezes}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Approval Required</span>
                <span className="font-medium text-gray-900">{fs?.freezeRequiresApproval ? "Yes" : "No"}</span>
              </div>
            </div>
          </div>

          {/* Freeze Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Freeze Start Date <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={freezeStart}
                onChange={(e) => setFreezeStart(e.target.value)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Number of Freeze Days <span className="text-red-500">*</span></label>
              <input
                type="number"
                min={1}
                value={freezeDays || ""}
                onChange={(e) => setFreezeDays(parseInt(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Auto Freeze End Date</label>
              <input
                type="date"
                value={freezeEnd}
                readOnly
                className="syngh-input-3d w-full px-3 py-2 text-sm opacity-70 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Reason <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Medical leave, travel..."
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Document Uploads */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <i className="ri-file-upload-line text-gray-500" /> Documents
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  Request Letter {fs?.requestLetterRequired && <span className="text-red-500">*</span>}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={requestLetterFile}
                    readOnly
                    placeholder="No file selected"
                    className="syngh-input-3d flex-1 px-3 py-2 text-sm opacity-70 cursor-not-allowed"
                  />
                  <button
                    onClick={() => setRequestLetterFile("Freeze_Request_Letter.pdf")}
                    className="px-3 py-2 rounded-lg bg-gray-100 border border-gray-200 text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-upload-2-line mr-1" /> Upload
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  Supporting Document {fs?.supportingDocsRequired && <span className="text-red-500">*</span>}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={supportingDocFile}
                    readOnly
                    placeholder="No file selected"
                    className="syngh-input-3d flex-1 px-3 py-2 text-sm opacity-70 cursor-not-allowed"
                  />
                  <button
                    onClick={() => setSupportingDocFile("Supporting_Document.jpg")}
                    className="px-3 py-2 rounded-lg bg-gray-100 border border-gray-200 text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-upload-2-line mr-1" /> Upload
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Requested By / Approval From */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Requested By</p>
              <p className="text-sm font-semibold text-gray-900">{currentRole}</p>
            </div>
            <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Approval Required From</p>
              <p className="text-sm font-semibold text-gray-900">{fs?.freezeRequiresApproval ? fs.roleApproveFreeze : "Auto Approved"}</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white z-10">
          <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={warnings.length > 0 && currentRole !== "Owner"}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${warnings.length > 0 && currentRole !== "Owner" ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "syngh-btn-primary"}`}
          >
            <i className="ri-snowflake-line mr-1" /> Submit Request
          </button>
        </div>
      </div>
    </div>
  );
}