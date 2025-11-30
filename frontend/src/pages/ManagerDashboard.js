import React, { useEffect, useState } from 'react';
import api from '../api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid, Legend } from 'recharts';
import { format, subDays } from 'date-fns';

export default function ManagerDashboard(){
  const [stats, setStats] = useState({ totalEmployees: 0, presentToday:0, absentToday:0, lateToday:0 });
  const [weekly, setWeekly] = useState([]); // { date, present }
  const [deptData, setDeptData] = useState([]); // { department, count }
  const [todayList, setTodayList] = useState([]); // attendance records for today

  useEffect(()=> {
    const load = async ()=> {
      try{
        // Try dashboard/manager if exists (fast)
        const d = await api.get('/dashboard/manager').catch(()=>null);
        if(d?.data){
          setStats({
            totalEmployees: d.data.totalEmployees || 0,
            presentToday: d.data.presentToday || 0,
            absentToday: d.data.absentToday || 0,
            lateToday: d.data.lateToday || 0
          });
        }

        // Fallback: compute from /attendance/all
        const res = await api.get('/attendance/all');
        const all = res.data || [];

        // Today list
        const today = format(new Date(), 'yyyy-MM-dd');
        const todayRecords = all.filter(r=> r.date === today);
        setTodayList(todayRecords);

        // weekly: last 7 days counts
        const arr = [];
        for(let i=6;i>=0;i--){
          const dDate = subDays(new Date(), i);
          const key = format(dDate,'yyyy-MM-dd');
          const count = all.filter(r=> r.date===key && r.status==='present').length;
          arr.push({ date: format(dDate,'EEE'), present: count });
        }
        setWeekly(arr);

        // dept counts (based on userId.department)
        const deptMap = {};
        all.forEach(r=>{
          const dep = r.userId?.department || 'Unknown';
          deptMap[dep] = (deptMap[dep]||0) + (r.status === 'present' ? 1 : 0);
        });
        setDeptData(Object.keys(deptMap).map(k=>({ department:k, count: deptMap[k] })));

        // totals (fallback if dashboard/manager not provided)
        if(!d?.data){
          const usersRes = await api.get('/users').catch(()=>null); // if users endpoint exists
          const totalEmployees = usersRes?.data?.length || Array.from(new Set(all.map(a=>a.userId?._id))).length;
          const presentToday = todayRecords.filter(r=> r.status==='present').length;
          const absentToday = todayRecords.filter(r=> r.status==='absent').length;
          const lateToday = todayRecords.filter(r=> r.status==='late').length;
          setStats({ totalEmployees, presentToday, absentToday, lateToday });
        }

      }catch(e){ console.error(e); }
    };
    load();
  },[]);

  return (
    <div>
      <h2 style={{marginBottom:12}}>Manager Dashboard</h2>

      <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:16}}>
        <div className="card">Total Employees<br /><strong style={{fontSize:20}}>{stats.totalEmployees}</strong></div>
        <div className="card">Present Today<br /><strong style={{fontSize:20, color:'#16a34a'}}>{stats.presentToday}</strong></div>
        <div className="card">Absent Today<br /><strong style={{fontSize:20, color:'#ef4444'}}>{stats.absentToday}</strong></div>
        <div className="card">Late Today<br /><strong style={{fontSize:20, color:'#f59e0b'}}>{stats.lateToday}</strong></div>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'2fr 1fr', gap:16, marginBottom:16}}>
        <div className="card">
          <h3 style={{marginTop:0}}>Weekly Attendance (Present)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weekly}>
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="present" stroke="#4f46e5" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{marginTop:0}}>Department - Present (sample)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="department" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 style={{marginTop:0}}>Today's Attendance</h3>
        <table className="table">
          <thead><tr><th>Name</th><th>Department</th><th>In</th><th>Out</th><th>Status</th></tr></thead>
          <tbody>
            {todayList.map(r=>(
              <tr key={r._id}>
                <td>{r.userId?.name || '—'}</td>
                <td>{r.userId?.department || '—'}</td>
                <td>{r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString() : '-'}</td>
                <td>{r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString() : '-'}</td>
                <td>{r.status}</td>
              </tr>
            ))}
            {todayList.length===0 && <tr><td colSpan={5} className="small">No records for today</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
