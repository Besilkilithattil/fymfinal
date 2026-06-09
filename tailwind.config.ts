/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        syngh: {
          bg: "var(--syngh-bg)",
          card: "var(--syngh-card)",
          cardHover: "var(--syngh-card-hover)",
          border: "var(--syngh-border)",
          borderLight: "var(--syngh-border-light)",
          gold: "#D4AF37",
          goldLight: "#F5D76E",
          goldDark: "#B8960B",
          text: "var(--syngh-text)",
          textMuted: "var(--syngh-text-muted)",
          textDark: "var(--syngh-text-dark)",
          sidebar: "var(--syngh-sidebar)",
          sidebarBorder: "var(--syngh-sidebar-border)",
          sidebarText: "var(--syngh-sidebar-text)",
          sidebarActiveText: "var(--syngh-sidebar-active-text)",
          sidebarActiveBg: "var(--syngh-sidebar-active-bg)",
          topbar: "var(--syngh-topbar)",
          success: "#16A34A",
          warning: "#F59E0B",
          danger: "#DC2626",
          info: "#2563EB",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "18px",
        "2xl": "20px",
        "3xl": "24px",
      },
      boxShadow: {
        soft: "0 1px 4px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)",
        card: "var(--syngh-shadow-card)",
        elevated: "var(--syngh-shadow-elevated)",
        lift: "var(--syngh-shadow-lift)",
      },
    },
  },
  plugins: [],
}