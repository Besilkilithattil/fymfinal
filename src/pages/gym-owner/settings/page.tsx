import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GymOwnerLayout from "@/components/feature/GymOwnerLayout";
import {
  roles, users, loggedInUsers, orgDetails, units, taxes, coupons,
  smsTemplates, batches, aiTimezones, aiWeekzones, auditTrail,
  backupInfo, planMaster, branches, whiteLabel, inquiryTypes,
  customerCategories, workoutCategories, eventCategories,
  productCategories, expenseCategories, settingsModules,
} from "@/mocks/settings";
import { giftDaysSettings } from "@/mocks/giftDays";
import { referralSettings } from "@/mocks/referrals";
import { dataScopeRules, securityAuditNotes } from "@/mocks/tenantData";
import { portalSettings } from "@/mocks/portalCredentials";
import { systemUsers, permissionModules, permissionActions, rolePermissionMatrix } from "@/mocks/auditActivity";
import type { SystemUser } from "@/mocks/auditActivity";

const formatPeso = (v: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 0 }).format(v);

const tabs = [
  "Organization", "Users", "Roles", "Plans", "Branches", "Coupons",
  "Taxes", "Units", "Batches", "AI Zones", "SMS", "Backup", "Audit",
  "Categories", "White Label", "Rewards", "Referral Rewards", "Portal Access", "Security",
];

const permissionKeys = ["view", "create", "edit", "delete", "export", "approve"];
const moduleKeys = ["members", "billing", "attendance", "reports", "pos", "inventory", "expenses", "salary", "settings", "doorAccess", "marketing"];

const freezeTransferKeys = ["requestFreeze", "approveFreeze", "requestTransfer", "approveTransfer", "overrideFreezeRules", "overrideTransferRules"];

const systemRoles = ["Gym Owner", "Manager", "Receptionist", "Trainer", "Accountant", "Cafe Staff"];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("Organization");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState<string | null>(null);
  const [modalData, setModalData] = useState<any>(null);
  const [editingOrg, setEditingOrg] = useState(false);
  const [orgForm, setOrgForm] = useState(orgDetails);
  const [selectedRole, setSelectedRole] = useState(roles[0]);
  const [selectedRoleName, setSelectedRoleName] = useState<string>("Gym Owner");
  const [giftDaysForm, setGiftDaysForm] = useState(giftDaysSettings);
  const [editingGiftDays, setEditingGiftDays] = useState(false);
  const [referralForm, setReferralForm] = useState(referralSettings);
  const [editingReferral, setEditingReferral] = useState(false);
  const [portalForm, setPortalForm] = useState(portalSettings);
  const [editingPortal, setEditingPortal] = useState(false);
  const [portalSaveToast, setPortalSaveToast] = useState(false);
  const [usersList, setUsersList] = useState<SystemUser[]>([...systemUsers]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [userForm, setUserForm] = useState<Partial<SystemUser>>({
    name: "", email: "", mobile: "", role: "Receptionist", branch: "Makati Main",
    status: "Active", loginAccess: true,
    permissions: { members: false, memberships: false, renewals: false, freeze: false, transfer: false, billing: false, payments: false, expenses: false, reports: false, attendance: false, cafePos: false, inventory: false, workoutPlans: false, dietPlans: false, classBooking: false, events: false, feedback: false },
  });
  const [roleMatrix, setRoleMatrix] = useState(rolePermissionMatrix);
  const [roleSaveToast, setRoleSaveToast] = useState(false);
  const [gymOwnerGym, setGymOwnerGym] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("gymOwnerGym");
      if (stored) setGymOwnerGym(JSON.parse(stored));
    } catch { void 0; }
  }, []);

  const filtered = (items: any[], key: string) =>
    items.filter((i) => (i.name || i.code || i.title || "").toLowerCase().includes(search.toLowerCase()));

  const openModal = (type: string, data?: any) => {
    setShowModal(type);
    setModalData(data || null);
  };

  const closeModal = () => { setShowModal(null); setModalData(null); };

  const StatCard = ({ label, value, icon, color }: { label: string; value: string; icon: string; color?: string }) => (
    <div className="syngh-card-elevated p-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color || "bg-syngh-gold/10"}`}>
        <i className={`${icon} text-lg ${color ? "text-white" : "text-syngh-gold"}`} />
      </div>
      <div>
        <p className="text-xs text-syngh-textMuted">{label}</p>
        <p className="text-lg font-semibold text-white">{value}</p>
      </div>
    </div>
  );

  const renderOrganization = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Gym Name" value={orgForm.gymName} icon="ri-building-line" />
        <StatCard label="Owner" value={orgForm.ownerName} icon="ri-user-line" />
        <StatCard label="Timezone" value={orgForm.timezone} icon="ri-time-line" />
        <StatCard label="Currency" value={orgForm.currency} icon="ri-money-cny-circle-line" />
      </div>
      <div className="syngh-card-elevated p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Organization Details</h3>
          <button onClick={() => setEditingOrg(!editingOrg)} className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
            {editingOrg ? "Cancel" : "Edit"}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: "Gym Name", key: "gymName" }, { label: "Owner Name", key: "ownerName" },
            { label: "Email", key: "email" }, { label: "Phone", key: "phone" },
            { label: "Address", key: "address" }, { label: "City", key: "city" },
            { label: "Country", key: "country" }, { label: "Timezone", key: "timezone" },
            { label: "Currency", key: "currency" }, { label: "Tax ID", key: "taxId" },
            { label: "Primary Color", key: "primaryColor" }, { label: "Secondary Color", key: "secondaryColor" },
          ].map((f) => (
            <div key={f.key}>
              <label className="text-xs text-syngh-textMuted mb-1 block">{f.label}</label>
              {editingOrg ? (
                <input
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                  value={(orgForm as any)[f.key]}
                  onChange={(e) => setOrgForm({ ...orgForm, [f.key]: e.target.value })}
                />
              ) : (
                <p className="text-sm text-white">{(orgForm as any)[f.key]}</p>
              )}
            </div>
          ))}
          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-xs text-syngh-textMuted mb-1 block">Receipt Footer</label>
            {editingOrg ? (
              <textarea
                className="w-full px-3 py-2 syngh-input-3d text-sm"
                rows={2}
                value={orgForm.receiptFooter}
                onChange={(e) => setOrgForm({ ...orgForm, receiptFooter: e.target.value })}
              />
            ) : (
              <p className="text-sm text-white">{orgForm.receiptFooter}</p>
            )}
          </div>
        </div>
        {editingOrg && (
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setEditingOrg(false)} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
            <button onClick={() => setEditingOrg(false)} className="px-4 py-2 rounded-lg text-sm text-black bg-syngh-gold hover:bg-syngh-goldLight transition-colors">Save Changes</button>
          </div>
        )}
      </div>
      <div className="syngh-card-elevated p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Social Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(orgForm.social).map(([k, v]) => (
            <div key={k}>
              <label className="text-xs text-syngh-textMuted mb-1 block capitalize">{k}</label>
              <p className="text-sm text-syngh-gold">{v as string}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderUsers = () => {
    const filteredUsers = usersList.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
    );

    const openAddUser = () => {
      setEditingUser(null);
      setUserForm({
        name: "", email: "", mobile: "", role: "Receptionist", branch: "Makati Main",
        status: "Active", loginAccess: true,
        permissions: { members: false, memberships: false, renewals: false, freeze: false, transfer: false, billing: false, payments: false, expenses: false, reports: false, attendance: false, cafePos: false, inventory: false, workoutPlans: false, dietPlans: false, classBooking: false, events: false, feedback: false },
      });
      setShowUserModal(true);
    };

    const openEditUser = (u: SystemUser) => {
      setEditingUser(u);
      setUserForm({ ...u });
      setShowUserModal(true);
    };

    const saveUser = () => {
      if (editingUser) {
        setUsersList((prev) => prev.map((u) => u.id === editingUser.id ? { ...u, ...userForm, updatedBy: "Carlos Reyes", updatedDate: new Date().toISOString().split("T")[0] } as SystemUser : u));
      } else {
        const newUser: SystemUser = {
          id: Date.now(),
          name: userForm.name || "",
          email: userForm.email || "",
          mobile: userForm.mobile || "",
          role: userForm.role || "Receptionist",
          branch: userForm.branch || "Makati Main",
          status: (userForm.status as SystemUser["status"]) || "Active",
          loginAccess: userForm.loginAccess ?? true,
          lastLogin: "—",
          avatar: (userForm.name || "U").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase(),
          createdBy: "Carlos Reyes",
          createdDate: new Date().toISOString().split("T")[0],
          updatedBy: "Carlos Reyes",
          updatedDate: new Date().toISOString().split("T")[0],
          permissions: userForm.permissions || { members: false, memberships: false, renewals: false, freeze: false, transfer: false, billing: false, payments: false, expenses: false, reports: false, attendance: false, cafePos: false, inventory: false, workoutPlans: false, dietPlans: false, classBooking: false, events: false, feedback: false },
        };
        setUsersList((prev) => [newUser, ...prev]);
      }
      setShowUserModal(false);
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={usersList.length.toString()} icon="ri-team-line" />
          <StatCard label="Active" value={usersList.filter((u) => u.status === "Active").length.toString()} icon="ri-user-follow-line" />
          <StatCard label="Login Access" value={usersList.filter((u) => u.loginAccess).length.toString()} icon="ri-key-2-line" />
          <StatCard label="Roles" value={systemRoles.length.toString()} icon="ri-shield-user-line" />
        </div>

        {/* User Management Table */}
        <div className="syngh-card-elevated overflow-hidden">
          <div className="px-4 py-3 border-b border-syngh-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">User Management</h3>
            <button onClick={openAddUser} className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
              <i className="ri-add-line mr-1" /> Add User
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
                  <th className="text-left px-4 py-3">User</th>
                  <th className="text-left px-4 py-3">Role</th>
                  <th className="text-left px-4 py-3">Email</th>
                  <th className="text-left px-4 py-3">Mobile</th>
                  <th className="text-left px-4 py-3">Branch</th>
                  <th className="text-left px-4 py-3">Login Access</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Created By</th>
                  <th className="text-left px-4 py-3">Last Updated</th>
                  <th className="text-left px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center text-syngh-gold text-xs font-medium">{u.avatar}</div>
                        <div>
                          <p className="text-sm font-medium text-white">{u.name}</p>
                          <p className="text-xs text-syngh-textMuted">{u.lastLogin !== "—" ? `Last: ${u.lastLogin}` : "Never logged in"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-md text-xs bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20">{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-syngh-text text-xs">{u.email}</td>
                    <td className="px-4 py-3 text-syngh-text text-xs">{u.mobile}</td>
                    <td className="px-4 py-3 text-syngh-text text-xs">{u.branch}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs border ${u.loginAccess ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}>
                        {u.loginAccess ? "Enabled" : "Disabled"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs border ${u.status === "Active" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}>{u.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs">
                        <p className="text-syngh-text">{u.createdBy}</p>
                        <p className="text-syngh-textMuted">{u.createdDate}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs">
                        <p className="text-syngh-text">{u.updatedBy}</p>
                        <p className="text-syngh-textMuted">{u.updatedDate}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="syngh-btn-icon" onClick={() => openEditUser(u)}><i className="ri-pencil-line text-sm" /></button>
                        <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-red-400 hover:bg-red-500/10 transition-all" onClick={() => setUsersList((prev) => prev.filter((usr) => usr.id !== u.id))}><i className="ri-delete-bin-line text-sm" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Logged In Users */}
        <div className="syngh-card-elevated overflow-hidden">
          <div className="px-4 py-3 border-b border-syngh-border">
            <h3 className="text-sm font-semibold text-white">Currently Logged In Users</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
                  <th className="text-left px-4 py-3">User</th>
                  <th className="text-left px-4 py-3">Role</th>
                  <th className="text-left px-4 py-3">Device</th>
                  <th className="text-left px-4 py-3">IP Address</th>
                  <th className="text-left px-4 py-3">Login Time</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered(loggedInUsers, "name").map((u) => (
                  <tr key={u.id} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                    <td className="px-4 py-3 text-white font-medium">{u.name}</td>
                    <td className="px-4 py-3 text-syngh-text">{u.role}</td>
                    <td className="px-4 py-3 text-syngh-text">{u.device}</td>
                    <td className="px-4 py-3 text-syngh-text font-mono text-xs">{u.ip}</td>
                    <td className="px-4 py-3 text-syngh-text">{u.loginTime}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-md text-xs border ${u.status === "Active" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"}`}>{u.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <button className="px-2 py-1 rounded-md text-xs text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-all">Force Logout</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add/Edit User Modal */}
        {showUserModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
            <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-3xl my-8">
              <div className="flex items-center justify-between px-6 py-4 border-b border-syngh-border">
                <h3 className="text-lg font-semibold text-white">{editingUser ? "Edit User" : "Add New User"}</h3>
                <button onClick={() => setShowUserModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all">
                  <i className="ri-close-line text-lg" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                {/* Basic Info */}
                <div>
                  <h4 className="text-sm font-semibold text-syngh-gold mb-3 flex items-center gap-2"><i className="ri-user-line" /> User Information</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-syngh-textMuted mb-1 block">Full Name *</label>
                      <input className="w-full px-3 py-2 syngh-input-3d text-sm" placeholder="Enter full name" value={userForm.name || ""} onChange={(e) => setUserForm((f) => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div>
                      <label className="text-xs text-syngh-textMuted mb-1 block">Email *</label>
                      <input type="email" className="w-full px-3 py-2 syngh-input-3d text-sm" placeholder="user@goldfitness.ph" value={userForm.email || ""} onChange={(e) => setUserForm((f) => ({ ...f, email: e.target.value }))} />
                    </div>
                    <div>
                      <label className="text-xs text-syngh-textMuted mb-1 block">Mobile *</label>
                      <input className="w-full px-3 py-2 syngh-input-3d text-sm" placeholder="09XXXXXXXXX" value={userForm.mobile || ""} onChange={(e) => setUserForm((f) => ({ ...f, mobile: e.target.value }))} />
                    </div>
                    <div>
                      <label className="text-xs text-syngh-textMuted mb-1 block">Role *</label>
                      <select className="w-full px-3 py-2 syngh-input-3d text-sm" value={userForm.role || "Receptionist"} onChange={(e) => setUserForm((f) => ({ ...f, role: e.target.value }))}>
                        {systemRoles.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-syngh-textMuted mb-1 block">Branch</label>
                      <select className="w-full px-3 py-2 syngh-input-3d text-sm" value={userForm.branch || "Makati Main"} onChange={(e) => setUserForm((f) => ({ ...f, branch: e.target.value }))}>
                        <option>Makati Main</option>
                        <option>Quezon City</option>
                        <option>Pasig</option>
                        <option>Taguig</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-syngh-textMuted mb-1 block">Status</label>
                      <select className="w-full px-3 py-2 syngh-input-3d text-sm" value={userForm.status || "Active"} onChange={(e) => setUserForm((f) => ({ ...f, status: e.target.value as SystemUser["status"] }))}>
                        <option>Active</option>
                        <option>Inactive</option>
                        <option>Suspended</option>
                      </select>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
                    <input type="checkbox" id="loginAccess" checked={userForm.loginAccess ?? true} onChange={(e) => setUserForm((f) => ({ ...f, loginAccess: e.target.checked }))} className="w-4 h-4 accent-syngh-gold cursor-pointer" />
                    <label htmlFor="loginAccess" className="text-sm text-white cursor-pointer">Grant Login Access to System</label>
                  </div>
                </div>

                {/* Permissions */}
                <div>
                  <h4 className="text-sm font-semibold text-syngh-gold mb-3 flex items-center gap-2"><i className="ri-shield-check-line" /> Module Permissions</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {permissionModules.map((mod) => (
                      <div key={mod.key} className="flex items-center gap-2 p-2.5 rounded-lg bg-syngh-bg border border-syngh-border cursor-pointer" onClick={() => setUserForm((f) => ({ ...f, permissions: { ...(f.permissions || {}), [mod.key]: !(f.permissions as any)?.[mod.key] } as SystemUser["permissions"] }))}>
                        <input type="checkbox" checked={(userForm.permissions as any)?.[mod.key] || false} onChange={() => {}} className="w-4 h-4 accent-syngh-gold cursor-pointer" />
                        <label className="text-sm text-white cursor-pointer">{mod.label}</label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-syngh-border">
                <button onClick={() => setShowUserModal(false)} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
                <button onClick={saveUser} className="px-4 py-2 rounded-lg text-sm text-black bg-syngh-gold hover:bg-syngh-goldLight transition-colors">Save User</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderRoles = () => {
    const currentMatrix = roleMatrix[selectedRoleName] || {};

    const togglePerm = (mod: string, action: string) => {
      setRoleMatrix((prev) => ({
        ...prev,
        [selectedRoleName]: {
          ...prev[selectedRoleName],
          [mod]: {
            ...(prev[selectedRoleName]?.[mod] || {}),
            [action]: !(prev[selectedRoleName]?.[mod]?.[action]),
          },
        },
      }));
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Roles" value={systemRoles.length.toString()} icon="ri-shield-user-line" />
          <StatCard label="Total Users" value={usersList.length.toString()} icon="ri-team-line" />
          <StatCard label="Modules" value={permissionModules.length.toString()} icon="ri-apps-line" />
          <StatCard label="Permission Actions" value={permissionActions.length.toString()} icon="ri-lock-line" />
        </div>
        <div className="flex flex-wrap gap-2">
          {systemRoles.map((r) => (
            <button
              key={r}
              onClick={() => setSelectedRoleName(r)}
              className={`px-4 py-2 rounded-lg text-sm border transition-all ${selectedRoleName === r ? "bg-syngh-gold/10 text-syngh-gold border-syngh-gold/40" : "text-syngh-textMuted border-syngh-border hover:text-white hover:border-syngh-textMuted"}`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="syngh-card-elevated overflow-hidden">
          <div className="px-4 py-3 border-b border-syngh-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Permission Matrix — {selectedRoleName}</h3>
            <button
              onClick={() => { setRoleSaveToast(true); setTimeout(() => setRoleSaveToast(false), 3000); }}
              className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm"
            >
              <i className="ri-save-line mr-1" /> Save Permissions
            </button>
          </div>
          {roleSaveToast && (
            <div className="mx-4 mt-3 flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
              <i className="ri-check-line text-green-400" />
              <p className="text-sm text-green-400">Permissions for {selectedRoleName} saved successfully.</p>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-syngh-textMuted border-b border-syngh-border bg-syngh-bg/50">
                  <th className="text-left px-4 py-3 min-w-[160px]">Module</th>
                  {permissionActions.map((k) => (
                    <th key={k} className="text-center px-4 py-3 capitalize whitespace-nowrap">{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {permissionModules.map((mod) => {
                  const perms = currentMatrix[mod.key] || {};
                  return (
                    <tr key={mod.key} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                      <td className="px-4 py-3 text-white font-medium whitespace-nowrap">{mod.label}</td>
                      {permissionActions.map((k) => (
                        <td key={k} className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={(perms as any)[k] || false}
                            onChange={() => togglePerm(mod.key, k)}
                            className="w-4 h-4 accent-syngh-gold cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Role Summary */}
        <div className="syngh-card-elevated p-5">
          <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <i className="ri-information-line text-syngh-gold" /> {selectedRoleName} — Access Summary
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {permissionModules.map((mod) => {
              const perms = currentMatrix[mod.key] || {};
              const activePerms = permissionActions.filter((a) => (perms as any)[a]);
              return (
                <div key={mod.key} className="rounded-lg p-3" style={{ background: "var(--syngh-bg)", border: `1px solid ${activePerms.length > 0 ? "rgba(212,175,55,0.2)" : "var(--syngh-border)"}` }}>
                  <p className="text-xs font-medium text-white mb-1.5">{mod.label}</p>
                  {activePerms.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {activePerms.map((a) => (
                        <span key={a} className="px-1.5 py-0.5 rounded text-[10px] bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20 capitalize">{a}</span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-syngh-textMuted">No access</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderTable = (title: string, items: any[], columns: { key: string; label: string }[], actions?: boolean, addButton?: boolean) => (
    <div className="syngh-card-elevated overflow-hidden">
      <div className="px-4 py-3 border-b border-syngh-border flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {addButton && (
          <button onClick={() => openModal(title)} className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
            <i className="ri-add-line mr-1" /> Add
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
              {columns.map((c) => <th key={c.key} className="text-left px-4 py-3">{c.label}</th>)}
              {actions && <th className="text-left px-4 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered(items, "name").map((item) => (
              <tr key={item.id} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 ${c.key === "status" ? "" : c.key === "name" || c.key === "code" ? "text-white font-medium" : "text-syngh-text"}`}>
                    {c.key === "status" ? (
                      <span className={`px-2 py-1 rounded-md text-xs border ${item.status === "Active" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}>{item.status}</span>
                    ) : (
                      item[c.key] || "-"
                    )}
                  </td>
                ))}
                {actions && (
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button className="syngh-btn-icon"><i className="ri-pencil-line text-sm" /></button>
                      <button className="w-7 h-7 flex items-center justify-center rounded-md text-syngh-textMuted hover:text-red-400 hover:bg-red-500/10 transition-all"><i className="ri-delete-bin-line text-sm" /></button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderPlans = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Plans" value={planMaster.length.toString()} icon="ri-vip-crown-line" />
        <StatCard label="Active" value={planMaster.filter((p) => p.status === "Active").length.toString()} icon="ri-check-line" />
        <StatCard label="Avg Price" value={"\u20b1 " + Math.round(planMaster.reduce((a, b) => a + b.price, 0) / planMaster.length).toLocaleString()} icon="ri-money-cny-circle-line" />
        <StatCard label="Tax Rate" value={taxes[0].rate + "%"} icon="ri-percent-line" />
      </div>
      {renderTable("Plan Master", planMaster, [
        { key: "name", label: "Plan Name" }, { key: "duration", label: "Duration" },
        { key: "price", label: "Price" }, { key: "tax", label: "Tax" },
        { key: "accessType", label: "Access" }, { key: "allowedClasses", label: "Classes" },
        { key: "ptIncluded", label: "PT" }, { key: "freezeAllowed", label: "Freeze" },
        { key: "status", label: "Status" },
      ], true, true)}
    </div>
  );

  const renderBranches = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Branches" value={branches.length.toString()} icon="ri-building-line" />
        <StatCard label="Total Members" value={branches.reduce((a, b) => a + b.members, 0).toLocaleString()} icon="ri-team-line" />
        <StatCard label="Total Revenue" value={"\u20b1 " + (branches.reduce((a, b) => a + b.revenue, 0) / 1000000).toFixed(1) + "M"} icon="ri-money-cny-circle-line" />
        <StatCard label="Active" value={branches.filter((b) => b.status === "Active").length.toString()} icon="ri-check-line" />
      </div>
      {renderTable("Branches", branches, [
        { key: "name", label: "Branch" }, { key: "location", label: "Location" },
        { key: "manager", label: "Manager" }, { key: "members", label: "Members" },
        { key: "revenue", label: "Revenue" }, { key: "attendance", label: "Attendance" },
        { key: "status", label: "Status" },
      ], true, true)}
    </div>
  );

  const renderCoupons = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Coupons" value={coupons.length.toString()} icon="ri-coupon-line" />
        <StatCard label="Active" value={coupons.filter((c) => c.status === "Active").length.toString()} icon="ri-check-line" />
        <StatCard label="Total Used" value={coupons.reduce((a, b) => a + b.used, 0).toString()} icon="ri-user-follow-line" />
        <StatCard label="Expired" value={coupons.filter((c) => c.status === "Expired").length.toString()} icon="ri-time-line" />
      </div>
      {renderTable("Coupons", coupons, [
        { key: "code", label: "Code" }, { key: "discountType", label: "Type" },
        { key: "discountValue", label: "Value" }, { key: "validFrom", label: "From" },
        { key: "validTo", label: "To" }, { key: "usageLimit", label: "Limit" },
        { key: "used", label: "Used" }, { key: "applicablePlans", label: "Plans" },
        { key: "status", label: "Status" },
      ], true, true)}
    </div>
  );

  const renderTaxes = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Taxes" value={taxes.length.toString()} icon="ri-percent-line" />
        <StatCard label="Active" value={taxes.filter((t) => t.status === "Active").length.toString()} icon="ri-check-line" />
        <StatCard label="Highest Rate" value={Math.max(...taxes.map((t) => t.rate)) + "%"} icon="ri-arrow-up-line" />
        <StatCard label="Avg Rate" value={(taxes.reduce((a, b) => a + b.rate, 0) / taxes.length).toFixed(1) + "%"} icon="ri-bar-chart-line" />
      </div>
      {renderTable("Tax Management", taxes, [
        { key: "name", label: "Tax Name" }, { key: "rate", label: "Rate" },
        { key: "type", label: "Type" }, { key: "applicable", label: "Applicable" },
        { key: "status", label: "Status" },
      ], true, true)}
    </div>
  );

  const renderUnits = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Units" value={units.length.toString()} icon="ri-ruler-line" />
        <StatCard label="Types" value={new Set(units.map((u) => u.type)).size.toString()} icon="ri-apps-line" />
        <StatCard label="Active" value={units.filter((u) => u.status === "Active").length.toString()} icon="ri-check-line" />
      </div>
      {renderTable("Unit Management", units, [
        { key: "name", label: "Unit" }, { key: "symbol", label: "Symbol" },
        { key: "type", label: "Type" }, { key: "status", label: "Status" },
      ], true, true)}
    </div>
  );

  const renderBatches = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Batches" value={batches.length.toString()} icon="ri-group-line" />
        <StatCard label="Total Members" value={batches.reduce((a, b) => a + b.members, 0).toString()} icon="ri-team-line" />
        <StatCard label="Active" value={batches.filter((b) => b.status === "Active").length.toString()} icon="ri-check-line" />
      </div>
      {renderTable("Batch Management", batches, [
        { key: "name", label: "Batch" }, { key: "startTime", label: "Start" },
        { key: "endTime", label: "End" }, { key: "days", label: "Days" },
        { key: "members", label: "Members" }, { key: "trainer", label: "Trainer" },
        { key: "status", label: "Status" },
      ], true, true)}
    </div>
  );

  const renderAiZones = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Timezones" value={aiTimezones.length.toString()} icon="ri-time-line" />
        <StatCard label="Weekzones" value={aiWeekzones.length.toString()} icon="ri-calendar-line" />
        <StatCard label="Active" value={(aiTimezones.filter((z) => z.status === "Active").length + aiWeekzones.filter((z) => z.status === "Active").length).toString()} icon="ri-check-line" />
      </div>
      {renderTable("AI Timezones", aiTimezones, [
        { key: "name", label: "Zone" }, { key: "start", label: "Start" },
        { key: "end", label: "End" }, { key: "description", label: "Description" },
        { key: "status", label: "Status" },
      ], true, true)}
      <div className="mt-4">
        {renderTable("AI Weekzones", aiWeekzones, [
          { key: "name", label: "Zone" }, { key: "days", label: "Days" },
          { key: "description", label: "Description" }, { key: "status", label: "Status" },
        ], true, true)}
      </div>
    </div>
  );

  const renderSms = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Templates" value={smsTemplates.length.toString()} icon="ri-message-3-line" />
        <StatCard label="Active" value={smsTemplates.filter((t) => t.status === "Active").length.toString()} icon="ri-check-line" />
      </div>
      {renderTable("SMS Templates", smsTemplates, [
        { key: "name", label: "Template" }, { key: "type", label: "Type" },
        { key: "message", label: "Message" }, { key: "status", label: "Status" },
      ], true, true)}
    </div>
  );

  const renderBackup = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Last Backup" value={backupInfo.lastBackup} icon="ri-database-2-line" />
        <StatCard label="Next Backup" value={backupInfo.nextBackup} icon="ri-calendar-line" />
        <StatCard label="Size" value={backupInfo.backupSize} icon="ri-hard-drive-2-line" />
        <StatCard label="Frequency" value={backupInfo.frequency} icon="ri-refresh-line" />
      </div>
      <div className="syngh-card-elevated p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Backup Management</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-syngh-textMuted">Auto Backup</span>
            <button className={`w-10 h-5 rounded-full transition-all ${backupInfo.autoBackup ? "bg-syngh-gold" : "bg-syngh-border"}`}>
              <span className={`block w-4 h-4 rounded-full bg-white transition-all ${backupInfo.autoBackup ? "ml-5" : "ml-0.5"}`} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="text-xs text-syngh-textMuted mb-1 block">Frequency</label>
            <p className="text-sm text-white">{backupInfo.frequency}</p>
          </div>
          <div>
            <label className="text-xs text-syngh-textMuted mb-1 block">Retention</label>
            <p className="text-sm text-white">{backupInfo.retention}</p>
          </div>
          <div>
            <label className="text-xs text-syngh-textMuted mb-1 block">Next Backup</label>
            <p className="text-sm text-white">{backupInfo.nextBackup}</p>
          </div>
        </div>
        <div className="flex gap-3 mb-6">
          <button className="px-4 py-2 rounded-lg text-sm text-black bg-syngh-gold hover:bg-syngh-goldLight transition-colors">
            <i className="ri-download-cloud-line mr-1" /> Create Backup
          </button>
          <button className="px-4 py-2 rounded-lg text-sm text-white border border-syngh-border hover:border-syngh-textMuted transition-colors">
            <i className="ri-upload-cloud-line mr-1" /> Restore
          </button>
        </div>
        <h4 className="text-sm font-semibold text-white mb-3">Backup History</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
                <th className="text-left px-4 py-2">Backup Name</th>
                <th className="text-left px-4 py-2">Date</th>
                <th className="text-left px-4 py-2">Size</th>
                <th className="text-left px-4 py-2">Type</th>
                <th className="text-left px-4 py-2">Status</th>
                <th className="text-left px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {backupInfo.backups.map((b) => (
                <tr key={b.id} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                  <td className="px-4 py-2 text-white font-medium">{b.name}</td>
                  <td className="px-4 py-2 text-syngh-text">{b.date}</td>
                  <td className="px-4 py-2 text-syngh-text">{b.size}</td>
                  <td className="px-4 py-2 text-syngh-text">{b.type}</td>
                  <td className="px-4 py-2">
                    <span className="px-2 py-1 rounded-md text-xs bg-green-500/10 text-green-400 border border-green-500/20">{b.status}</span>
                  </td>
                  <td className="px-4 py-2">
                    <button className="px-2 py-1 rounded-md text-xs text-syngh-gold border border-syngh-gold/20 hover:bg-syngh-gold/10 transition-all">Download</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAudit = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Logs" value={auditTrail.length.toString()} icon="ri-file-list-3-line" />
        <StatCard label="Today" value={auditTrail.filter((a) => a.dateTime.startsWith("2026-06-25")).length.toString()} icon="ri-calendar-line" />
        <StatCard label="Users" value={new Set(auditTrail.map((a) => a.user)).size.toString()} icon="ri-team-line" />
        <StatCard label="Modules" value={new Set(auditTrail.map((a) => a.module)).size.toString()} icon="ri-apps-line" />
      </div>
      <div className="syngh-card-elevated overflow-hidden">
        <div className="px-4 py-3 border-b border-syngh-border">
          <h3 className="text-sm font-semibold text-white">Audit Trail</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-syngh-textMuted border-b border-syngh-border">
                <th className="text-left px-4 py-3">User</th>
                <th className="text-left px-4 py-3">Role</th>
                <th className="text-left px-4 py-3">Action</th>
                <th className="text-left px-4 py-3">Module</th>
                <th className="text-left px-4 py-3">Old Value</th>
                <th className="text-left px-4 py-3">New Value</th>
                <th className="text-left px-4 py-3">IP</th>
                <th className="text-left px-4 py-3">Date Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered(auditTrail, "user").map((a) => (
                <tr key={a.id} className="border-b border-syngh-border/50 hover:bg-syngh-cardHover">
                  <td className="px-4 py-3 text-white font-medium">{a.user}</td>
                  <td className="px-4 py-3 text-syngh-text">{a.role}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-md text-xs border ${a.action === "Created" ? "bg-green-500/10 text-green-400 border-green-500/20" : a.action === "Deleted" ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"}`}>{a.action}</span>
                  </td>
                  <td className="px-4 py-3 text-syngh-text">{a.module}</td>
                  <td className="px-4 py-3 text-syngh-textMuted text-xs max-w-[100px] truncate">{a.oldValue}</td>
                  <td className="px-4 py-3 text-syngh-gold text-xs max-w-[100px] truncate">{a.newValue}</td>
                  <td className="px-4 py-3 text-syngh-textMuted text-xs">{a.ip}</td>
                  <td className="px-4 py-3 text-syngh-textMuted text-xs">{a.dateTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderCategories = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Inquiry Types" value={inquiryTypes.length.toString()} icon="ri-questionnaire-line" />
        <StatCard label="Customer Categories" value={customerCategories.length.toString()} icon="ri-user-star-line" />
        <StatCard label="Workout Categories" value={workoutCategories.length.toString()} icon="ri-heart-pulse-line" />
        <StatCard label="Event Categories" value={eventCategories.length.toString()} icon="ri-calendar-event-line" />
      </div>
      {renderTable("Inquiry Types", inquiryTypes, [{ key: "name", label: "Type" }, { key: "description", label: "Description" }, { key: "status", label: "Status" }], true, true)}
      <div className="mt-4">{renderTable("Customer Categories", customerCategories, [{ key: "name", label: "Category" }, { key: "description", label: "Description" }, { key: "discount", label: "Discount" }, { key: "status", label: "Status" }], true, true)}</div>
      <div className="mt-4">{renderTable("Workout Categories", workoutCategories, [{ key: "name", label: "Category" }, { key: "description", label: "Description" }, { key: "status", label: "Status" }], true, true)}</div>
      <div className="mt-4">{renderTable("Event Categories", eventCategories, [{ key: "name", label: "Category" }, { key: "description", label: "Description" }, { key: "status", label: "Status" }], true, true)}</div>
      <div className="mt-4">{renderTable("Product Categories", productCategories, [{ key: "name", label: "Category" }, { key: "description", label: "Description" }, { key: "status", label: "Status" }], true, true)}</div>
      <div className="mt-4">{renderTable("Expense Categories", expenseCategories, [{ key: "name", label: "Category" }, { key: "description", label: "Description" }, { key: "type", label: "Type" }, { key: "status", label: "Status" }], true, true)}</div>
    </div>
  );

  const renderWhiteLabel = () => (
    <div className="space-y-6">
      <div className="syngh-card-elevated p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">White Label Settings</h3>
          <button className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">Save Changes</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-syngh-textMuted mb-1 block">Brand Name</label>
            <input className="w-full px-3 py-2 syngh-input-3d text-sm" value={whiteLabel.brandName} readOnly />
          </div>
          <div>
            <label className="text-xs text-syngh-textMuted mb-1 block">Custom Domain</label>
            <input className="w-full px-3 py-2 syngh-input-3d text-sm" value={whiteLabel.customDomain} readOnly />
          </div>
          {Object.entries(whiteLabel.colors).map(([k, v]) => (
            <div key={k} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg border border-syngh-border flex-shrink-0" style={{ backgroundColor: v }} />
              <div>
                <label className="text-xs text-syngh-textMuted mb-1 block capitalize">{k} Color</label>
                <input className="w-full px-3 py-2 syngh-input-3d text-sm" value={v} readOnly />
              </div>
            </div>
          ))}
          <div className="flex items-center gap-3">
            <input type="checkbox" checked={whiteLabel.loginBranding} readOnly className="w-4 h-4 accent-syngh-gold" />
            <label className="text-sm text-white">Login Page Branding</label>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" checked={whiteLabel.appBranding} readOnly className="w-4 h-4 accent-syngh-gold" />
            <label className="text-sm text-white">App Branding</label>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" checked={whiteLabel.invoiceBranding} readOnly className="w-4 h-4 accent-syngh-gold" />
            <label className="text-sm text-white">Invoice Branding</label>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRewards = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Gift Days Enabled" value={giftDaysForm.enabled ? "Yes" : "No"} icon="ri-gift-line" />
        <StatCard label="Amount Per Day" value={"\u20b1" + giftDaysForm.amountPerGiftDay.toLocaleString()} icon="ri-money-cny-circle-line" />
        <StatCard label="Max Per Invoice" value={giftDaysForm.maxGiftDaysPerInvoice.toString()} icon="ri-file-list-line" />
        <StatCard label="Max Per Month" value={giftDaysForm.maxGiftDaysPerMonth.toString()} icon="ri-calendar-line" />
      </div>
      <div className="syngh-card-elevated p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Gift Days Rewards</h3>
          <button onClick={() => setEditingGiftDays(!editingGiftDays)} className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
            {editingGiftDays ? "Cancel" : "Edit"}
          </button>
        </div>
        <div className="space-y-6">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
            <input
              type="checkbox"
              checked={giftDaysForm.enabled}
              onChange={(e) => editingGiftDays && setGiftDaysForm({ ...giftDaysForm, enabled: e.target.checked })}
              className="w-4 h-4 accent-syngh-gold cursor-pointer"
              disabled={!editingGiftDays}
            />
            <label className="text-sm text-white">Enable Gift Days Rewards</label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Amount Required Per Gift Day (PHP)</label>
              {editingGiftDays ? (
                <input
                  type="number"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                  value={giftDaysForm.amountPerGiftDay}
                  onChange={(e) => setGiftDaysForm({ ...giftDaysForm, amountPerGiftDay: parseInt(e.target.value) || 0 })}
                />
              ) : (
                <p className="text-sm text-white">{formatPeso(giftDaysForm.amountPerGiftDay)}</p>
              )}
              <p className="text-xs text-syngh-textMuted mt-1">Example: {formatPeso(giftDaysForm.amountPerGiftDay)} = 1 Gift Day</p>
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Max Gift Days Per Invoice</label>
              {editingGiftDays ? (
                <input
                  type="number"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                  value={giftDaysForm.maxGiftDaysPerInvoice}
                  onChange={(e) => setGiftDaysForm({ ...giftDaysForm, maxGiftDaysPerInvoice: parseInt(e.target.value) || 0 })}
                />
              ) : (
                <p className="text-sm text-white">{giftDaysForm.maxGiftDaysPerInvoice} days</p>
              )}
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Max Gift Days Per Month</label>
              {editingGiftDays ? (
                <input
                  type="number"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                  value={giftDaysForm.maxGiftDaysPerMonth}
                  onChange={(e) => setGiftDaysForm({ ...giftDaysForm, maxGiftDaysPerMonth: parseInt(e.target.value) || 0 })}
                />
              ) : (
                <p className="text-sm text-white">{giftDaysForm.maxGiftDaysPerMonth} days</p>
              )}
            </div>
          </div>
          <div>
            <label className="text-xs text-syngh-textMuted mb-1 block">Eligible Transactions</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {Object.entries(giftDaysForm.eligibleTransactions).map(([key, value]) => (
                <div key={key} className="flex items-center gap-3 p-2 rounded-lg bg-syngh-bg border border-syngh-border">
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => editingGiftDays && setGiftDaysForm({ ...giftDaysForm, eligibleTransactions: { ...giftDaysForm.eligibleTransactions, [key]: e.target.checked } })}
                    className="w-4 h-4 accent-syngh-gold cursor-pointer"
                    disabled={!editingGiftDays}
                  />
                  <label className="text-sm text-white capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</label>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
              <input
                type="checkbox"
                checked={giftDaysForm.autoApplyToExpiry}
                onChange={(e) => editingGiftDays && setGiftDaysForm({ ...giftDaysForm, autoApplyToExpiry: e.target.checked })}
                className="w-4 h-4 accent-syngh-gold cursor-pointer"
                disabled={!editingGiftDays}
              />
              <label className="text-sm text-white">Auto Apply To Membership Expiry</label>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
              <input
                type="checkbox"
                checked={giftDaysForm.approvalRequired}
                onChange={(e) => editingGiftDays && setGiftDaysForm({ ...giftDaysForm, approvalRequired: e.target.checked })}
                className="w-4 h-4 accent-syngh-gold cursor-pointer"
                disabled={!editingGiftDays}
              />
              <label className="text-sm text-white">Approval Required</label>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
              <input
                type="checkbox"
                checked={giftDaysForm.onlyPaidInvoices}
                onChange={(e) => editingGiftDays && setGiftDaysForm({ ...giftDaysForm, onlyPaidInvoices: e.target.checked })}
                className="w-4 h-4 accent-syngh-gold cursor-pointer"
                disabled={!editingGiftDays}
              />
              <label className="text-sm text-white">Only Paid Invoices Count</label>
            </div>
          </div>
          <div className="rounded-lg bg-syngh-bg border border-syngh-border p-4">
            <h4 className="text-sm font-semibold text-white mb-3">Calculation Examples</h4>
            <div className="space-y-2">
              {giftDaysForm.examples.map((ex, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-syngh-textMuted">{formatPeso(ex.amountPaid)} paid</span>
                  <span className="text-syngh-gold font-medium">= {ex.giftDaysEarned} gift days</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg bg-syngh-bg border border-syngh-border p-4">
            <h4 className="text-sm font-semibold text-white mb-3">Rules Summary</h4>
            <div className="space-y-1 text-sm text-syngh-textMuted">
              <p>1 gift day earned per {formatPeso(giftDaysForm.amountPerGiftDay)} spent on eligible transactions</p>
              <p>Only successful paid invoices count</p>
              <p>Round down to whole days (no partial days)</p>
              <p>Maximum {giftDaysForm.maxGiftDaysPerInvoice} gift days per invoice</p>
              <p>Maximum {giftDaysForm.maxGiftDaysPerMonth} gift days per member per month</p>
              <p>Gift days {giftDaysForm.autoApplyToExpiry ? "auto-apply" : "do not auto-apply"} to membership expiry</p>
              <p>{giftDaysForm.approvalRequired ? "Approval required before applying" : "Auto-approved by system"}</p>
            </div>
          </div>
          {editingGiftDays && (
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditingGiftDays(false)} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              <button onClick={() => setEditingGiftDays(false)} className="px-4 py-2 rounded-lg text-sm text-black bg-syngh-gold hover:bg-syngh-goldLight transition-colors">Save Changes</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderReferralRewards = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Referral Enabled" value={referralForm.enabled ? "Yes" : "No"} icon="ri-share-line" />
        <StatCard label="Referrer Gift Days" value={referralForm.referrerGiftDays.toString()} icon="ri-gift-line" />
        <StatCard label="New Member Gift Days" value={referralForm.newMemberGiftDays.toString()} icon="ri-user-add-line" />
        <StatCard label="Link Expiry" value={referralForm.referralLinkExpiry + " days"} icon="ri-time-line" />
      </div>
      <div className="syngh-card-elevated p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Referral Rewards Settings</h3>
          <button onClick={() => setEditingReferral(!editingReferral)} className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
            {editingReferral ? "Cancel" : "Edit"}
          </button>
        </div>
        <div className="space-y-6">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
            <input
              type="checkbox"
              checked={referralForm.enabled}
              onChange={(e) => editingReferral && setReferralForm({ ...referralForm, enabled: e.target.checked })}
              className="w-4 h-4 accent-syngh-gold cursor-pointer"
              disabled={!editingReferral}
            />
            <label className="text-sm text-white">Enable Referral Rewards</label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Referrer Gift Days</label>
              {editingReferral ? (
                <input
                  type="number"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                  value={referralForm.referrerGiftDays}
                  onChange={(e) => setReferralForm({ ...referralForm, referrerGiftDays: parseInt(e.target.value) || 0 })}
                />
              ) : (
                <p className="text-sm text-white">{referralForm.referrerGiftDays} days</p>
              )}
              <p className="text-xs text-syngh-textMuted mt-1">Gift days given to the member who referred someone</p>
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">New Member Gift Days</label>
              {editingReferral ? (
                <input
                  type="number"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                  value={referralForm.newMemberGiftDays}
                  onChange={(e) => setReferralForm({ ...referralForm, newMemberGiftDays: parseInt(e.target.value) || 0 })}
                />
              ) : (
                <p className="text-sm text-white">{referralForm.newMemberGiftDays} days</p>
              )}
              <p className="text-xs text-syngh-textMuted mt-1">Gift days given to the newly referred member</p>
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Minimum Billing Amount (PHP)</label>
              {editingReferral ? (
                <input
                  type="number"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                  value={referralForm.minimumBillingAmount}
                  onChange={(e) => setReferralForm({ ...referralForm, minimumBillingAmount: parseInt(e.target.value) || 0 })}
                />
              ) : (
                <p className="text-sm text-white">{formatPeso(referralForm.minimumBillingAmount)}</p>
              )}
              <p className="text-xs text-syngh-textMuted mt-1">Minimum invoice amount for referral to count</p>
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Referral Link Expiry (days)</label>
              {editingReferral ? (
                <input
                  type="number"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                  value={referralForm.referralLinkExpiry}
                  onChange={(e) => setReferralForm({ ...referralForm, referralLinkExpiry: parseInt(e.target.value) || 0 })}
                />
              ) : (
                <p className="text-sm text-white">{referralForm.referralLinkExpiry} days</p>
              )}
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Max Referrals Per Member</label>
              {editingReferral ? (
                <input
                  type="number"
                  className="w-full px-3 py-2 syngh-input-3d text-sm"
                  value={referralForm.maxReferralsPerMember}
                  onChange={(e) => setReferralForm({ ...referralForm, maxReferralsPerMember: parseInt(e.target.value) || 0 })}
                />
              ) : (
                <p className="text-sm text-white">{referralForm.maxReferralsPerMember}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
              <input
                type="checkbox"
                checked={referralForm.approvalRequired}
                onChange={(e) => editingReferral && setReferralForm({ ...referralForm, approvalRequired: e.target.checked })}
                className="w-4 h-4 accent-syngh-gold cursor-pointer"
                disabled={!editingReferral}
              />
              <label className="text-sm text-white">Approval Required</label>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
              <input
                type="checkbox"
                checked={referralForm.rewardAfterFirstPayment}
                onChange={(e) => editingReferral && setReferralForm({ ...referralForm, rewardAfterFirstPayment: e.target.checked })}
                className="w-4 h-4 accent-syngh-gold cursor-pointer"
                disabled={!editingReferral}
              />
              <label className="text-sm text-white">Reward After First Payment Only</label>
            </div>
          </div>
          <div className="rounded-lg bg-syngh-bg border border-syngh-border p-4">
            <h4 className="text-sm font-semibold text-white mb-3">Referral Rules</h4>
            <div className="space-y-1 text-sm text-syngh-textMuted">
              {referralForm.rules.map((rule, i) => (
                <p key={i}><span className="text-syngh-gold">{i + 1}.</span> {rule}</p>
              ))}
            </div>
          </div>
          <div className="rounded-lg bg-syngh-bg border border-syngh-border p-4">
            <h4 className="text-sm font-semibold text-white mb-3">Reward Example</h4>
            <div className="space-y-2 text-sm text-syngh-textMuted">
              <p>Referrer: <span className="text-syngh-gold">{referralForm.referrerGiftDays} Gift Days</span></p>
              <p>New Member: <span className="text-syngh-gold">{referralForm.newMemberGiftDays} Gift Days</span></p>
              <p>Minimum billing: <span className="text-syngh-gold">{formatPeso(referralForm.minimumBillingAmount)}</span></p>
              <p>Link expires in: <span className="text-syngh-gold">{referralForm.referralLinkExpiry} days</span></p>
            </div>
          </div>
          <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-4">
            <h4 className="text-sm font-semibold text-red-400 mb-3">Warning Messages</h4>
            <div className="space-y-1 text-sm text-red-400/70">
              <p><i className="ri-error-warning-line mr-1" /> Referral Already Used</p>
              <p><i className="ri-error-warning-line mr-1" /> Renewal Not Eligible</p>
              <p><i className="ri-error-warning-line mr-1" /> First Payment Required</p>
              <p><i className="ri-error-warning-line mr-1" /> Referral Link Expired</p>
            </div>
          </div>
          {editingReferral && (
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditingReferral(false)} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              <button onClick={() => setEditingReferral(false)} className="px-4 py-2 rounded-lg text-sm text-black bg-syngh-gold hover:bg-syngh-goldLight transition-colors">Save Changes</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderPortalAccess = () => {
    const toggles: { key: keyof typeof portalSettings; label: string; desc: string }[] = [
      { key: "defaultCreatePortalLogin", label: "Default: Create portal login for new members", desc: "Automatically create portal access when adding a new member" },
      { key: "autoSendWelcomeEmail", label: "Auto-send welcome email", desc: "Automatically email login details to new members" },
      { key: "requirePasswordChangeOnFirstLogin", label: "Require password change on first login", desc: "Force members to change temporary password on first login" },
      { key: "allowMobileLogin", label: "Allow mobile login", desc: "Members can log in using mobile number" },
      { key: "allowEmailLogin", label: "Allow email login", desc: "Members can log in using email address" },
    ];
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Gym Code" value={portalForm.defaultGymCode} icon="ri-barcode-line" />
          <StatCard label="Portal URL" value="syngh.app/member/login" icon="ri-links-line" />
          <StatCard label="Min Password" value={portalForm.minPasswordLength + " chars"} icon="ri-lock-line" />
          <StatCard label="Session Timeout" value={portalForm.sessionTimeoutMinutes + " min"} icon="ri-time-line" />
        </div>
        <div className="syngh-card-elevated p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">Client Portal Settings</h3>
            <button onClick={() => setEditingPortal(!editingPortal)} className="syngh-btn-primary flex items-center gap-2 px-4 py-2 text-sm">
              {editingPortal ? "Cancel" : "Edit"}
            </button>
          </div>
          <div className="space-y-4">
            {toggles.map((t) => (
              <div key={t.key} className="flex items-center justify-between p-3 rounded-lg bg-syngh-bg border border-syngh-border">
                <div>
                  <p className="text-sm font-medium text-white">{t.label}</p>
                  <p className="text-xs text-syngh-textMuted">{t.desc}</p>
                </div>
                <button
                  disabled={!editingPortal}
                  onClick={() => setPortalForm({ ...portalForm, [t.key]: !(portalForm[t.key] as boolean) })}
                  className={`w-10 h-5 rounded-full transition-all flex-shrink-0 ${(portalForm[t.key] as boolean) ? "bg-syngh-gold" : "bg-syngh-border"} ${!editingPortal ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <span className={`block w-4 h-4 rounded-full bg-white shadow transition-all ${(portalForm[t.key] as boolean) ? "ml-5" : "ml-0.5"}`} />
                </button>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Gym Code Prefix</label>
              {editingPortal ? (
                <input className="w-full px-3 py-2 syngh-input-3d text-sm" value={portalForm.gymCodePrefix} onChange={(e) => setPortalForm({ ...portalForm, gymCodePrefix: e.target.value })} />
              ) : (
                <p className="text-sm text-white">{portalForm.gymCodePrefix}</p>
              )}
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Default Gym Code</label>
              {editingPortal ? (
                <input className="w-full px-3 py-2 syngh-input-3d text-sm" value={portalForm.defaultGymCode} onChange={(e) => setPortalForm({ ...portalForm, defaultGymCode: e.target.value })} />
              ) : (
                <p className="text-sm text-white">{portalForm.defaultGymCode}</p>
              )}
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Minimum Password Length</label>
              {editingPortal ? (
                <input type="number" className="w-full px-3 py-2 syngh-input-3d text-sm" value={portalForm.minPasswordLength} onChange={(e) => setPortalForm({ ...portalForm, minPasswordLength: parseInt(e.target.value) || 8 })} />
              ) : (
                <p className="text-sm text-white">{portalForm.minPasswordLength} characters</p>
              )}
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Temp Password Expiry (days)</label>
              {editingPortal ? (
                <input type="number" className="w-full px-3 py-2 syngh-input-3d text-sm" value={portalForm.temporaryPasswordExpiryDays} onChange={(e) => setPortalForm({ ...portalForm, temporaryPasswordExpiryDays: parseInt(e.target.value) || 30 })} />
              ) : (
                <p className="text-sm text-white">{portalForm.temporaryPasswordExpiryDays} days</p>
              )}
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Max Login Attempts</label>
              {editingPortal ? (
                <input type="number" className="w-full px-3 py-2 syngh-input-3d text-sm" value={portalForm.maxLoginAttempts} onChange={(e) => setPortalForm({ ...portalForm, maxLoginAttempts: parseInt(e.target.value) || 5 })} />
              ) : (
                <p className="text-sm text-white">{portalForm.maxLoginAttempts} attempts</p>
              )}
            </div>
            <div>
              <label className="text-xs text-syngh-textMuted mb-1 block">Session Timeout (minutes)</label>
              {editingPortal ? (
                <input type="number" className="w-full px-3 py-2 syngh-input-3d text-sm" value={portalForm.sessionTimeoutMinutes} onChange={(e) => setPortalForm({ ...portalForm, sessionTimeoutMinutes: parseInt(e.target.value) || 30 })} />
              ) : (
                <p className="text-sm text-white">{portalForm.sessionTimeoutMinutes} minutes</p>
              )}
            </div>
          </div>
          {editingPortal && (
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setEditingPortal(false)} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              <button onClick={() => { setEditingPortal(false); setPortalSaveToast(true); setTimeout(() => setPortalSaveToast(false), 3000); }} className="px-4 py-2 rounded-lg text-sm text-black bg-syngh-gold hover:bg-syngh-goldLight transition-colors">Save Changes</button>
            </div>
          )}
          {portalSaveToast && (
            <div className="mt-3 flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
              <i className="ri-check-line text-green-400" />
              <p className="text-sm text-green-400">Portal settings saved successfully.</p>
            </div>
          )}
        </div>
        {/* Warning Messages */}
        <div className="syngh-card-elevated p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Warning Messages</h3>
          <div className="space-y-2">
            {[
              "Portal access is disabled for this member.",
              "Temporary password has been reset.",
              "Login details sent successfully.",
              "Member has already changed password. You can only reset it.",
            ].map((msg, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-syngh-bg border border-syngh-border">
                <i className="ri-error-warning-line text-syngh-gold" />
                <p className="text-sm text-white">{msg}</p>
              </div>
            ))}
          </div>
        </div>
        {/* Sample Credentials */}
        <div className="syngh-card-elevated p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Sample Credentials</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3 rounded-lg bg-syngh-bg border border-syngh-border">
              <p className="text-xs text-syngh-textMuted mb-1">Gym Code</p>
              <p className="text-sm text-white font-mono">SYNGH-CALOOCAN</p>
            </div>
            <div className="p-3 rounded-lg bg-syngh-bg border border-syngh-border">
              <p className="text-xs text-syngh-textMuted mb-1">Username Format</p>
              <p className="text-sm text-white font-mono">MEM-000245</p>
            </div>
            <div className="p-3 rounded-lg bg-syngh-bg border border-syngh-border">
              <p className="text-xs text-syngh-textMuted mb-1">Temporary Password Format</p>
              <p className="text-sm text-white font-mono">Temp@1234</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSecurity = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Current Gym" value={gymOwnerGym?.name || "No Gym"} icon="ri-building-line" />
        <StatCard label="Gym ID" value={gymOwnerGym?.id ? String(gymOwnerGym.id) : "N/A"} icon="ri-hashtag" />
        <StatCard label="Data Scope" value="This Gym Only" icon="ri-lock-line" color="bg-red-500/10" />
        <StatCard label="Branch" value={gymOwnerGym?.location || "N/A"} icon="ri-map-pin-line" />
      </div>
      <div className="syngh-card-elevated p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-syngh-gold/10 border border-syngh-gold/20">
            <i className="ri-shield-check-line text-lg text-syngh-gold" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Multi-Tenant Security</h3>
            <p className="text-sm text-syngh-textMuted">Data scope rules and developer guidelines</p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6 bg-syngh-gold/5 border border-syngh-gold/10">
          <div className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 bg-syngh-gold/10 border border-syngh-gold/20">
            <i className="ri-building-2-line text-sm text-syngh-gold" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white">
              Current Data Scope: <span className="text-syngh-gold">{gymOwnerGym?.name || "No Gym"}</span>
            </p>
            <p className="text-xs text-syngh-textMuted">
              Gym ID: {gymOwnerGym?.id ? String(gymOwnerGym.id) : "N/A"} · All data you see is restricted to this gym only
            </p>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded-md flex-shrink-0 bg-red-500/10 border border-red-500/20">
            <i className="ri-lock-line text-[10px] text-red-400" />
            <span className="text-[10px] font-medium whitespace-nowrap text-red-400">Locked</span>
          </div>
        </div>
        <h4 className="text-sm font-semibold text-white mb-3">Data Scope Rules</h4>
        <div className="space-y-2 mb-6">
          {dataScopeRules.map((rule, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-syngh-bg border border-syngh-border">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0" style={{ background: `${rule.color}10`, border: `1px solid ${rule.color}30` }}>
                <i className={`${rule.icon} text-sm`} style={{ color: rule.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white">{rule.role}</p>
                <p className="text-xs text-syngh-textMuted">{rule.description}</p>
              </div>
              <span className="px-2 py-1 rounded-md text-[10px] font-medium flex-shrink-0" style={{ background: `${rule.color}10`, color: rule.color, border: `1px solid ${rule.color}30` }}>
                {rule.scope}
              </span>
            </div>
          ))}
        </div>
        <h4 className="text-sm font-semibold text-white mb-3">Developer Notes</h4>
        <div className="space-y-2">
          {securityAuditNotes.map((note, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-syngh-bg border border-syngh-border">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 mt-0.5" style={{ background: `${note.priority === "Critical" ? "#EF4444" : note.priority === "High" ? "#F59E0B" : "#2563EB"}10`, border: `1px solid ${note.priority === "Critical" ? "#EF4444" : note.priority === "High" ? "#F59E0B" : "#2563EB"}30` }}>
                <i className="ri-error-warning-line text-sm" style={{ color: note.priority === "Critical" ? "#EF4444" : note.priority === "High" ? "#F59E0B" : "#2563EB" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white">{note.note}</p>
              </div>
              <span className="px-2 py-1 rounded-md text-[10px] font-medium flex-shrink-0" style={{ background: `${note.priority === "Critical" ? "#EF4444" : note.priority === "High" ? "#F59E0B" : "#2563EB"}10`, color: note.priority === "Critical" ? "#EF4444" : note.priority === "High" ? "#F59E0B" : "#2563EB", border: `1px solid ${note.priority === "Critical" ? "#EF4444" : note.priority === "High" ? "#F59E0B" : "#2563EB"}30` }}>
                {note.priority}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-center">
          <button
            onClick={() => navigate("/gym-owner/permissions")}
            className="px-6 py-2.5 rounded-xl text-sm font-medium text-black bg-syngh-gold hover:bg-syngh-goldLight transition-colors"
          >
            <i className="ri-shield-check-line mr-1" /> View Full Permissions Page
          </button>
        </div>
      </div>
    </div>
  );

  const tabContent: Record<string, React.ReactNode> = {
    Organization: renderOrganization(),
    Users: renderUsers(),
    Roles: renderRoles(),
    Plans: renderPlans(),
    Branches: renderBranches(),
    Coupons: renderCoupons(),
    Taxes: renderTaxes(),
    Units: renderUnits(),
    Batches: renderBatches(),
    "AI Zones": renderAiZones(),
    SMS: renderSms(),
    Backup: renderBackup(),
    Audit: renderAudit(),
    Categories: renderCategories(),
    "White Label": renderWhiteLabel(),
    Rewards: renderRewards(),
    "Referral Rewards": renderReferralRewards(),
    "Portal Access": renderPortalAccess(),
    Security: renderSecurity(),
  };

  return (
    <GymOwnerLayout
      title="Settings"
      subtitle="Configure your gym management system"
      headerActions={
        <div className="relative">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-syngh-textMuted" />
          <input
            className="pl-9 pr-4 py-2 syngh-input-3d text-sm placeholder-syngh-textMuted w-48 md:w-64"
            placeholder="Search settings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`syngh-tab px-3 py-2 ${activeTab === tab ? "active" : ""}`}
            >
              {tab}
            </button>
          ))}
        </div>
        {tabContent[activeTab]}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-syngh-card border border-syngh-border rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-syngh-border">
              <h3 className="text-lg font-semibold text-white">Add {showModal}</h3>
              <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center rounded-lg text-syngh-textMuted hover:text-white hover:bg-syngh-cardHover transition-all"><i className="ri-close-line text-lg" /></button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="text-xs text-syngh-textMuted mb-1 block">Name</label>
                <input className="w-full px-3 py-2 syngh-input-3d text-sm" placeholder="Enter name" />
              </div>
              <div>
                <label className="text-xs text-syngh-textMuted mb-1 block">Description</label>
                <textarea className="w-full px-3 py-2 syngh-input-3d text-sm" rows={3} placeholder="Enter description" />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-syngh-gold" />
                <label className="text-sm text-white">Active</label>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 p-4 border-t border-syngh-border">
              <button onClick={closeModal} className="syngh-pill px-4 py-2 text-sm">Cancel</button>
              <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-black bg-syngh-gold hover:bg-syngh-goldLight transition-colors">Save</button>
            </div>
          </div>
        </div>
      )}
    </GymOwnerLayout>
  );
}