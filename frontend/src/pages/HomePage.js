import React from 'react';
import { useStore } from '../store';
import EmployeeDashboard from './EmployeeDashboard';
import ManagerDashboard from './ManagerDashboard';
import { Link } from 'react-router-dom';

export default function HomePage(){
  const { user } = useStore();
  if(!user) return <div className="card">Please <Link to="/login">login</Link></div>;
  return (
    <div className="grid container">
      <div className="main">
        {user.role === 'employee' ? <EmployeeDashboard/> : <ManagerDashboard/>}
      </div>
      <aside className="side">
        <div className="card">
          <h3>Quick</h3>
          <Link to='/attendance'>Mark Attendance</Link><br/>
          <Link to='/history'>My Attendance History</Link>
        </div>
      </aside>
    </div>
  );
}
