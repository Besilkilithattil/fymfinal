import { useState } from "react";
import { formatPeso, clientBehaviorInsights } from "@/mocks/salesReports";
import ExportActions from "@/components/feature/ExportActions";

export default function ClientBehaviorTab() {
  const [activeSection, setActiveSection] = useState<string>("overview");

  const sections = [
    { id: "overview", label: "Overview", icon: "ri-dashboard-line" },
    { id: "topSpenders", label: "Top Spenders", icon: "ri-vip-crown-line" },
    { id: "unpaidDues", label: "Unpaid Dues", icon: "ri-time-line" },
    { id: "addOnBuyers", label: "Add-on Buyers", icon: "ri-add-circle-line" },
    { id: "cafeBuyers", label: "Cafe Buyers", icon: "ri-shopping-bag-line" },
  ];

  return (
    <div className="space-y-6">
      {/* Section Navigation */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`syngh-tab px-4 py-2.5 ${activeSection === s.id ? "active" : ""}`}
            >
              <i className={`${s.icon} mr-1.5`} />
              {s.label}
            </button>
          ))}
        </div>
        <ExportActions
          moduleName="Reports"
          recordName="Client Behavior"
          data={clientBehaviorInsights.topSpendingMembers as unknown as Record<string, unknown>[]}
          fileName="client_behavior"
          variant="btn"
        />
      </div>

      {/* Overview Section */}
      {activeSection === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="syngh-kpi-premium gold">
              <div className="flex items-center gap-3 mb-2">
                <div className="icon-box gold"><i className="ri-trophy-line text-base" /></div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Most Purchased Plan</p>
                  <p className="text-base font-bold text-syngh-text">{clientBehaviorInsights.mostPurchasedPlan}</p>
                </div>
              </div>
              <p className="text-xs text-syngh-textMuted">{clientBehaviorInsights.mostPurchasedPlanCount} sales</p>
            </div>
            <div className="syngh-kpi-premium info">
              <div className="flex items-center gap-3 mb-2">
                <div className="icon-box info"><i className="ri-calendar-check-line text-base" /></div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Common Renewal Period</p>
                  <p className="text-base font-bold text-syngh-text">{clientBehaviorInsights.mostCommonRenewalPeriod}</p>
                </div>
              </div>
              <p className="text-xs text-syngh-textMuted">Most popular</p>
            </div>
            <div className="syngh-kpi-premium success">
              <div className="flex items-center gap-3 mb-2">
                <div className="icon-box success"><i className="ri-money-cny-circle-line text-base" /></div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Avg Spend / Member</p>
                  <p className="text-base font-bold text-syngh-text">{formatPeso(clientBehaviorInsights.averageSpendPerMember)}</p>
                </div>
              </div>
              <p className="text-xs text-syngh-textMuted">Per member</p>
            </div>
            <div className="syngh-kpi-premium warning">
              <div className="flex items-center gap-3 mb-2">
                <div className="icon-box warning"><i className="ri-user-add-line text-base" /></div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Add-on Buyers</p>
                  <p className="text-base font-bold text-syngh-text">{clientBehaviorInsights.membersBuyingAddOns}</p>
                </div>
              </div>
              <p className="text-xs text-syngh-textMuted">Members</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="syngh-kpi-premium danger">
              <div className="flex items-center gap-3 mb-2">
                <div className="icon-box danger"><i className="ri-alert-line text-base" /></div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Members with Unpaid Dues</p>
                  <p className="text-base font-bold text-syngh-text">{clientBehaviorInsights.membersWithUnpaidDues}</p>
                </div>
              </div>
              <p className="text-xs text-syngh-textMuted">{formatPeso(clientBehaviorInsights.totalUnpaidDues)} total due</p>
            </div>
            <div className="syngh-kpi-premium muted">
              <div className="flex items-center gap-3 mb-2">
                <div className="icon-box muted"><i className="ri-shopping-bag-line text-base" /></div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Cafe Product Buyers</p>
                  <p className="text-base font-bold text-syngh-text">{clientBehaviorInsights.membersBuyingCafeProductsCount}</p>
                </div>
              </div>
              <p className="text-xs text-syngh-textMuted">Members</p>
            </div>
            <div className="syngh-kpi-premium warning">
              <div className="flex items-center gap-3 mb-2">
                <div className="icon-box warning"><i className="ri-user-unfollow-line text-base" /></div>
                <div>
                  <p className="text-xs text-syngh-textMuted">Inactive High Spenders</p>
                  <p className="text-base font-bold text-syngh-text">{clientBehaviorInsights.inactiveMembersWithHighSpending}</p>
                </div>
              </div>
              <p className="text-xs text-syngh-textMuted">Re-engagement opportunity</p>
            </div>
          </div>
        </div>
      )}

      {/* Top Spenders */}
      {activeSection === "topSpenders" && (
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Top Spending Members</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="syngh-table w-full">
              <thead>
                <tr>
                  <th>Member</th>
                  <th className="text-right">Total Spent</th>
                  <th>Last Purchase</th>
                  <th>Favorite Plan</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clientBehaviorInsights.topSpendingMembers.map((m, i) => (
                  <tr key={i}>
                    <td className="font-medium">{m.member}</td>
                    <td className="text-right font-bold text-syngh-gold">{formatPeso(m.totalSpent)}</td>
                    <td>{m.lastPurchase}</td>
                    <td><span className="badge-gold text-xs">{m.favoritePlan}</span></td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="syngh-btn-icon view" title="View Member"><i className="ri-eye-line" /></button>
                        <button className="syngh-btn-icon whatsapp" title="WhatsApp"><i className="ri-whatsapp-line" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Unpaid Dues */}
      {activeSection === "unpaidDues" && (
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Members with Unpaid Dues</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="syngh-table w-full">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Mobile</th>
                  <th className="text-right">Due Amount</th>
                  <th>Due Date</th>
                  <th className="text-right">Days Overdue</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clientBehaviorInsights.membersWithUnpaidDuesList.map((m, i) => (
                  <tr key={i}>
                    <td className="font-medium">{m.member}</td>
                    <td className="text-sm text-syngh-textMuted">{m.mobile}</td>
                    <td className="text-right font-bold text-syngh-danger">{formatPeso(m.dueAmount)}</td>
                    <td>{m.dueDate}</td>
                    <td className="text-right">
                      <span className={`text-sm font-bold ${m.daysOverdue > 7 ? "text-syngh-danger" : "text-syngh-warning"}`}>
                        {m.daysOverdue} days
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="syngh-btn-icon view" title="View"><i className="ri-eye-line" /></button>
                        <button className="syngh-btn-icon renew" title="Receive Payment"><i className="ri-money-cny-circle-line" /></button>
                        <button className="syngh-btn-icon whatsapp" title="WhatsApp Reminder"><i className="ri-whatsapp-line" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add-on Buyers */}
      {activeSection === "addOnBuyers" && (
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Members Buying Add-ons</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="syngh-table w-full">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Add-ons Purchased</th>
                  <th className="text-right">Total Add-on Spend</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clientBehaviorInsights.membersBuyingAddOnsList.map((m, i) => (
                  <tr key={i}>
                    <td className="font-medium">{m.member}</td>
                    <td className="text-sm">{m.addOns}</td>
                    <td className="text-right font-bold text-syngh-gold">{formatPeso(m.totalAddOnSpend)}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="syngh-btn-icon view" title="View"><i className="ri-eye-line" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cafe Buyers */}
      {activeSection === "cafeBuyers" && (
        <div className="syngh-card-elevated p-5">
          <div className="syngh-section-title mb-4">
            <div className="accent-line" />
            <h2>Members Buying Cafe Products</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="syngh-table w-full">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Products Purchased</th>
                  <th className="text-right">Total Spend</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clientBehaviorInsights.membersBuyingCafeProducts.map((m, i) => (
                  <tr key={i}>
                    <td className="font-medium">{m.member}</td>
                    <td className="text-sm">{m.products}</td>
                    <td className="text-right font-bold text-syngh-gold">{formatPeso(m.totalSpend)}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="syngh-btn-icon view" title="View"><i className="ri-eye-line" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}