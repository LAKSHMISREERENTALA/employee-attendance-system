// src/components/ManagerLayout.js

import React from "react";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";
import "./ManagerLayout.css";

export default function ManagerLayout() {
  return (
    <div className="manager-layout">
      <Sidebar />

      <main className="manager-main">
        <Outlet />
      </main>
    </div>
  );
}
