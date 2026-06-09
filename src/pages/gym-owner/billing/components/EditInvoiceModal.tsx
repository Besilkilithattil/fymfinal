import { useState, useEffect, useMemo } from "react";
import { InvoiceRecord, useSharedModals } from "@/contexts/SharedModalsContext";
import { membershipPlans } from "@/mocks/gymOwnerExtended";

interface EditInvoiceModalProps {
  invoice: InvoiceRecord | null;
  onClose: () => void;
  onSave: (
    invoiceId: number,
    changes: Partial<InvoiceRecord>,
    extra: {
      reason: string;
      editedBy: string;
      editedByRole: string;
      oldItem: string;
      newItem: string;
      oldAmount: number;
      newAmount: number;
      oldStartDate: string;
      newStartDate: string;
      oldExpiry: string;
      newExpiry: string;
    }
  ) => void;
}

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

function addMonths(dateStr: string, durationStr: string): string {
  const months = parseInt(durationStr.split(" ")[0]) || 0;
  const date = new Date(dateStr);
  const day = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() < day) {
    date.setDate(0);
  }
  return date.toISOString().split("T")[0];
}

function inferItemType(item: string): string {
  if (item.includes("Membership") || membershipPlans.some((p) => item.includes(p.name))) return "membership";
  if (item.includes("PT")) return "pt";
  if (item.includes("GroupX")) return "groupx";
  if (item.includes("Transfer")) return "transfer";
  if (item.includes("Locker") || item.includes("Sauna") || item.includes("Nutrition")) return "addon";
  if (item.includes("Protein") || item.includes("Pre-Workout") || item.includes("Shake") || item.includes("Bar") || item.includes("Bottle") || item.includes("Towel")) return "product";
  return "other";
}

function inferPlanDuration(item: string): string {
  if (item.includes("6 Months")) return "6 Months";
  if (item.includes("3 Months")) return "3 Months";
  if (item.includes("12 Months")) return "12 Months";
  if (item.includes("1 Month")) return "1 Month";
  const plan = membershipPlans.find((p) => item.includes(p.name));
  return plan?.duration ?? "6 Months";
}

const addonPlans = [
  { name: "Locker Rental", price: 500, duration: "1 Month" },
  { name: "Sauna Access", price: 1000, duration: "1 Month" },
  { name: "Nutrition Plan", price: 1500, duration: "1 Month" },
  { name: "Premium Parking", price: 800, duration: "1 Month" },
];

const ptPackages = [
  { name: "PT - 8 Sessions", price: 8000, duration: "1 Month", sessions: 8 },
  { name: "PT - 12 Sessions", price: 12000, duration: "2 Months", sessions: 12 },
  { name: "PT - 24 Sessions", price: 20000, duration: "3 Months", sessions: 24 },
];

const groupxPackages = [
  { name: "GroupX - 3 Months", price: 9500, duration: "3 Months" },
  { name: "GroupX - 6 Months", price: 16500, duration: "6 Months" },
  { name: "GroupX - 12 Months", price: 28000, duration: "12 Months" },
];

const products = [
  { name: "Whey Protein", price: 2500 },
  { name: "Pre-Workout", price: 1800 },
  { name: "Protein Shake", price: 150 },
  { name: "Protein Bar", price: 100 },
  { name: "Shaker Bottle", price: 450 },
  { name: "Gym Towel", price: 350 },
];

const itemTypeOptions = [
  { value: "membership", label: "Main Membership Plan" },
  { value: "pt", label: "PT Package" },
  { value: "groupx", label: "GroupX Package" },
  { value: "addon", label: "Add-on Plan" },
  { value: "product", label: "Products / Cafe Items" },
  { value: "transfer", label: "Transfer Fee" },
  { value: "other", label: "Other" },
];

const trainers = ["Coach Mark", "Coach Lisa", "Coach Anna", "Coach Sarah", "Coach Mike"];

function getItemOptions(type: string): string[] {
  switch (type) {
    case "membership": return membershipPlans.map((p) => p.name);
    case "pt": return ptPackages.map((p) => p.name);
    case "groupx": return groupxPackages.map((p) => p.name);
    case "addon": return addonPlans.map((p) => p.name);
    case "product": return products.map((p) => p.name);
    case "transfer": return ["Transfer Fee"];
    case "other": return ["Other"];
    default: return [];
  }
}

function getItemPrice(type: string, name: string): number {
  switch (type) {
    case "membership": return membershipPlans.find((p) => p.name === name)?.price ?? 0;
    case "pt": return ptPackages.find((p) => p.name === name)?.price ?? 0;
    case "groupx": return groupxPackages.find((p) => p.name === name)?.price ?? 0;
    case "addon": return addonPlans.find((p) => p.name === name)?.price ?? 0;
    case "product": return products.find((p) => p.name === name)?.price ?? 0;
    case "transfer": return 500;
    default: return 0;
  }
}

function getItemDuration(type: string, name: string): string {
  switch (type) {
    case "membership": return membershipPlans.find((p) => p.name === name)?.duration ?? "6 Months";
    case "pt": return ptPackages.find((p) => p.name === name)?.duration ?? "1 Month";
    case "groupx": return groupxPackages.find((p) => p.name === name)?.duration ?? "3 Months";
    case "addon": return addonPlans.find((p) => p.name === name)?.duration ?? "1 Month";
    default: return "";
  }
}

function getItemSessions(type: string, name: string): number {
  if (type === "pt") return ptPackages.find((p) => p.name === name)?.sessions ?? 0;
  return 0;
}

function getItemLabel(type: string, name: string): string {
  if (type === "membership") return `${name} Membership - ${getItemDuration(type, name)}`;
  if (type === "pt") return `${name}`;
  if (type === "groupx") return `${name}`;
  if (type === "addon") return `${name} - ${getItemDuration(type, name)}`;
  return name;
}

export default function EditInvoiceModal({ invoice, onClose, onSave }: EditInvoiceModalProps) {
  const { membersStore } = useSharedModals();

  // Compute initial values from invoice
  const initial = useMemo(() => {
    if (!invoice) {
      return {
        itemType: "membership",
        itemName: "Basic",
        planDuration: "6 Months",
        startDate: "",
        expiryDate: "",
        price: 0,
        sessions: 0,
        subtotal: 0,
        discount: 0,
        tax: 0,
        paid: 0,
        status: "Unpaid",
        member: null,
        assignedTrainer: "",
      };
    }
    const member = membersStore.find((m) => m.name === invoice.member);
    const matchedPlan = membershipPlans.find((p) => invoice.item.includes(p.name));
    const itemType = inferItemType(invoice.item);
    const itemName = matchedPlan?.name ?? invoice.item;
    const planDuration = inferPlanDuration(invoice.item);
    const startDate = member?.startDate ?? invoice.invoiceDate;
    const expiryDate = member?.expiryDate ?? addMonths(startDate, planDuration);
    const price = matchedPlan?.price ?? invoice.subtotal;
    return {
      itemType,
      itemName,
      planDuration,
      startDate,
      expiryDate,
      price,
      sessions: getItemSessions(itemType, itemName),
      subtotal: invoice.subtotal,
      discount: invoice.discount,
      tax: invoice.tax,
      paid: invoice.paid,
      status: invoice.status,
      member,
      assignedTrainer: member?.trainer ?? "",
    };
  }, [invoice, membersStore]);

  // All state hooks must be before any early return
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [itemType, setItemType] = useState(initial.itemType);
  const [itemName, setItemName] = useState(initial.itemName);
  const [planDuration, setPlanDuration] = useState(initial.planDuration);
  const [startDate, setStartDate] = useState(initial.startDate);
  const [expiryDate, setExpiryDate] = useState(initial.expiryDate);
  const [price, setPrice] = useState(initial.price);
  const [addonExpiry, setAddonExpiry] = useState(initial.expiryDate);
  const [sessions, setSessions] = useState(initial.sessions);
  const [assignedTrainer, setAssignedTrainer] = useState(initial.assignedTrainer);
  const [otherName, setOtherName] = useState("");
  const [otherPrice, setOtherPrice] = useState(0);
  const [subtotal, setSubtotal] = useState(initial.subtotal);
  const [discount, setDiscount] = useState(initial.discount);
  const [tax, setTax] = useState(initial.tax);
  const [paid, setPaid] = useState(initial.paid);
  const [status, setStatus] = useState(initial.status);

  // Reset state when invoice changes
  useEffect(() => {
    setItemType(initial.itemType);
    setItemName(initial.itemName);
    setPlanDuration(initial.planDuration);
    setStartDate(initial.startDate);
    setExpiryDate(initial.expiryDate);
    setPrice(initial.price);
    setAddonExpiry(initial.expiryDate);
    setSessions(initial.sessions);
    setAssignedTrainer(initial.assignedTrainer);
    setOtherName("");
    setOtherPrice(0);
    setSubtotal(initial.subtotal);
    setDiscount(initial.discount);
    setTax(initial.tax);
    setPaid(initial.paid);
    setStatus(initial.status);
    setError("");
    setReason("");
  }, [initial]);

  useEffect(() => {
    const computedDue = Math.max(0, subtotal - discount + tax - paid);
    const newStatus = computedDue === 0 ? "Paid" : paid > 0 ? "Partial" : "Unpaid";
    setStatus(newStatus);
  }, [subtotal, discount, tax, paid]);

  if (!invoice) return null;

  const member = initial.member;
  const today = new Date().toISOString().split("T")[0];
  const computedTotal = subtotal - discount + tax;
  const computedDue = Math.max(0, computedTotal - paid);

  const handleItemTypeChange = (newType: string) => {
    setItemType(newType);
    const options = getItemOptions(newType);
    const first = options[0] || "";
    setItemName(first);
    applyItemName(newType, first);
  };

  const applyItemName = (type: string, name: string) => {
    const newPrice = getItemPrice(type, name);
    const newDuration = getItemDuration(type, name);
    setPrice(newPrice);
    setPlanDuration(newDuration);
    setSessions(getItemSessions(type, name));

    if (type === "membership" || type === "pt" || type === "groupx") {
      setSubtotal(newPrice);
      if (member) {
        const expiry = new Date(member.expiryDate);
        const now = new Date();
        if (expiry >= now) {
          const nextDay = new Date(member.expiryDate);
          nextDay.setDate(nextDay.getDate() + 1);
          const sd = nextDay.toISOString().split("T")[0];
          setStartDate(sd);
          setExpiryDate(addMonths(sd, newDuration));
        } else {
          setStartDate(today);
          setExpiryDate(addMonths(today, newDuration));
        }
      } else {
        setStartDate(today);
        setExpiryDate(addMonths(today, newDuration));
      }
    } else if (type === "addon") {
      setSubtotal(newPrice);
      setAddonExpiry(addMonths(today, newDuration));
    } else if (type === "product") {
      setSubtotal(newPrice);
    } else if (type === "transfer") {
      setSubtotal(500);
    } else if (type === "other") {
      setSubtotal(otherPrice);
    }
  };

  const handleStartDateChange = (newDate: string) => {
    setStartDate(newDate);
    setExpiryDate(addMonths(newDate, planDuration));
  };

  const handlePaidChange = (val: number) => {
    setPaid(Math.min(val, computedTotal));
  };

  const handleOtherPriceChange = (val: number) => {
    setOtherPrice(val);
    if (itemType === "other") {
      setSubtotal(val);
    }
  };

  const validate = () => {
    if (invoice.status === "Cancelled") {
      setError("Cannot edit a cancelled invoice.");
      return false;
    }
    if (!reason.trim()) {
      setError("Reason for edit is required.");
      return false;
    }
    if (paid > computedTotal) {
      setError("Paid amount cannot exceed computed total.");
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const finalItem = itemType === "other" ? otherName || "Other" : getItemLabel(itemType, itemName);
    const oldStart = member?.startDate ?? invoice.invoiceDate;
    const oldExpiry = member?.expiryDate ?? invoice.dueDate;

    const changes: Partial<InvoiceRecord> = {
      item: finalItem,
      subtotal,
      discount,
      tax,
      paid,
      status,
      startDate,
      expiryDate,
    };

    onSave(invoice.id, changes, {
      reason,
      editedBy: "Carlos Reyes",
      editedByRole: "Gym Owner",
      oldItem: invoice.item,
      newItem: finalItem,
      oldAmount: invoice.subtotal,
      newAmount: subtotal,
      oldStartDate: oldStart,
      newStartDate: startDate,
      oldExpiry: oldExpiry,
      newExpiry: expiryDate,
    });

    onClose();
  };

  const showMembershipFields = itemType === "membership" || itemType === "pt" || itemType === "groupx";
  const showAddonFields = itemType === "addon";
  const showOtherFields = itemType === "other";
  const showProductFields = itemType === "product";
  const showTransferFields = itemType === "transfer";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
      <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
          <h2 className="text-lg font-semibold" style={{ color: "var(--syngh-text)" }}>
            Edit Invoice #{invoice.invoiceNo}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              <i className="ri-error-warning-line" />
              {error}
            </div>
          )}

          {/* Member Info — Locked */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-syngh-textMuted mb-1">Member</label>
              <div className="px-3 py-2 text-sm font-medium rounded-lg border border-syngh-border bg-syngh-bg/50" style={{ color: "var(--syngh-text)" }}>
                {invoice.member}
              </div>
            </div>
            <div>
              <label className="block text-xs text-syngh-textMuted mb-1">Mobile</label>
              <div className="px-3 py-2 text-sm font-medium rounded-lg border border-syngh-border bg-syngh-bg/50" style={{ color: "var(--syngh-text)" }}>
                {invoice.mobile}
              </div>
            </div>
          </div>

          {/* Item Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Item</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1">Item Type</label>
                <select
                  value={itemType}
                  onChange={(e) => handleItemTypeChange(e.target.value)}
                  className="syngh-input-3d w-full px-3 py-2 text-sm"
                >
                  {itemTypeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1">Item Name</label>
                <select
                  value={itemName}
                  onChange={(e) => applyItemName(itemType, e.target.value)}
                  className="syngh-input-3d w-full px-3 py-2 text-sm"
                >
                  {getItemOptions(itemType).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Conditional Fields */}
          {showMembershipFields && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Plan Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-syngh-textMuted mb-1">Plan Duration</label>
                  <div className="px-3 py-2 text-sm rounded-lg border border-syngh-border bg-syngh-bg/50 text-syngh-textMuted">
                    {planDuration}
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-syngh-textMuted mb-1">Price</label>
                  <div className="px-3 py-2 text-sm font-medium rounded-lg border border-syngh-border bg-syngh-bg/50 text-syngh-gold">
                    {formatPeso(price)}
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-syngh-textMuted mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className="syngh-input-3d w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-syngh-textMuted mb-1">Expiry Date</label>
                  <div className="px-3 py-2 text-sm rounded-lg border border-syngh-border bg-syngh-bg/50 text-syngh-textMuted">
                    {expiryDate}
                  </div>
                </div>
                {itemType === "pt" && (
                  <>
                    <div>
                      <label className="block text-xs text-syngh-textMuted mb-1">Sessions</label>
                      <div className="px-3 py-2 text-sm rounded-lg border border-syngh-border bg-syngh-bg/50 text-syngh-textMuted">
                        {sessions}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-syngh-textMuted mb-1">Assigned Trainer</label>
                      <select
                        value={assignedTrainer}
                        onChange={(e) => setAssignedTrainer(e.target.value)}
                        className="syngh-input-3d w-full px-3 py-2 text-sm"
                      >
                        <option value="">— Select —</option>
                        {trainers.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {showAddonFields && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Add-on Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-syngh-textMuted mb-1">Add-on Expiry</label>
                  <input
                    type="date"
                    value={addonExpiry}
                    onChange={(e) => setAddonExpiry(e.target.value)}
                    className="syngh-input-3d w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-syngh-textMuted mb-1">Price</label>
                  <div className="px-3 py-2 text-sm font-medium rounded-lg border border-syngh-border bg-syngh-bg/50 text-syngh-gold">
                    {formatPeso(price)}
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-syngh-textMuted">
                <i className="ri-information-line mr-1" />
                Add-on expiry does not affect main membership expiry.
              </p>
            </div>
          )}

          {showProductFields && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Product Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-syngh-textMuted mb-1">Price</label>
                  <div className="px-3 py-2 text-sm font-medium rounded-lg border border-syngh-border bg-syngh-bg/50 text-syngh-gold">
                    {formatPeso(price)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {showTransferFields && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Transfer Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-syngh-textMuted mb-1">Transfer Fee</label>
                  <div className="px-3 py-2 text-sm font-medium rounded-lg border border-syngh-border bg-syngh-bg/50 text-syngh-gold">
                    {formatPeso(500)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {showOtherFields && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Other Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-syngh-textMuted mb-1">Item Name</label>
                  <input
                    type="text"
                    value={otherName}
                    onChange={(e) => setOtherName(e.target.value)}
                    placeholder="Enter item name"
                    className="syngh-input-3d w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-syngh-textMuted mb-1">Price</label>
                  <input
                    type="number"
                    value={otherPrice}
                    onChange={(e) => handleOtherPriceChange(Number(e.target.value))}
                    className="syngh-input-3d w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Payment Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold" style={{ color: "var(--syngh-text)" }}>Payment</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1">Subtotal</label>
                <input
                  type="number"
                  value={subtotal}
                  onChange={(e) => setSubtotal(Number(e.target.value))}
                  className="syngh-input-3d w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1">Discount</label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="syngh-input-3d w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1">Tax</label>
                <input
                  type="number"
                  value={tax}
                  onChange={(e) => setTax(Number(e.target.value))}
                  className="syngh-input-3d w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1">Paid</label>
                <input
                  type="number"
                  value={paid}
                  onChange={(e) => handlePaidChange(Number(e.target.value))}
                  className="syngh-input-3d w-full px-3 py-2 text-sm"
                />
                {paid > computedTotal && (
                  <p className="text-[11px] text-red-400 mt-1">Paid cannot exceed computed total</p>
                )}
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1">Computed Total</label>
                <div className="px-3 py-2 text-sm font-medium text-syngh-gold">
                  {formatPeso(computedTotal)}
                </div>
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1">Computed Due</label>
                <div className={`px-3 py-2 text-sm font-medium ${computedDue > 0 ? "text-syngh-danger" : "text-syngh-textMuted"}`}>
                  {formatPeso(computedDue)}
                </div>
              </div>
              <div>
                <label className="block text-xs text-syngh-textMuted mb-1">Status</label>
                <div className="px-3 py-2 text-sm font-medium rounded-lg border border-syngh-border bg-syngh-bg/50" style={{ color: "var(--syngh-text)" }}>
                  {status}
                </div>
              </div>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-xs text-syngh-textMuted mb-1">Reason for Edit *</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why are you editing this invoice?"
              className="syngh-input-3d w-full px-3 py-2 text-sm min-h-[80px] resize-none"
              maxLength={500}
            />
            <p className="text-[11px] text-syngh-textMuted mt-1">
              This reason will be saved in the edit history and audit log.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
          <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
          <button onClick={handleSubmit} className="syngh-btn-primary px-4 py-2 text-sm">Save Changes</button>
        </div>
      </div>
    </div>
  );
}