// src/components/Sidebar.js

import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar() {
  const location = useLocation();
  const path = location.pathname;

  const linkClass = (route) =>
    path.startsWith(route)
      ? "sidebar-link active"
      : "sidebar-link";

  return (
    <div className="sidebar-container">
      <h2 className="sidebar-title">Manager Panel</h2>

      <nav className="sidebar-nav">
        <Link className={linkClass("/manager")} to="/manager">Dashboard</Link>
        <Link className={linkClass("/manager/employees")} to="/manager/employees">All Attendance</Link>
        <Link className={linkClass("/manager/calendar")} to="/manager/calendar">Team Calendar</Link>
        <Link className={linkClass("/manager/reports")} to="/manager/reports">Reports</Link>
        <Link className={linkClass("/profile")} to="/profile">Profile</Link>
      </nav>
    </div>
  );
}
