import { useState } from "react";
import { orderHistory } from "@/mocks/posInventory";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function OrderHistoryTab() {
  const [orders] = useState(orderHistory);
  const [typeFilter, setTypeFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<typeof orderHistory[0] | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const filteredOrders = orders.filter((o) => {
    const matchType = typeFilter === "All" || o.type === typeFilter;
    const matchSearch = o.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.memberName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchType && matchSearch;
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Member": return "text-syngh-info bg-syngh-info/10 border-syngh-info/20";
      case "Walk-in": return "text-syngh-text bg-syngh-bg border-syngh-border";
      case "Staff": return "text-syngh-gold bg-syngh-gold/10 border-syngh-gold/20";
      default: return "text-syngh-textMuted bg-syngh-bg border-syngh-border";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-syngh-textDark">
            <i className="ri-search-line text-sm" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search orders..."
            className="w-full pl-9 pr-4 py-2 syngh-input-3d text-sm"
          />
        </div>
        <div className="flex gap-2">
          {["All", "Walk-in", "Member", "Staff"].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`syngh-tab ${typeFilter === t ? "active" : ""} px-3 py-2 text-xs`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="syngh-table overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Discount</th>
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
                  <p className="text-sm text-syngh-text">{order.memberName || order.customerName || order.staffName}</p>
                  <p className="text-xs text-syngh-textMuted">{order.customerMobile}</p>
                </td>
                <td>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-medium border ${getTypeColor(order.type)}`}>
                    {order.type}
                  </span>
                </td>
                <td>
                  <p className="text-sm text-syngh-text">{order.items.length} items</p>
                </td>
                <td>
                  <p className="text-sm font-medium text-syngh-gold">{formatPeso(order.total)}</p>
                </td>
                <td>
                  <span className="text-xs text-syngh-textMuted">{order.paymentMethod}</span>
                </td>
                <td>
                  {order.discount > 0 ? (
                    <span className="text-xs text-syngh-gold">-{formatPeso(order.discount)}</span>
                  ) : (
                    <span className="text-xs text-syngh-textMuted">None</span>
                  )}
                </td>
                <td className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => { setSelectedOrder(order); setShowDetail(true); }}
                      className="syngh-btn-icon view w-7 h-7"
                    >
                      <i className="ri-eye-line text-xs" />
                    </button>
                    <button className="syngh-btn-icon print w-7 h-7">
                      <i className="ri-printer-line text-xs" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {showDetail && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowDetail(false)}>
          <div className="syngh-modal w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-syngh-text">Order Details</h3>
              <button onClick={() => setShowDetail(false)} className="w-8 h-8 flex items-center justify-center text-syngh-textMuted hover:text-syngh-gold">
                <i className="ri-close-line text-xl" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Order ID</span>
                <span className="text-sm font-medium text-syngh-text">{selectedOrder.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Customer</span>
                <span className="text-sm font-medium text-syngh-text">{selectedOrder.memberName || selectedOrder.customerName || selectedOrder.staffName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Type</span>
                <span className={`px-2 py-1 rounded-full text-[10px] font-medium border ${getTypeColor(selectedOrder.type)}`}>{selectedOrder.type}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Date</span>
                <span className="text-sm text-syngh-text">{selectedOrder.orderDate}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Payment</span>
                <span className="text-sm text-syngh-text">{selectedOrder.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-syngh-textMuted">Cashier</span>
                <span className="text-sm text-syngh-text">{selectedOrder.cashier}</span>
              </div>
              <div className="border-t border-syngh-border pt-3">
                <p className="text-sm font-medium text-syngh-text mb-2">Items</p>
                {selectedOrder.items.map((item, idx) => (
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
                  <span className="text-sm text-syngh-gold">-{formatPeso(selectedOrder.discount)}</span>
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
                <button className="flex-1 py-2 text-sm syngh-btn-secondary">
                  <i className="ri-printer-line mr-1" /> Print Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}