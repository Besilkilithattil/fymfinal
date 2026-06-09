import { useState, useEffect } from "react";
import { planMaster } from "@/mocks/settings";
import { membersData } from "@/mocks/gymOwnerExtended";

interface Member {
  id: string;
  name: string;
  plan: string;
  expiryDate: string;
  daysLeft: number;
  mobile: string;
  email: string;
  gender: string;
  dob: string;
  address: string;
  emergencyContact: string;
  photo: string;
}

interface TransferModalProps {
  member: Member;
  currentRole: string;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const warningMessages: Record<string, string> = {
  notTransferable: "This plan is not eligible for membership transfer.",
  transferCountExceeded: "Maximum transfer limit already used.",
  transferFeeUnpaid: "Transfer fee must be paid before completion.",
  missingIdProof: "Please upload ID proof for both members.",
  missingLetter: "Please upload transfer request letter.",
  roleNotAllowed: "You do not have permission to request this action.",
};

const confirmationMessages: Record<string, string> = {
  transferEligible: "This plan is eligible for membership transfer.",
  transferApproved: "Transfer request meets all plan rules.",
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

export default function TransferModal({ member, currentRole, onClose, onSubmit }: TransferModalProps) {
  const master = planMaster.find((p) => p.name === member.plan);
  const ts = master?.transferSettings;

  const [transferType, setTransferType] = useState<"existing" | "new">("existing");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [newMemberForm, setNewMemberForm] = useState({ name: "", mobile: "", email: "", gender: "Male", age: "", address: "", emergencyContact: "", photo: "", idProof: "" });
  const [transferLetter, setTransferLetter] = useState("");
  const [oldIdProof, setOldIdProof] = useState("");
  const [newIdProof, setNewIdProof] = useState("");
  const [agreementFile, setAgreementFile] = useState("");
  const [feePaid, setFeePaid] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [confirmations, setConfirmations] = useState<string[]>([]);

  const transferCountUsed = 0; // mock

  const filteredMembers = searchQuery.length >= 2
    ? membersData.filter((m) => m.id !== member.id && (m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.mobile.includes(searchQuery)))
    : [];

  useEffect(() => {
    const newWarnings: string[] = [];
    const newConfs: string[] = [];

    if (!ts?.transferable) {
      newWarnings.push(warningMessages.notTransferable);
    } else {
      newConfs.push(confirmationMessages.transferEligible);
    }

    if (ts?.transferable && transferCountUsed >= (ts.maxTransferCount || 0)) {
      newWarnings.push(warningMessages.transferCountExceeded);
    }

    if (ts?.transferable && (ts.transferFee || 0) > 0 && !feePaid) {
      newWarnings.push(warningMessages.transferFeeUnpaid);
    }

    if (ts?.transferable && ts.idProofOldRequired && !oldIdProof) {
      newWarnings.push(warningMessages.missingIdProof);
    }

    if (ts?.transferable && ts.idProofNewRequired && !newIdProof) {
      newWarnings.push(warningMessages.missingIdProof);
    }

    if (ts?.transferable && ts.transferLetterRequired && !transferLetter) {
      newWarnings.push(warningMessages.missingLetter);
    }

    if (ts?.transferable && currentRole !== ts.roleRequestTransfer && currentRole !== "Owner") {
      newWarnings.push(warningMessages.roleNotAllowed);
    }

    if (ts?.transferable && transferCountUsed < (ts.maxTransferCount || 0) && (!ts.transferFee || feePaid)) {
      newConfs.push(confirmationMessages.transferApproved);
    }

    setWarnings(newWarnings);
    setConfirmations(newConfs);
  }, [transferType, selectedMember, newMemberForm, transferLetter, oldIdProof, newIdProof, agreementFile, feePaid, ts, currentRole, transferCountUsed]);

  const handleSubmit = () => {
    if (warnings.length > 0 && currentRole !== "Owner") return;
    onSubmit({
      transferType,
      toMember: transferType === "existing" ? selectedMember : newMemberForm,
      transferLetter,
      oldIdProof,
      newIdProof,
      agreementFile,
      feePaid,
      requestedBy: currentRole,
      approvalRequired: ts?.transferRequiresApproval,
      approveRole: ts?.roleApproveTransfer,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-3xl my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
              <i className="ri-exchange-line text-amber-500 text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Transfer Request</h2>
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

          {/* Current Member Summary */}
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
              <p className="text-sm font-semibold text-gray-900">{member.daysLeft}</p>
            </div>
            <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Transfer Fee</p>
              <p className="text-sm font-semibold text-gray-900">{ts?.transferable ? `PHP ${ts.transferFee?.toLocaleString() || 0}` : "N/A"}</p>
            </div>
          </div>

          {/* Plan Rules */}
          <div className="rounded-lg p-4 bg-gray-50 border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <i className="ri-shield-check-line text-gray-500" /> Plan Transfer Rules
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Transferable</span><span className={`font-medium ${ts?.transferable ? "text-green-600" : "text-red-600"}`}>{ts?.transferable ? "Yes" : "No"}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Max Transfers</span><span className="font-medium text-gray-900">{ts?.maxTransferCount || 0}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Used</span><span className="font-medium text-gray-900">{transferCountUsed}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Approval Required</span><span className="font-medium text-gray-900">{ts?.transferRequiresApproval ? "Yes" : "No"}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Old ID Required</span><span className="font-medium text-gray-900">{ts?.idProofOldRequired ? "Yes" : "No"}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">New ID Required</span><span className="font-medium text-gray-900">{ts?.idProofNewRequired ? "Yes" : "No"}</span></div>
            </div>
          </div>

          {/* Transfer Type */}
          <div>
            <label className="block text-xs text-gray-500 mb-2">Transfer Type</label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTransferType("existing")}
                className={`px-4 py-2 rounded-lg text-sm border transition-all cursor-pointer ${transferType === "existing" ? "bg-amber-50 text-amber-700 border-amber-300" : "bg-gray-50 text-gray-600 border-gray-200 hover:text-gray-900"}`}
              >
                <i className="ri-user-search-line mr-1" /> Existing Member
              </button>
              <button
                onClick={() => setTransferType("new")}
                className={`px-4 py-2 rounded-lg text-sm border transition-all cursor-pointer ${transferType === "new" ? "bg-amber-50 text-amber-700 border-amber-300" : "bg-gray-50 text-gray-600 border-gray-200 hover:text-gray-900"}`}
              >
                <i className="ri-user-add-line mr-1" /> New Member
              </button>
            </div>
          </div>

          {/* Existing Member Search */}
          {transferType === "existing" && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Search Member by Name or Mobile</label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type at least 2 characters..."
                  className="syngh-input-3d w-full px-3 py-2 text-sm"
                />
              </div>
              {filteredMembers.length > 0 && !selectedMember && (
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  {filteredMembers.slice(0, 5).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => { setSelectedMember(m); setSearchQuery(m.name); }}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors cursor-pointer flex items-center gap-3"
                    >
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                        {m.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{m.name}</p>
                        <p className="text-xs text-gray-500">{m.id} &middot; {m.mobile}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {selectedMember && (
                <div className="rounded-lg p-4 bg-green-50 border border-green-200 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-200 flex items-center justify-center text-sm font-bold text-green-700">
                    {selectedMember.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">{selectedMember.name}</p>
                    <p className="text-xs text-gray-500">{selectedMember.id} &middot; {selectedMember.plan} &middot; {selectedMember.mobile}</p>
                  </div>
                  <button onClick={() => { setSelectedMember(null); setSearchQuery(""); }} className="text-xs text-red-500 hover:text-red-700 cursor-pointer">
                    <i className="ri-close-line" /> Remove
                  </button>
                </div>
              )}
            </div>
          )}

          {/* New Member Form */}
          {transferType === "new" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Full Name <span className="text-red-500">*</span></label>
                <input type="text" value={newMemberForm.name} onChange={(e) => setNewMemberForm({ ...newMemberForm, name: e.target.value })} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Mobile <span className="text-red-500">*</span></label>
                <input type="text" value={newMemberForm.mobile} onChange={(e) => setNewMemberForm({ ...newMemberForm, mobile: e.target.value })} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Email</label>
                <input type="email" value={newMemberForm.email} onChange={(e) => setNewMemberForm({ ...newMemberForm, email: e.target.value })} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Gender</label>
                <select value={newMemberForm.gender} onChange={(e) => setNewMemberForm({ ...newMemberForm, gender: e.target.value })} className="syngh-input-3d w-full px-3 py-2 text-sm">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Age</label>
                <input type="number" value={newMemberForm.age} onChange={(e) => setNewMemberForm({ ...newMemberForm, age: e.target.value })} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Address</label>
                <input type="text" value={newMemberForm.address} onChange={(e) => setNewMemberForm({ ...newMemberForm, address: e.target.value })} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Emergency Contact</label>
                <input type="text" value={newMemberForm.emergencyContact} onChange={(e) => setNewMemberForm({ ...newMemberForm, emergencyContact: e.target.value })} className="syngh-input-3d w-full px-3 py-2 text-sm" />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-xs text-gray-500 mb-1.5">Photo Upload</label>
                  <input type="text" value={newMemberForm.photo} readOnly placeholder="No file" className="syngh-input-3d w-full px-3 py-2 text-sm opacity-70 cursor-not-allowed" />
                </div>
                <button onClick={() => setNewMemberForm({ ...newMemberForm, photo: "new_member_photo.jpg" })} className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap">
                  <i className="ri-upload-2-line" />
                </button>
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-xs text-gray-500 mb-1.5">ID Proof Upload</label>
                  <input type="text" value={newMemberForm.idProof} readOnly placeholder="No file" className="syngh-input-3d w-full px-3 py-2 text-sm opacity-70 cursor-not-allowed" />
                </div>
                <button onClick={() => setNewMemberForm({ ...newMemberForm, idProof: "new_member_id.pdf" })} className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap">
                  <i className="ri-upload-2-line" />
                </button>
              </div>
            </div>
          )}

          {/* Required Uploads */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <i className="ri-file-upload-line text-gray-500" /> Required Documents
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  Transfer Request Letter {ts?.transferLetterRequired && <span className="text-red-500">*</span>}
                </label>
                <div className="flex items-center gap-2">
                  <input type="text" value={transferLetter} readOnly placeholder="No file" className="syngh-input-3d flex-1 px-3 py-2 text-sm opacity-70 cursor-not-allowed" />
                  <button onClick={() => setTransferLetter("Transfer_Letter.pdf")} className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-upload-2-line mr-1" /> Upload
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  Old Member ID Proof {ts?.idProofOldRequired && <span className="text-red-500">*</span>}
                </label>
                <div className="flex items-center gap-2">
                  <input type="text" value={oldIdProof} readOnly placeholder="No file" className="syngh-input-3d flex-1 px-3 py-2 text-sm opacity-70 cursor-not-allowed" />
                  <button onClick={() => setOldIdProof("Old_Member_ID.pdf")} className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-upload-2-line mr-1" /> Upload
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">
                  New Member ID Proof {ts?.idProofNewRequired && <span className="text-red-500">*</span>}
                </label>
                <div className="flex items-center gap-2">
                  <input type="text" value={newIdProof} readOnly placeholder="No file" className="syngh-input-3d flex-1 px-3 py-2 text-sm opacity-70 cursor-not-allowed" />
                  <button onClick={() => setNewIdProof("New_Member_ID.pdf")} className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-upload-2-line mr-1" /> Upload
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Transfer Agreement (Optional)</label>
                <div className="flex items-center gap-2">
                  <input type="text" value={agreementFile} readOnly placeholder="No file" className="syngh-input-3d flex-1 px-3 py-2 text-sm opacity-70 cursor-not-allowed" />
                  <button onClick={() => setAgreementFile("Transfer_Agreement.pdf")} className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-upload-2-line mr-1" /> Upload
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Fee Payment */}
          {ts?.transferable && (ts.transferFee || 0) > 0 && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-yellow-50 border border-yellow-200">
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">Transfer Fee: PHP {ts.transferFee?.toLocaleString()}</p>
                <p className="text-xs text-gray-500">Fee must be paid before transfer completion</p>
              </div>
              <button
                onClick={() => setFeePaid(!feePaid)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${feePaid ? "bg-green-50 text-green-600 border-green-200" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}
              >
                {feePaid ? <><i className="ri-check-line mr-1" /> Paid</> : "Mark Paid"}
              </button>
            </div>
          )}

          {/* Requested By / Approval From */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Requested By</p>
              <p className="text-sm font-semibold text-gray-900">{currentRole}</p>
            </div>
            <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">Approval Required From</p>
              <p className="text-sm font-semibold text-gray-900">{ts?.transferRequiresApproval ? ts.roleApproveTransfer : "Auto Approved"}</p>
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
            <i className="ri-exchange-line mr-1" /> Submit Request
          </button>
        </div>
      </div>
    </div>
  );
}