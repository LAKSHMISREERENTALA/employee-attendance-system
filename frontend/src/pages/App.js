import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import { useStore } from './store';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import AttendancePage from './pages/AttendancePage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import ManagerDashboard from './pages/ManagerDashboard';
import AllEmployees from './pages/AllEmployees';
import TeamCalendar from './pages/TeamCalendar';
import ReportsPage from './pages/ReportsPage';

export default function App(){
  const { user } = useStore();
  return (
    <Router>
      <NavBar />
      <div className="container">
        <Routes>
          <Route path="/login" element={<LoginPage/>} />
          <Route path="/attendance" element={ user ? <AttendancePage/> : <Navigate to="/login" />} />
          <Route path="/history" element={ user ? <HistoryPage/> : <Navigate to="/login" />} />
          <Route path="/profile" element={ user ? <ProfilePage/> : <Navigate to="/login" />} />
          <Route path="/manager" element={ user?.role === 'manager' ? <ManagerDashboard/> : <Navigate to="/" /> } />
          <Route path="/manager/employees" element={ user?.role === 'manager' ? <AllEmployees/> : <Navigate to="/" /> } />
          <Route path="/manager/calendar" element={ user?.role === 'manager' ? <TeamCalendar/> : <Navigate to='/'/> } />
          <Route path="/manager/reports" element={ user?.role === 'manager' ? <ReportsPage/> : <Navigate to='/'/> } />
          <Route path="/" element={<HomePage/>} />
        </Routes>
      </div>
    </Router>
  );
}
