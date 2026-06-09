import { useState, useEffect, useMemo } from "react";
import { addOnPackages, discountOptions } from "@/mocks/addons";

const CURRENT_USER = "Admin";
const paymentModes = ["Cash", "GCash", "Maya", "Card", "Bank Transfer"];

interface AddOnModalProps {
  memberName: string;
  memberId: string;
  memberExpiryDate: string;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export default function AddOnModal({
  memberName,
  memberId,
  memberExpiryDate,
  onClose,
  onSubmit,
}: AddOnModalProps) {
  const addOnTypes = useMemo(
    () => Array.from(new Set(addOnPackages.map((p) => p.type))),
    []
  );

  const [addOnType, setAddOnType] = useState(addOnTypes[0]);
  const [packageName, setPackageName] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [expiryDate, setExpiryDate] = useState("");
  const [sessions, setSessions] = useState(0);
  const [trainer, setTrainer] = useState("");
  const [price, setPrice] = useState(0);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [tax, setTax] = useState(0);
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredPackages = useMemo(
    () => addOnPackages.filter((p) => p.type === addOnType),
    [addOnType]
  );

  const selectedPackage = useMemo(
    () => addOnPackages.find((p) => p.name === packageName),
    [packageName]
  );

  // Calculate end date based on package duration, capped at member expiry
  const calculateEndDate = (start: string, durationMonths: number) => {
    const startD = new Date(start);
    const endD = new Date(startD.getFullYear(), startD.getMonth() + durationMonths, startD.getDate());
    const memberExpiry = new Date(memberExpiryDate);
    // Cap at member expiry
    if (endD > memberExpiry) {
      return memberExpiryDate;
    }
    return endD.toISOString().split("T")[0];
  };

  // When package or start date changes, auto-fill fields
  useEffect(() => {
    if (selectedPackage) {
      setSessions(selectedPackage.sessions);
      setPrice(selectedPackage.price);
      const end = calculateEndDate(startDate, selectedPackage.durationMonths);
      setExpiryDate(end);
    }
  }, [selectedPackage, startDate]);

  // When add-on type changes, reset package
  useEffect(() => {
    setPackageName("");
    setSessions(0);
    setPrice(0);
    setExpiryDate("");
  }, [addOnType]);

  const discountAmount = Math.round(price * (discountPercent / 100));
  const netAmount = price - discountAmount + tax;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!packageName.trim()) newErrors.packageName = "Package name is required";
    if (!startDate) newErrors.startDate = "Start date is required";
    if (!expiryDate) newErrors.expiryDate = "Expiry date is required";
    if (price <= 0) newErrors.price = "Price is required";
    if (addOnType === "Personal Training" && !trainer.trim())
      newErrors.trainer = "Trainer is required for PT";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      addOnType,
      packageName,
      startDate,
      expiryDate,
      totalSessions: sessions,
      usedSessions: 0,
      remainingSessions: sessions,
      assignedTrainer: trainer,
      price,
      discountPercent,
      discountAmount,
      tax,
      netAmount,
      paymentMode,
      notes,
      status: "Active",
      processedBy: CURRENT_USER,
      createdDate: new Date().toISOString().split("T")[0],
    });
  };

  const clearError = (field: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const isCappedAtMemberExpiry = selectedPackage
    ? new Date(expiryDate) >= new Date(memberExpiryDate)
    : false;

  const formatPeso = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
              <i className="ri-add-circle-line text-amber-500 text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Add Add-on</h2>
              <p className="text-xs text-gray-500">
                {memberName} &middot; {memberId}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Add-on Type */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">
              Add-on Type <span className="text-red-500">*</span>
            </label>
            <select
              value={addOnType}
              onChange={(e) => {
                setAddOnType(e.target.value);
                clearError("addOnType");
              }}
              className="syngh-input-3d w-full px-3 py-2 text-sm"
            >
              {addOnTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Predefined Package */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">
              Select Package <span className="text-red-500">*</span>
            </label>
            <select
              value={packageName}
              onChange={(e) => {
                setPackageName(e.target.value);
                clearError("packageName");
              }}
              className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                errors.packageName ? "border-red-400" : ""
              }`}
            >
              <option value="">-- Choose a package --</option>
              {filteredPackages.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name} — {p.sessions > 0 ? `${p.sessions} sessions, ` : ""}
                  {p.durationMonths} month{p.durationMonths > 1 ? "s" : ""} — {formatPeso(p.price)}
                </option>
              ))}
            </select>
            {errors.packageName && (
              <p className="text-xs text-red-500 mt-1">{errors.packageName}</p>
            )}
            {selectedPackage && (
              <p className="text-xs text-gray-400 mt-1">{selectedPackage.description}</p>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  clearError("startDate");
                }}
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.startDate ? "border-red-400" : ""
                }`}
              />
              {errors.startDate && (
                <p className="text-xs text-red-500 mt-1">{errors.startDate}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Expiry Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={expiryDate}
                readOnly
                className={`syngh-input-3d w-full px-3 py-2 text-sm bg-gray-50 ${
                  errors.expiryDate ? "border-red-400" : ""
                }`}
              />
              {errors.expiryDate && (
                <p className="text-xs text-red-500 mt-1">{errors.expiryDate}</p>
              )}
              {isCappedAtMemberExpiry && (
                <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                  <i className="ri-information-line" />
                  Capped at member expiry ({memberExpiryDate})
                </p>
              )}
            </div>
          </div>

          {/* Sessions & Trainer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Number of Sessions
              </label>
              <input
                type="number"
                min={0}
                value={sessions || ""}
                readOnly
                className="syngh-input-3d w-full px-3 py-2 text-sm bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Assigned Trainer{" "}
                {addOnType === "Personal Training" && (
                  <span className="text-red-500">*</span>
                )}
              </label>
              <input
                type="text"
                value={trainer}
                onChange={(e) => {
                  setTrainer(e.target.value);
                  clearError("trainer");
                }}
                placeholder="e.g., Coach Mark"
                className={`syngh-input-3d w-full px-3 py-2 text-sm ${
                  errors.trainer ? "border-red-400" : ""
                }`}
              />
              {errors.trainer && (
                <p className="text-xs text-red-500 mt-1">{errors.trainer}</p>
              )}
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Price (PHP) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={0}
                value={price || ""}
                readOnly
                className={`syngh-input-3d w-full px-3 py-2 text-sm bg-gray-50 ${
                  errors.price ? "border-red-400" : ""
                }`}
              />
              {errors.price && (
                <p className="text-xs text-red-500 mt-1">{errors.price}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Discount
              </label>
              <select
                value={discountPercent}
                onChange={(e) => setDiscountPercent(parseInt(e.target.value))}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              >
                {discountOptions.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
              {discountAmount > 0 && (
                <p className="text-xs text-green-600 mt-1">
                  Save {formatPeso(discountAmount)}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Tax</label>
              <input
                type="number"
                min={0}
                value={tax || ""}
                onChange={(e) => setTax(parseFloat(e.target.value) || 0)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Total Summary */}
          <div className="flex items-center justify-between rounded-lg bg-gray-50 border border-gray-200 p-3">
            <div className="space-y-0.5">
              <span className="text-sm text-gray-500">Net Total</span>
              {discountAmount > 0 && (
                <p className="text-xs text-gray-400">
                  {formatPeso(price)} - {formatPeso(discountAmount)} + {formatPeso(tax)} tax
                </p>
              )}
            </div>
            <span className="text-lg font-bold text-gray-900">
              {formatPeso(netAmount)}
            </span>
          </div>

          {/* Payment Mode */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">
              Payment Mode
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="syngh-input-3d w-full px-3 py-2 text-sm"
            >
              {paymentModes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Processed By — locked */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">
              Processed By
            </label>
            <input
              type="text"
              value={CURRENT_USER}
              readOnly
              className="syngh-input-3d w-full px-3 py-2 text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">
              Locked to current logged-in user
            </p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter notes..."
              maxLength={500}
              rows={3}
              className="syngh-input-3d w-full px-3 py-2 text-sm resize-none"
            />
            <div className="text-right">
              <span className="text-xs text-gray-400">
                {notes.length}/500
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white z-10">
          <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm font-medium rounded-lg syngh-btn-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-save-line mr-1" /> Save Add-on
          </button>
        </div>
      </div>
    </div>
  );
}