import React, { useEffect, useState } from 'react';
import api from '../api';
import { format } from 'date-fns';

export default function ReportsPage(){
  const [rows, setRows] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [employees, setEmployees] = useState([]);
  const [employeeFilter, setEmployeeFilter] = useState('');

  useEffect(()=>{ (async ()=>{ try{
    const att = await api.get('/attendance/all'); setRows(att.data || []);
    // try users endpoint if available to populate employee dropdown
    const u = await api.get('/users').catch(()=>null);
    if(u?.data) setEmployees(u.data);
    else {
      // derive from attendance records
      const unique = {};
      (att.data || []).forEach(r=> { if(r.userId){ unique[r.userId._id] = r.userId; }});
      setEmployees(Object.values(unique));
    }
  }catch(e){ console.error(e);} })(); },[]);

  const run = ()=>{
    let filtered = rows.slice();
    if(from) filtered = filtered.filter(r=> r.date >= from);
    if(to) filtered = filtered.filter(r=> r.date <= to);
    if(employeeFilter) filtered = filtered.filter(r=> r.userId && r.userId._id === employeeFilter);
    setRows(filtered);
  };

  const exportCSV = ()=>{
    const csv = rows.map(r=> [
      r.userId?.name || '',
      r.userId?.employeeId || '',
      r.userId?.department || '',
      r.date || '',
      r.checkInTime || '',
      r.checkOutTime || '',
      r.status || '',
      r.totalHours || ''
    ].map(v => `"${(v+'').replace(/"/g,'""')}"`).join(',')).join('\\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `attendance-report-${format(new Date(),'yyyyMMdd')}.csv`; a.click();
  };

  return (
    <div>
      <h3>Reports</h3>
      

      <div className="card">
        <table className="table"><thead><tr><th>Name</th><th>Emp ID</th><th>Dept</th><th>Date</th><th>In</th><th>Out</th><th>Status</th><th>Hours</th></tr></thead>
        <tbody>
          {rows.map(r=>(
            <tr key={r._id}>
              <td>{r.userId?.name}</td>
              <td>{r.userId?.employeeId}</td>
              <td>{r.userId?.department}</td>
              <td>{r.date}</td>
              <td>{r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString() : '-'}</td>
              <td>{r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString() : '-'}</td>
              <td>{r.status}</td>
              <td>{r.totalHours || '-'}</td>
            </tr>
          ))}
        </tbody></table>
      </div>
    </div>
  );
}
