import { useState } from "react";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import { DashboardCard } from "@/components/feature/DashboardComponents";
import { salaryData } from "@/mocks/gymOwnerExtended";
import ExportActions from "@/components/feature/ExportActions";
import DocumentActions from "@/components/feature/DocumentActions";
import DocumentViewModal from "@/components/feature/DocumentViewModal";

const formatPeso = (amount: number) => {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
};

const salaryTabs = [
  { id: "structure", label: "Salary Structure" },
  { id: "attendance", label: "Attendance" },
  { id: "generate", label: "Generate Salary" },
  { id: "logs", label: "Salary Logs" },
];

export default function SalaryPage() {
  const [activeTab, setActiveTab] = useState("structure");
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<typeof salaryData[0] | null>(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [viewPayslip, setViewPayslip] = useState<typeof salaryData[0] | null>(null);

  const totalBasic = salaryData.reduce((sum, s) => sum + s.basicSalary, 0);
  const totalCommission = salaryData.reduce((sum, s) => sum + s.commission, 0);
  const totalDeductions = salaryData.reduce((sum, s) => sum + s.deductions, 0);
  const totalBonus = salaryData.reduce((sum, s) => sum + s.bonus, 0);
  const totalNet = salaryData.reduce((sum, s) => sum + s.netSalary, 0);

  const handleViewPayslip = (staff: typeof salaryData[0]) => {
    setSelectedStaff(staff);
    setShowPayslipModal(true);
  };
  const handleViewFull = (staff: typeof salaryData[0]) => {
    setViewPayslip(staff);
  };

  return (
    <GymOwnerLayout title="Salary" subtitle="Staff salary and commission management" headerActions={
      <div className="flex items-center gap-2">
        <ExportActions moduleName="Salary" recordName="Salary Report" data={salaryData as unknown as Record<string, unknown>[]} fileName="salary_report" variant="btn" />
        <button onClick={() => setShowGenerateModal(true)} className="flex items-center gap-2 px-4 py-2 bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 rounded-lg text-sm font-medium hover:bg-syngh-gold/20 transition-all">
          <i className="ri-money-cny-circle-line" /> Generate Salary
        </button>
      </div>
    }>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <DashboardCard title="Total Basic" value={formatPeso(totalBasic)} icon="ri-wallet-line" color="gold" />
          <DashboardCard title="Commission" value={formatPeso(totalCommission)} icon="ri-bar-chart-line" color="success" />
          <DashboardCard title="Deductions" value={formatPeso(totalDeductions)} icon="ri-arrow-down-line" color="danger" />
          <DashboardCard title="Bonus" value={formatPeso(totalBonus)} icon="ri-gift-line" color="warning" />
          <DashboardCard title="Net Salary" value={formatPeso(totalNet)} icon="ri-calculator-line" color="info" />
        </div>

        <div className="bg-syngh-card border border-syngh-border rounded-lg p-4">
          <div className="flex flex-wrap gap-2">
            {salaryTabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-3 py-2 rounded-lg text-sm transition-all ${
                activeTab === tab.id ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20" : "bg-syngh-bg text-syngh-textMuted border border-syngh-border hover:text-syngh-text"
              }`}>{tab.label}</button>
            ))}
          </div>
        </div>

        {activeTab === "structure" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Staff</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Role</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Basic Salary</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Commission</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Deductions</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Bonus</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Net Salary</th>
                    <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Payslip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {salaryData.map((staff) => (
                    <tr key={staff.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center">
                            <i className="ri-user-line text-syngh-gold text-xs" />
                          </div>
                          <p className="text-sm font-medium text-white whitespace-nowrap">{staff.name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">{staff.role}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-white whitespace-nowrap">{formatPeso(staff.basicSalary)}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-syngh-success whitespace-nowrap">{formatPeso(staff.commission)}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-syngh-danger whitespace-nowrap">{formatPeso(staff.deductions)}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm text-syngh-warning whitespace-nowrap">{formatPeso(staff.bonus)}</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm font-bold text-syngh-gold whitespace-nowrap">{formatPeso(staff.netSalary)}</span></td>
                      <td className="px-4 py-3 text-center">
                        <DocumentActions
                          moduleName="Salary"
                          documentTitle={`Payslip - ${staff.name}`}
                          documentId={`PS-${staff.id}`}
                          onView={() => handleViewFull(staff)}
                          variant="compact"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "attendance" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg p-8 text-center">
            <div className="w-16 h-16 flex items-center justify-center rounded-full bg-syngh-gold/10 border border-syngh-gold/20 mx-auto mb-4">
              <i className="ri-calendar-check-line text-syngh-gold text-2xl" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Staff Attendance</h3>
            <p className="text-sm text-syngh-textMuted">Attendance tracking for salary calculation will be shown here</p>
          </div>
        )}

        {activeTab === "generate" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg p-8 text-center">
            <div className="w-16 h-16 flex items-center justify-center rounded-full bg-syngh-gold/10 border border-syngh-gold/20 mx-auto mb-4">
              <i className="ri-money-cny-circle-line text-syngh-gold text-2xl" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Generate Salary</h3>
            <p className="text-sm text-syngh-text-muted mb-4">Generate monthly salary for all staff</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto mb-4">
              <div className="text-left">
                <label className="block text-sm text-syngh-textMuted mb-2">Month</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>January</option>
                  <option>February</option>
                  <option>March</option>
                  <option>April</option>
                  <option>May</option>
                  <option>June</option>
                </select>
              </div>
              <div className="text-left">
                <label className="block text-sm text-syngh-textMuted mb-2">Year</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>2026</option>
                  <option>2025</option>
                </select>
              </div>
              <div className="text-left">
                <label className="block text-sm text-syngh-textMuted mb-2">Branch</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>All</option>
                  <option>Makati Main</option>
                </select>
              </div>
            </div>
            <button onClick={() => setShowGenerateModal(true)} className="px-6 py-2 bg-syngh-gold text-syngh-bg text-sm font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">
              Generate Salary
            </button>
          </div>
        )}

        {activeTab === "logs" && (
          <div className="bg-syngh-card border border-syngh-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-syngh-bg/50 border-b border-syngh-border">
                  <tr>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Staff</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Month</th>
                    <th className="text-right text-xs font-medium text-syngh-textMuted px-4 py-3">Net Salary</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-syngh-textMuted px-4 py-3">Generated</th>
                    <th className="text-center text-xs font-medium text-syngh-textMuted px-4 py-3">Payslip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-syngh-border">
                  {salaryData.map((staff) => (
                    <tr key={staff.id} className="hover:bg-syngh-cardHover/50 transition-colors">
                      <td className="px-4 py-3"><p className="text-sm font-medium text-white whitespace-nowrap">{staff.name}</p></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">June 2026</span></td>
                      <td className="px-4 py-3 text-right"><span className="text-sm font-medium text-syngh-gold whitespace-nowrap">{formatPeso(staff.netSalary)}</span></td>
                      <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-syngh-success/10 text-syngh-success">Paid</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-syngh-textMuted whitespace-nowrap">2026-06-01</span></td>
                      <td className="px-4 py-3 text-center">
                        <DocumentActions
                          moduleName="Salary"
                          documentTitle={`Payslip - ${staff.name} - June 2026`}
                          documentId={`PS-LOG-${staff.id}`}
                          onView={() => handleViewFull(staff)}
                          variant="compact"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showPayslipModal && selectedStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Payslip</h2>
              <button onClick={() => setShowPayslipModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="text-center pb-4 border-b border-syngh-border">
                <p className="text-sm text-syngh-gold font-medium">Gold Fitness Manila</p>
                <p className="text-xs text-syngh-textMuted">Payslip for June 2026</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-textMuted">Employee</span><span className="text-sm font-medium text-white">{selectedStaff.name}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-textMuted">Role</span><span className="text-sm font-medium text-white">{selectedStaff.role}</span></div>
              </div>
              <div className="border-t border-syngh-border pt-4 space-y-2">
                <p className="text-xs font-medium text-syngh-gold uppercase tracking-wider">Earnings</p>
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-text">Basic Salary</span><span className="text-sm text-white">{formatPeso(selectedStaff.basicSalary)}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-text">Commission</span><span className="text-sm text-syngh-success">+{formatPeso(selectedStaff.commission)}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-text">Bonus</span><span className="text-sm text-syngh-success">+{formatPeso(selectedStaff.bonus)}</span></div>
              </div>
              <div className="border-t border-syngh-border pt-4 space-y-2">
                <p className="text-xs font-medium text-syngh-danger uppercase tracking-wider">Deductions</p>
                <div className="flex items-center justify-between"><span className="text-sm text-syngh-text">Total Deductions</span><span className="text-sm text-syngh-danger">-{formatPeso(selectedStaff.deductions)}</span></div>
              </div>
              <div className="border-t border-syngh-border pt-4">
                <div className="flex items-center justify-between"><span className="text-sm font-bold text-white">Net Salary</span><span className="text-lg font-bold text-syngh-gold">{formatPeso(selectedStaff.netSalary)}</span></div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowPayslipModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Close</button>
              <button className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">Print</button>
            </div>
          </div>
        </div>
      )}

      {/* Full Payslip Document View Modal */}
      <DocumentViewModal
        open={!!viewPayslip}
        onClose={() => setViewPayslip(null)}
        documentTitle={viewPayslip ? `Payslip - ${viewPayslip.name}` : ""}
        documentId={viewPayslip ? `PS-${viewPayslip.id}-JUN2026` : ""}
        moduleName="Salary"
        gymName="Gold Fitness Manila"
        createdBy="Anna Lim"
        approvedBy="Carlos Reyes"
        dateTime="June 2026"
      >
        {viewPayslip && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white text-center border-b border-syngh-border pb-3">PAYSLIP - JUNE 2026</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Employee</p>
                <p className="text-sm font-medium text-white">{viewPayslip.name}</p>
              </div>
              <div className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: "1px solid var(--syngh-border)" }}>
                <p className="text-xs text-syngh-textMuted mb-1">Role</p>
                <p className="text-sm font-medium text-white">{viewPayslip.role}</p>
              </div>
            </div>
            <div className="space-y-2 border-t border-syngh-border pt-3">
              <p className="text-xs font-medium text-syngh-gold uppercase tracking-wider">Earnings</p>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Basic Salary</span><span className="text-sm text-white">{formatPeso(viewPayslip.basicSalary)}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Commission</span><span className="text-sm text-syngh-success">+{formatPeso(viewPayslip.commission)}</span></div>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Bonus</span><span className="text-sm text-syngh-success">+{formatPeso(viewPayslip.bonus)}</span></div>
            </div>
            <div className="space-y-2 border-t border-syngh-border pt-3">
              <p className="text-xs font-medium text-syngh-danger uppercase tracking-wider">Deductions</p>
              <div className="flex justify-between"><span className="text-sm text-syngh-textMuted">Total Deductions</span><span className="text-sm text-syngh-danger">-{formatPeso(viewPayslip.deductions)}</span></div>
            </div>
            <div className="flex justify-between border-t border-syngh-border pt-3">
              <span className="text-sm font-bold text-white">Net Salary</span>
              <span className="text-lg font-bold text-syngh-gold">{formatPeso(viewPayslip.netSalary)}</span>
            </div>
          </div>
        )}
      </DocumentViewModal>

      {showGenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
              <h2 className="text-lg font-semibold text-white">Generate Salary</h2>
              <button onClick={() => setShowGenerateModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-syngh-gold transition-colors"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-6 grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Month</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>June 2026</option>
                  <option>May 2026</option>
                  <option>April 2026</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-syngh-textMuted mb-2">Branch</label>
                <select className="w-full px-4 py-2.5 syngh-input-3d text-sm">
                  <option>All Branches</option>
                  <option>Makati Main</option>
                </select>
              </div>
              <div className="bg-syngh-bg border border-syngh-border rounded-lg p-4">
                <p className="text-sm text-syngh-textMuted mb-2">Staff to generate: {salaryData.length}</p>
                <p className="text-sm text-syngh-textMuted">Total estimated: {formatPeso(totalNet)}</p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-syngh-border flex justify-end gap-3">
              <button onClick={() => setShowGenerateModal(false)} className="px-4 py-2 text-sm text-syngh-textMuted border border-syngh-border rounded-lg hover:text-syngh-gold transition-colors">Cancel</button>
              <button onClick={() => setShowGenerateModal(false)} className="px-4 py-2 text-sm bg-syngh-gold text-syngh-bg font-medium rounded-lg hover:bg-syngh-goldDark transition-colors">Generate</button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}