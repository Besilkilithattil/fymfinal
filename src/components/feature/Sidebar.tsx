import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface SidebarItem {
  label: string;
  icon: string;
  path: string;
  active?: boolean;
}

interface SidebarProps {
  items: SidebarItem[];
  userType: string;
  userName: string;
  gymName?: string;
}

export default function Sidebar({ items, userType, userName, gymName }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-syngh-card border border-syngh-border text-syngh-gold"
      >
        <i className={`ri-${mobileOpen ? "close" : "menu"}-line text-xl`} />
      </button>

      <div
        className={`fixed inset-y-0 left-0 z-40 bg-syngh-card border-r border-syngh-border flex flex-col transition-all duration-300
        ${collapsed ? "w-20" : "w-64"}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <div className="flex items-center justify-between px-4 py-5 border-b border-syngh-border">
          <div className={`flex items-center gap-3 ${collapsed ? "justify-center w-full" : ""}`}>
            <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-syngh-gold/10 border border-syngh-gold/20">
              <i className="ri-apps-line text-syngh-gold text-lg" />
            </div>
            {!collapsed && (
              <div>
                <h1 className="text-white font-bold text-lg tracking-wider">SYNGH</h1>
                <p className="text-syngh-gold text-[10px] tracking-widest uppercase">OS</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex w-7 h-7 items-center justify-center rounded-md text-syngh-textMuted hover:text-syngh-gold transition-colors"
          >
            {collapsed ? (
              <i className="ri-arrow-right-s-line text-lg" />
            ) : (
              <i className="ri-arrow-left-s-line text-lg" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <div className={`px-4 mb-2 ${collapsed ? "text-center" : ""}`}>
            <p className="text-[10px] uppercase tracking-widest text-syngh-textDark font-semibold">
              {collapsed ? "..." : "Main Menu"}
            </p>
          </div>
          <nav className="space-y-1 px-3">
            {items.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group
                  ${item.active
                    ? "bg-syngh-gold/10 text-syngh-gold border border-syngh-gold/20"
                    : "text-syngh-textMuted hover:text-syngh-text hover:bg-syngh-cardHover border border-transparent"
                  }
                  ${collapsed ? "justify-center" : ""}
                `}
              >
                <span className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                  <i className={`${item.icon} text-lg`} />
                </span>
                {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                {item.active && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-syngh-gold" />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="border-t border-syngh-border p-4">
          <div className={`flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
            <div className="w-9 h-9 rounded-full bg-syngh-gold/10 border border-syngh-gold/20 flex items-center justify-center flex-shrink-0">
              <i className="ri-user-line text-syngh-gold text-sm" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{userName}</p>
                <p className="text-xs text-syngh-gold truncate">{userType}</p>
                {gymName && <p className="text-[10px] text-syngh-textMuted truncate">{gymName}</p>}
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
}