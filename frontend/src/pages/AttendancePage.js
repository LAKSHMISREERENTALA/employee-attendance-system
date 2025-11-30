import React, { useState } from 'react';
import api from '../api';

export default function AttendancePage(){
  const [msg, setMsg] = useState('');
  const checkIn = async ()=>{ try{ await api.post('/attendance/checkin'); setMsg('Checked in'); }catch(e){ setMsg(e?.response?.data?.msg||'Error'); } };
  const checkOut = async ()=>{ try{ await api.post('/attendance/checkout'); setMsg('Checked out'); }catch(e){ setMsg(e?.response?.data?.msg||'Error'); } };
  return (
    <div className="card">
      <h3>Mark Attendance</h3>
      <div className="actions">
        <button onClick={checkIn} className="btn green">Check In</button>
        <button onClick={checkOut} className="btn blue">Check Out</button>
      </div>
      <div>{msg}</div>
    </div>
  );
}
