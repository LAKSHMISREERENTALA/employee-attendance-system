import React, { useEffect, useState } from 'react';
import api from '../api';

export default function EmployeeDashboard(){
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  useEffect(()=>{
    (async ()=>{
      try{
        const s = await api.get('/attendance/my-summary');
        setSummary(s.data);
        const r = await api.get('/dashboard/employee');
        setRecent(r.data.recent || []);
      }catch(e){ console.error(e); }
    })();
  },[]);
  return (
    <div>
      <h2>Employee Dashboard</h2>
      <div className="cards">
        <div className="card">Present: {summary?.present || 0}</div>
        <div className="card">Absent: {summary?.absent || 0}</div>
        <div className="card">Late: {summary?.late || 0}</div>
      </div>
      <div className="card">
        <h3>Recent Attendance (last 7)</h3>
        <ul>
          {recent.map(r=> <li key={r._id}>{r.date} - In: {r.checkInTime?new Date(r.checkInTime).toLocaleTimeString():'-'} Out: {r.checkOutTime?new Date(r.checkOutTime).toLocaleTimeString():'-'} Status: {r.status}</li>)}
        </ul>
      </div>
    </div>
  );
}
