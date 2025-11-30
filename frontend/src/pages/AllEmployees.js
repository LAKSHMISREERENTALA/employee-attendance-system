import React, { useEffect, useState } from 'react';
import api from '../api';

export default function AllEmployees(){
  const [list, setList] = useState([]);
  const [filterName, setFilterName] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(()=>{ (async ()=>{ try{ const res = await api.get('/attendance/all'); setList(res.data || []); }catch(e){ console.error(e); } })(); },[]);

  const filtered = list.filter(r=>{
    if(filterName && !(r.userId?.name || '').toLowerCase().includes(filterName.toLowerCase())) return false;
    if(filterStatus && r.status !== filterStatus) return false;
    if(filterDate && r.date !== filterDate) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageData = filtered.slice((page-1)*pageSize, page*pageSize);

  return (
    <div>
      <h3>All Employees Attendance</h3>
      <div style={{display:'flex', gap:8, marginBottom:10, alignItems:'center'}}>
        <input placeholder="Filter by name" value={filterName} onChange={e=>{ setFilterName(e.target.value); setPage(1); }} />
        <select value={filterStatus} onChange={e=>{ setFilterStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="present">Present</option>
          <option value="absent">Absent</option>
          <option value="late">Late</option>
          <option value="half-day">Half-day</option>
        </select>
        <input type="date" value={filterDate} onChange={e=>{ setFilterDate(e.target.value); setPage(1); }} />
        <button className="btn" onClick={()=>{ setFilterName(''); setFilterStatus(''); setFilterDate(''); setPage(1); }}>Reset</button>
      </div>

      <div className="card">
        <table className="table">
          <thead><tr><th>Name</th><th>Dept</th><th>Date</th><th>In</th><th>Out</th><th>Status</th><th>Hours</th></tr></thead>
          <tbody>
            {pageData.map(r=>(
              <tr key={r._id}>
                <td>{r.userId?.name}</td>
                <td>{r.userId?.department || '-'}</td>
                <td>{r.date}</td>
                <td>{r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString() : '-'}</td>
                <td>{r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString() : '-'}</td>
                <td>{r.status}</td>
                <td>{r.totalHours || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8}}>
          <div className="small">Showing { (page-1)*pageSize + 1 } - { Math.min(page*pageSize, filtered.length) } of {filtered.length}</div>
          <div style={{display:'flex', gap:8}}>
            <button className="btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button>
            <div style={{display:'flex', alignItems:'center', gap:6}}><span>Page</span><strong>{page}/{totalPages}</strong></div>
            <button className="btn" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
