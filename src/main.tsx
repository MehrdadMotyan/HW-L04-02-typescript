import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

import "./styles/design.css";
import "./index.css";

import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { AppDataProvider } from "./context/AppDataContext";
import ToastProvider from "./components/ToastProvider";

const rootElement = document.getElementById("root") as HTMLElement;

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppDataProvider>
        <AuthProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </AuthProvider>
      </AppDataProvider>
    </BrowserRouter>
  </React.StrictMode>
);
