import { useState } from "react";
import { onlineOrders, onlineOrderStatuses, posProducts, posActivityLogs } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "Pending Payment": return "badge-pending";
    case "Paid": return "badge-paid";
    case "Accepted": return "badge-info";
    case "Preparing": return "badge-warning";
    case "Ready for Pickup": return "badge-gold";
    case "Completed": return "badge-success";
    case "Cancelled": return "badge-cancelled";
    case "Refunded": return "badge-danger";
    case "Partially Refunded": return "badge-danger";
    default: return "badge-muted";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "Pending Payment": return "ri-time-line";
    case "Paid": return "ri-check-double-line";
    case "Accepted": return "ri-hand-heart-line";
    case "Preparing": return "ri-loader-4-line";
    case "Ready for Pickup": return "ri-notification-3-line";
    case "Completed": return "ri-check-line";
    case "Cancelled": return "ri-close-line";
    case "Refunded": return "ri-refund-line";
    case "Partially Refunded": return "ri-refund-line";
    default: return "ri-circle-line";
  }
};

const getCustomerName = (order: any) => {
  if (order.customerType === "Member") return order.memberName;
  if (order.customerType === "Staff") return order.staffName;
  return order.customerName || "-";
};

const getCustomerMobile = (order: any) => order.mobile || order.customerMobile || "-";

const getTypeBadge = (type: string) => {
  if (type === "Member") return "bg-syngh-info/10 text-syngh-info border-syngh-info/20";
  if (type === "Staff") return "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/20";
  return "bg-syngh-textMuted/10 text-syngh-textMuted border-syngh-textMuted/20";
};

const addActivityLog = (action: string, details: string) => {
  posActivityLogs.unshift({
    id: posActivityLogs.length + 1,
    action,
    details,
    staffName: "Receptionist Lisa",
    date: new Date().toISOString().replace("T", " ").slice(0, 16),
    icon: "ri-file-list-line",
  });
};

export default function OnlineOrdersTab() {
  const [orders, setOrders] = useState(onlineOrders);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [modalType, setModalType] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [editReason, setEditReason] = useState("");
  const [editItems, setEditItems] = useState<any[]>([]);
  const [showAddItem, setShowAddItem] = useState(false);
  const [addItemProduct, setAddItemProduct] = useState<any>(null);
  const [addItemQty, setAddItemQty] = useState(1);
  const [replaceItemIdx, setReplaceItemIdx] = useState<number | null>(null);
  const [replaceProduct, setReplaceProduct] = useState<any>(null);
  const [customerAgreed, setCustomerAgreed] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [refundAmount, setRefundAmount] = useState(0);
  const [refundMethod, setRefundMethod] = useState("");
  const [refundApprovedBy, setRefundApprovedBy] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const showToast = (msg: string, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filteredOrders = orders.filter((o) => {
    const matchStatus = statusFilter === "All" || o.status === statusFilter;
    const term = search.toLowerCase();
    const matchSearch =
      !term ||
      o.id.toLowerCase().includes(term) ||
      getCustomerName(o).toLowerCase().includes(term) ||
      (o.mobile || "").includes(term) ||
      (o.customerMobile || "").includes(term);
    return matchStatus && matchSearch;
  });

  const statusCounts = onlineOrderStatuses.reduce((acc, status) => {
    acc[status] = orders.filter((o) => o.status === status).length;
    return acc;
  }, {} as Record<string, number>);

  const updateOrderStatus = (orderId: string, newStatus: string, note?: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus, notes: note ? `${o.notes ? o.notes + " | " : ""}${note}` : o.notes } : o))
    );
  };

  const openModal = (order: any, type: string) => {
    setSelectedOrder(order);
    setModalType(type);
    if (type === "edit") {
      setEditItems([...order.items]);
      setEditReason("");
      setShowAddItem(false);
    }
    if (type === "replace") {
      setReplaceItemIdx(null);
      setReplaceProduct(null);
      setCustomerAgreed(false);
    }
    if (type === "refund") {
      setRefundReason("");
      setRefundAmount(order.total);
      setRefundMethod(order.paymentMethod);
      setRefundApprovedBy("");
    }
    if (type === "contact") {
      setContactMessage("");
    }
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedOrder(null);
    setRejectReason("");
    setCancelReason("");
  };

  const getNextActions = (status: string) => {
    switch (status) {
      case "Pending Payment": return [{ label: "Mark Paid", status: "Paid", icon: "ri-check-double-line", color: "success" }];
      case "Paid": return [{ label: "Accept", status: "Accepted", icon: "ri-hand-heart-line", color: "info" }];
      case "Accepted": return [{ label: "Start Prep", status: "Preparing", icon: "ri-loader-4-line", color: "warning" }];
      case "Preparing": return [{ label: "Mark Ready", status: "Ready for Pickup", icon: "ri-notification-3-line", color: "gold" }];
      case "Ready for Pickup": return [{ label: "Complete", status: "Completed", icon: "ri-check-line", color: "success" }];
      default: return [];
    }
  };

  const handleEditSave = () => {
    if (!editReason.trim()) {
      showToast("Edit reason is required", "danger");
      return;
    }
    const subtotal = editItems.reduce((sum, it) => sum + it.price * it.qty, 0);
    const tax = Math.round(subtotal * 0.12);
    const newTotal = subtotal + tax - (selectedOrder.discount || 0);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === selectedOrder.id
          ? { ...o, items: editItems, subtotal, tax, total: newTotal, notes: `${o.notes ? o.notes + " | " : ""}Edited: ${editReason}` }
          : o
      )
    );
    addActivityLog("Order Edited", `Order ${selectedOrder.id} edited by Receptionist Lisa. Reason: ${editReason}. New total: ${formatPeso(newTotal)}`);
    showToast("Order updated successfully");
    closeModal();
  };

  const handleReplaceItem = () => {
    if (replaceItemIdx === null || !replaceProduct || !customerAgreed) {
      showToast("Select item, replacement, and confirm customer agreement", "danger");
      return;
    }
    const newItems = [...selectedOrder.items];
    newItems[replaceItemIdx] = { name: replaceProduct.name, qty: newItems[replaceItemIdx].qty, price: replaceProduct.price };
    const subtotal = newItems.reduce((sum, it) => sum + it.price * it.qty, 0);
    const tax = Math.round(subtotal * 0.12);
    const newTotal = subtotal + tax - (selectedOrder.discount || 0);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === selectedOrder.id
          ? { ...o, items: newItems, subtotal, tax, total: newTotal, notes: `${o.notes ? o.notes + " | " : ""}Item replaced: ${selectedOrder.items[replaceItemIdx].name} -> ${replaceProduct.name}` }
          : o
      )
    );
    addActivityLog("Item Replaced", `Order ${selectedOrder.id}: ${selectedOrder.items[replaceItemIdx].name} replaced with ${replaceProduct.name}`);
    showToast("Item replaced successfully");
    closeModal();
  };

  const handleRefund = () => {
    if (!refundReason.trim() || !refundMethod || !refundApprovedBy) {
      showToast("All refund fields are required", "danger");
      return;
    }
    const newStatus = refundAmount < selectedOrder.total ? "Partially Refunded" : "Refunded";
    setOrders((prev) =>
      prev.map((o) =>
        o.id === selectedOrder.id
          ? { ...o, status: newStatus, notes: `${o.notes ? o.notes + " | " : ""}Refund: ${formatPeso(refundAmount)} via ${refundMethod}` }
          : o
      )
    );
    addActivityLog("Order Refunded", `Order ${selectedOrder.id} refunded ${formatPeso(refundAmount)} via ${refundMethod}. Approved by: ${refundApprovedBy}. Reason: ${refundReason}`);
    showToast(`Refund processed: ${newStatus}`);
    closeModal();
  };

  const handleCancel = () => {
    if (!cancelReason.trim()) {
      showToast("Cancel reason is required", "danger");
      return;
    }
    updateOrderStatus(selectedOrder.id, "Cancelled", `Cancelled: ${cancelReason}`);
    addActivityLog("Order Cancelled", `Order ${selectedOrder.id} cancelled. Reason: ${cancelReason}`);
    showToast("Order cancelled");
    closeModal();
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      showToast("Reject reason is required", "danger");
      return;
    }
    updateOrderStatus(selectedOrder.id, "Cancelled", `Rejected: ${rejectReason}`);
    addActivityLog("Order Rejected", `Order ${selectedOrder.id} rejected. Reason: ${rejectReason}`);
    showToast("Order rejected");
    closeModal();
  };

  const handleContact = () => {
    if (!contactMessage.trim()) {
      showToast("Message is required", "danger");
      return;
    }
    addActivityLog("Customer Contacted", `Order ${selectedOrder.id}: Message sent to ${getCustomerName(selectedOrder)} - "${contactMessage}"`);
    showToast("Message sent to customer");
    closeModal();
  };

  const handleStatusAction = (orderId: string, newStatus: string, label: string) => {
    updateOrderStatus(orderId, newStatus);
    addActivityLog(`Order ${label}`, `Order ${orderId} status changed to ${newStatus}`);
    showToast(`Order ${label.toLowerCase()}`);
  };

  const removeEditItem = (idx: number) => {
    setEditItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const changeEditQty = (idx: number, delta: number) => {
    setEditItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, qty: Math.max(1, it.qty + delta) } : it))
    );
  };

  const addItemToEdit = () => {
    if (!addItemProduct) return;
    const existing = editItems.find((it) => it.name === addItemProduct.name);
    if (existing) {
      setEditItems((prev) =>
        prev.map((it) => (it.name === addItemProduct.name ? { ...it, qty: it.qty + addItemQty } : it))
      );
    } else {
      setEditItems((prev) => [...prev, { name: addItemProduct.name, qty: addItemQty, price: addItemProduct.price }]);
    }
    setShowAddItem(false);
    setAddItemProduct(null);
    setAddItemQty(1);
  };

  const editSubtotal = editItems.reduce((sum, it) => sum + it.price * it.qty, 0);
  const editTax = Math.round(editSubtotal * 0.12);
  const editTotal = editSubtotal + editTax - (selectedOrder?.discount || 0);
  const balanceDiff = selectedOrder ? editTotal - selectedOrder.total : 0;

  return (
    <div className="space-y-4 h-full overflow-y-auto">
      {/* Search + Filter */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted" />
          <input
            type="text"
            placeholder="Search orders by ID, customer, or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 syngh-input-3d text-sm"
          />
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setStatusFilter("All")} className={`syngh-tab ${statusFilter === "All" ? "active" : ""} px-3 py-2 text-xs`}>
          All ({orders.length})
        </button>
        {onlineOrderStatuses.map((status) => (
          <button key={status} onClick={() => setStatusFilter(status)} className={`syngh-tab ${statusFilter === status ? "active" : ""} px-3 py-2 text-xs`}>
            {status} ({statusCounts[status] || 0})
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="syngh-table overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Items</th>
              <th>Pickup</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Notes</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td>
                  <p className="text-sm font-medium text-syngh-text">{order.id}</p>
                  <p className="text-xs text-syngh-textMuted">{order.orderDate}</p>
                </td>
                <td>
                  <p className="text-sm text-syngh-text">{getCustomerName(order)}</p>
                  <p className="text-xs text-syngh-textMuted">{getCustomerMobile(order)}</p>
                </td>
                <td>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${getTypeBadge(order.customerType)}`}>
                    {order.customerType}
                  </span>
                </td>
                <td>
                  <p className="text-sm text-syngh-text">{order.items.length} items</p>
                  <p className="text-xs text-syngh-textMuted truncate max-w-[140px]">
                    {order.items.map((i: any) => `${i.name} x${i.qty}`).join(", ")}
                  </p>
                </td>
                <td>
                  <p className="text-sm text-syngh-text">{order.pickupTime}</p>
                </td>
                <td>
                  <span className="text-xs text-syngh-textMuted">{order.paymentMethod}</span>
                </td>
                <td>
                  <span className={`${getStatusBadge(order.status)} text-xs`}>
                    <i className={`${getStatusIcon(order.status)} mr-1`} />{order.status}
                  </span>
                </td>
                <td>
                  <p className="text-xs text-syngh-textMuted truncate max-w-[100px]">{order.notes || "-"}</p>
                </td>
                <td className="text-right">
                  <div className="flex items-center justify-end gap-1 flex-wrap">
                    <button onClick={() => openModal(order, "view")} className="syngh-btn-icon view w-7 h-7" title="View">
                      <i className="ri-eye-line text-xs" />
                    </button>
                    {getNextActions(order.status).map((action) => (
                      <button
                        key={action.status}
                        onClick={() => handleStatusAction(order.id, action.status, action.label)}
                        className={`px-2 py-1 text-[10px] rounded-lg font-medium whitespace-nowrap ${
                          action.color === "success" ? "bg-syngh-success/10 text-syngh-success border border-syngh-success/20" :
                          action.color === "warning" ? "bg-syngh-warning/10 text-syngh-warning border border-syngh-warning/20" :
                          action.color === "gold" ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" :
                          "bg-syngh-info/10 text-syngh-info border border-syngh-info/20"
                        }`}
                      >
                        <i className={`${action.icon} mr-1`} />{action.label}
                      </button>
                    ))}
                    {!["Completed", "Cancelled", "Refunded", "Partially Refunded"].includes(order.status) && (
                      <>
                        <button onClick={() => openModal(order, "edit")} className="px-2 py-1 text-[10px] rounded-lg font-medium bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 whitespace-nowrap">
                          <i className="ri-edit-line mr-1" />Edit
                        </button>
                        <button onClick={() => openModal(order, "replace")} className="px-2 py-1 text-[10px] rounded-lg font-medium bg-syngh-info/10 text-syngh-info border border-syngh-info/20 whitespace-nowrap">
                          <i className="ri-exchange-line mr-1" />Replace
                        </button>
                        <button onClick={() => openModal(order, "contact")} className="px-2 py-1 text-[10px] rounded-lg font-medium bg-syngh-textMuted/10 text-syngh-textMuted border border-syngh-textMuted/20 whitespace-nowrap">
                          <i className="ri-customer-service-line mr-1" />Contact
                        </button>
                        <button onClick={() => openModal(order, "cancel")} className="px-2 py-1 text-[10px] rounded-lg font-medium bg-syngh-danger/10 text-syngh-danger border border-syngh-danger/20 whitespace-nowrap">
                          <i className="ri-close-line mr-1" />Cancel
                        </button>
                      </>
                    )}
                    {["Pending Payment", "Paid"].includes(order.status) && (
                      <button onClick={() => openModal(order, "reject")} className="px-2 py-1 text-[10px] rounded-lg font-medium bg-syngh-danger/10 text-syngh-danger border border-syngh-danger/20 whitespace-nowrap">
                        <i className="ri-close-circle-line mr-1" />Reject
                      </button>
                    )}
                    {["Completed", "Ready for Pickup", "Preparing"].includes(order.status) && (
                      <button onClick={() => openModal(order, "refund")} className="px-2 py-1 text-[10px] rounded-lg font-medium bg-syngh-danger/10 text-syngh-danger border border-syngh-danger/20 whitespace-nowrap">
                        <i className="ri-refund-line mr-1" />Refund
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-lg ${
          toast.type === "danger" ? "bg-syngh-danger text-white" : "bg-syngh-gold text-white"
        }`}>
          {toast.msg}
        </div>
      )}

      {/* View Modal */}
      {modalType === "view" && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={closeModal}>
          <div className="syngh-modal w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-syngh-text">Order Details</h3>
              <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
                <i className="ri-close-line text-xl" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-syngh-textMuted">Order ID</p><p className="text-sm font-medium text-syngh-text">{selectedOrder.id}</p></div>
                <div><p className="text-xs text-syngh-textMuted">Status</p><span className={`${getStatusBadge(selectedOrder.status)} text-xs`}>{selectedOrder.status}</span></div>
                <div><p className="text-xs text-syngh-textMuted">Customer</p><p className="text-sm text-syngh-text">{getCustomerName(selectedOrder)}</p></div>
                <div><p className="text-xs text-syngh-textMuted">Mobile</p><p className="text-sm text-syngh-text">{getCustomerMobile(selectedOrder)}</p></div>
                <div><p className="text-xs text-syngh-textMuted">Type</p><span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${getTypeBadge(selectedOrder.customerType)}`}>{selectedOrder.customerType}</span></div>
                <div><p className="text-xs text-syngh-textMuted">Pickup</p><p className="text-sm text-syngh-text">{selectedOrder.pickupTime}</p></div>
                <div><p className="text-xs text-syngh-textMuted">Payment</p><p className="text-sm text-syngh-text">{selectedOrder.paymentMethod}</p></div>
                <div><p className="text-xs text-syngh-textMuted">Order Date</p><p className="text-sm text-syngh-text">{selectedOrder.orderDate}</p></div>
              </div>
              <div className="border-t border-syngh-border pt-3">
                <p className="text-sm font-medium text-syngh-text mb-2">Items</p>
                {selectedOrder.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between py-1">
                    <span className="text-sm text-syngh-text">{item.name} x{item.qty}</span>
                    <span className="text-sm text-syngh-text">{formatPeso(item.price * item.qty)}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-syngh-border pt-2 mt-2">
                  <span className="text-sm font-medium text-syngh-text">Subtotal</span>
                  <span className="text-sm text-syngh-text">{formatPeso(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-syngh-textMuted">Discount</span>
                  <span className="text-sm text-syngh-text">{formatPeso(selectedOrder.discount || 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-syngh-textMuted">Tax</span>
                  <span className="text-sm text-syngh-text">{formatPeso(selectedOrder.tax)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-syngh-text">Total</span>
                  <span className="text-base font-bold text-syngh-gold">{formatPeso(selectedOrder.total)}</span>
                </div>
              </div>
              {selectedOrder.notes && (
                <div className="bg-syngh-bg rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Notes</p>
                  <p className="text-sm text-syngh-text">{selectedOrder.notes}</p>
                </div>
              )}
              <div className="flex gap-2">
                <button className="flex-1 py-2 text-sm syngh-btn-secondary"><i className="ri-printer-line mr-1" />Print</button>
                <button className="flex-1 py-2 text-sm syngh-btn-primary"><i className="ri-mail-send-line mr-1" />Resend</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {modalType === "edit" && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={closeModal}>
          <div className="syngh-modal w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-syngh-text">Edit Order</h3>
              <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold"><i className="ri-close-line text-xl" /></button>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                {editItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-syngh-bg rounded-lg p-3">
                    <div className="flex-1">
                      <p className="text-sm text-syngh-text">{item.name}</p>
                      <p className="text-xs text-syngh-textMuted">{formatPeso(item.price)} each</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => changeEditQty(idx, -1)} className="w-7 h-7 flex items-center justify-center rounded bg-white border border-syngh-border text-syngh-text"><i className="ri-subtract-line" /></button>
                      <span className="w-8 text-center text-sm text-syngh-text">{item.qty}</span>
                      <button onClick={() => changeEditQty(idx, 1)} className="w-7 h-7 flex items-center justify-center rounded bg-white border border-syngh-border text-syngh-text"><i className="ri-add-line" /></button>
                    </div>
                    <button onClick={() => removeEditItem(idx)} className="w-7 h-7 flex items-center justify-center text-syngh-danger"><i className="ri-delete-bin-line" /></button>
                  </div>
                ))}
                {editItems.length === 0 && <p className="text-sm text-syngh-textMuted text-center py-4">No items. Add at least one.</p>}
              </div>
              {!showAddItem ? (
                <button onClick={() => setShowAddItem(true)} className="w-full py-2 text-sm border border-dashed border-syngh-border rounded-lg text-syngh-textMuted hover:text-syngh-gold hover:border-syngh-gold transition-colors">
                  <i className="ri-add-line mr-1" />Add Item
                </button>
              ) : (
                <div className="bg-syngh-bg rounded-lg p-3 space-y-2">
                  <label className="text-xs text-syngh-textMuted">Select Product</label>
                  <select onChange={(e) => setAddItemProduct(posProducts.find((p) => p.id === Number(e.target.value)) || null)} className="w-full px-3 py-2 syngh-input-3d text-sm">
                    <option value="">Choose product...</option>
                    {posProducts.map((p) => <option key={p.id} value={p.id}>{p.name} - {formatPeso(p.price)}</option>)}
                  </select>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-syngh-textMuted">Qty</label>
                    <input type="number" min={1} value={addItemQty} onChange={(e) => setAddItemQty(Math.max(1, Number(e.target.value)))} className="w-20 px-3 py-1 syngh-input-3d text-sm" />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowAddItem(false)} className="flex-1 py-1.5 text-xs text-syngh-textMuted border border-syngh-border rounded-lg">Cancel</button>
                    <button onClick={addItemToEdit} className="flex-1 py-1.5 text-xs syngh-btn-primary">Add</button>
                  </div>
                </div>
              )}
              <div className="border-t border-syngh-border pt-3 space-y-1">
                <div className="flex justify-between text-sm"><span className="text-syngh-textMuted">Old Total</span><span className="text-syngh-text">{formatPeso(selectedOrder.total)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-syngh-textMuted">New Total</span><span className="font-medium text-syngh-gold">{formatPeso(editTotal)}</span></div>
                {balanceDiff !== 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-syngh-textMuted">{balanceDiff > 0 ? "Balance Due" : "Refund Due"}</span>
                    <span className={`font-medium ${balanceDiff > 0 ? "text-syngh-danger" : "text-syngh-success"}`}>{formatPeso(Math.abs(balanceDiff))}</span>
                  </div>
                )}
              </div>
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Edit Reason <span className="text-syngh-danger">*</span></label>
                <textarea value={editReason} onChange={(e) => setEditReason(e.target.value)} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm" rows={2} placeholder="Why is this order being edited?" />
              </div>
              <div className="flex gap-2">
                <button onClick={closeModal} className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg">Cancel</button>
                <button onClick={handleEditSave} className="flex-1 py-2 text-sm syngh-btn-primary">Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Replace Modal */}
      {modalType === "replace" && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={closeModal}>
          <div className="syngh-modal w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-syngh-text">Replace Item</h3>
              <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold"><i className="ri-close-line text-xl" /></button>
            </div>
            <div className="space-y-4">
              <div className="bg-syngh-bg rounded-lg p-3">
                <p className="text-xs text-syngh-textMuted">Customer</p>
                <p className="text-sm font-medium text-syngh-text">{getCustomerName(selectedOrder)}</p>
                <p className="text-xs text-syngh-text">{getCustomerMobile(selectedOrder)}</p>
              </div>
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Item to Replace</label>
                <select onChange={(e) => setReplaceItemIdx(Number(e.target.value))} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm">
                  <option value="">Select item...</option>
                  {selectedOrder.items.map((item: any, idx: number) => (
                    <option key={idx} value={idx}>{item.name} x{item.qty}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Replacement Product</label>
                <select onChange={(e) => setReplaceProduct(posProducts.find((p) => p.id === Number(e.target.value)) || null)} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm">
                  <option value="">Choose replacement...</option>
                  {posProducts.map((p) => <option key={p.id} value={p.id}>{p.name} - {formatPeso(p.price)}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={customerAgreed} onChange={(e) => setCustomerAgreed(e.target.checked)} className="w-4 h-4 accent-syngh-gold" />
                <span className="text-sm text-syngh-text">Customer agreed to replace item</span>
              </label>
              {replaceItemIdx !== null && replaceProduct && (
                <div className="bg-syngh-bg rounded-lg p-3">
                  <p className="text-xs text-syngh-textMuted">Price difference</p>
                  <p className="text-sm text-syngh-text">
                    {formatPeso(replaceProduct.price - selectedOrder.items[replaceItemIdx].price)} per unit
                  </p>
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={closeModal} className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg">Cancel</button>
                <button onClick={handleReplaceItem} className="flex-1 py-2 text-sm syngh-btn-primary">Replace Item</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {modalType === "contact" && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={closeModal}>
          <div className="syngh-modal w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-syngh-text">Contact Customer</h3>
              <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold"><i className="ri-close-line text-xl" /></button>
            </div>
            <div className="space-y-4">
              <div className="bg-syngh-bg rounded-lg p-3">
                <p className="text-xs text-syngh-textMuted">To</p>
                <p className="text-sm font-medium text-syngh-text">{getCustomerName(selectedOrder)}</p>
                <p className="text-xs text-syngh-text">{getCustomerMobile(selectedOrder)}</p>
              </div>
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Message</label>
                <textarea value={contactMessage} onChange={(e) => setContactMessage(e.target.value)} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm" rows={3} placeholder="Enter message to customer..." />
              </div>
              <div className="flex gap-2">
                <button onClick={closeModal} className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg">Cancel</button>
                <button onClick={handleContact} className="flex-1 py-2 text-sm syngh-btn-primary">Send Message</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {modalType === "cancel" && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={closeModal}>
          <div className="syngh-modal w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-4">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-syngh-danger/10 border border-syngh-danger/20 mx-auto mb-3">
                <i className="ri-close-line text-syngh-danger text-xl" />
              </div>
              <h3 className="text-lg font-semibold text-syngh-text">Cancel Order</h3>
              <p className="text-sm text-syngh-textMuted">{selectedOrder.id}</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Cancel Reason <span className="text-syngh-danger">*</span></label>
                <textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm" rows={3} placeholder="Enter cancellation reason..." />
              </div>
              <div className="flex gap-2">
                <button onClick={closeModal} className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg">Cancel</button>
                <button onClick={handleCancel} className="flex-1 py-2 text-sm syngh-btn-danger">Cancel Order</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {modalType === "reject" && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={closeModal}>
          <div className="syngh-modal w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-4">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-syngh-danger/10 border border-syngh-danger/20 mx-auto mb-3">
                <i className="ri-close-line text-syngh-danger text-xl" />
              </div>
              <h3 className="text-lg font-semibold text-syngh-text">Reject Order</h3>
              <p className="text-sm text-syngh-textMuted">{selectedOrder.id}</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Reject Reason <span className="text-syngh-danger">*</span></label>
                <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm" rows={3} placeholder="Enter rejection reason..." />
              </div>
              <div className="flex gap-2">
                <button onClick={closeModal} className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg">Cancel</button>
                <button onClick={handleReject} className="flex-1 py-2 text-sm syngh-btn-danger">Reject Order</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {modalType === "refund" && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={closeModal}>
          <div className="syngh-modal w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-syngh-text">Process Refund</h3>
              <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold"><i className="ri-close-line text-xl" /></button>
            </div>
            <div className="space-y-4">
              <div className="bg-syngh-bg rounded-lg p-3">
                <p className="text-xs text-syngh-textMuted">Order</p>
                <p className="text-sm font-medium text-syngh-text">{selectedOrder.id}</p>
                <p className="text-xs text-syngh-text">Total: {formatPeso(selectedOrder.total)}</p>
              </div>
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Refund Reason <span className="text-syngh-danger">*</span></label>
                <select value={refundReason} onChange={(e) => setRefundReason(e.target.value)} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm">
                  <option value="">Select reason...</option>
                  <option value="Wrong item delivered">Wrong item delivered</option>
                  <option value="Customer changed mind">Customer changed mind</option>
                  <option value="Item out of stock">Item out of stock</option>
                  <option value="Damaged item">Damaged item</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Refund Amount <span className="text-syngh-danger">*</span></label>
                <input type="number" value={refundAmount} onChange={(e) => setRefundAmount(Math.max(0, Math.min(Number(e.target.value), selectedOrder.total)))} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm" />
                <p className="text-xs text-syngh-textMuted mt-1">Max: {formatPeso(selectedOrder.total)}</p>
              </div>
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Refund Method <span className="text-syngh-danger">*</span></label>
                <select value={refundMethod} onChange={(e) => setRefundMethod(e.target.value)} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm">
                  <option value="">Select method...</option>
                  <option value="Cash">Cash</option>
                  <option value="GCash">GCash</option>
                  <option value="Maya">Maya</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Member Wallet">Member Wallet</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-syngh-textMuted uppercase tracking-wider">Approved By <span className="text-syngh-danger">*</span></label>
                <select value={refundApprovedBy} onChange={(e) => setRefundApprovedBy(e.target.value)} className="w-full mt-1 px-3 py-2 syngh-input-3d text-sm">
                  <option value="">Select staff...</option>
                  <option value="Receptionist Lisa">Receptionist Lisa</option>
                  <option value="Coach Mark">Coach Mark</option>
                  <option value="Coach Anna">Coach Anna</option>
                  <option value="Manager Ryan">Manager Ryan</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button onClick={closeModal} className="flex-1 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg">Cancel</button>
                <button onClick={handleRefund} className="flex-1 py-2 text-sm syngh-btn-danger">Process Refund</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}