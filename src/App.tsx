import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./router";
import { I18nextProvider } from "react-i18next";
import { ThemeProvider } from "./contexts/ThemeContext";
import { MemberProvider } from "./contexts/MemberContext";
import { SharedModalsProvider } from "./contexts/SharedModalsContext";
import { MasterDataProvider } from "./contexts/MasterDataContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { SharedModalsRenderer } from "./components/feature/SharedModals";
import i18n from "./i18n";

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <NotificationProvider>
        <SharedModalsProvider>
          <MasterDataProvider>
          <MemberProvider>
            <BrowserRouter basename={__BASE_PATH__}>
              <AppRoutes />
              <SharedModalsRenderer />
            </BrowserRouter>
          </MemberProvider>
          </MasterDataProvider>
        </SharedModalsProvider>
        </NotificationProvider>
      </ThemeProvider>
    </I18nextProvider>
  );
}

export default App;