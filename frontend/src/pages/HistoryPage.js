import React, { useEffect, useState } from 'react';
import api from '../api';

export default function HistoryPage(){
  const [records, setRecords] = useState([]);
  useEffect(()=>{ (async ()=>{ try{ const res = await api.get('/attendance/my-history'); setRecords(res.data); }catch(e){ console.error(e); } })(); },[]);
  return (
    <div className="card">
      <h3>My Attendance History</h3>
      <table className="table"><thead><tr><th>Date</th><th>In</th><th>Out</th><th>Status</th><th>Hours</th></tr></thead>
      <tbody>{records.map(r=>(<tr key={r._id}><td>{r.date}</td><td>{r.checkInTime?new Date(r.checkInTime).toLocaleTimeString():'-'}</td><td>{r.checkOutTime?new Date(r.checkOutTime).toLocaleTimeString():'-'}</td><td>{r.status}</td><td>{r.totalHours}</td></tr>))}</tbody></table>
    </div>
  );
}
