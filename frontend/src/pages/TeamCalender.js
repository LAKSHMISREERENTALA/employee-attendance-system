import React, { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import api from '../api';
import { format } from 'date-fns';

export default function TeamCalendar(){
  const [value, setValue] = useState(new Date());
  const [records, setRecords] = useState([]);
  useEffect(()=>{ (async ()=>{ try{ const res = await api.get('/attendance/all'); setRecords(res.data || []); }catch(e){ console.error(e); } })(); },[]);

  // map date -> statuses
  const mapByDate = {};
  records.forEach(r=>{
    mapByDate[r.date] = mapByDate[r.date] || [];
    mapByDate[r.date].push(r);
  });

  const tileClassName = ({ date, view }) => {
    if(view !== 'month') return null;
    const key = format(date,'yyyy-MM-dd');
    const list = mapByDate[key];
    if(!list) return null;
    const counts = { present:0, absent:0, late:0, 'half-day':0 };
    list.forEach(x=> counts[x.status] = (counts[x.status]||0) + 1);
    // pick highest
    const max = Object.keys(counts).reduce((a,b)=> counts[a]>=counts[b]?a:b);
    if(max === 'present') return 'calendar-present';
    if(max === 'absent') return 'calendar-absent';
    if(max === 'late') return 'calendar-late';
    if(max === 'half-day') return 'calendar-halfday';
    return null;
  };

  const selected = format(value,'yyyy-MM-dd');
  const list = records.filter(r=> r.date === selected);

  return (
    <div>
      <h3>Team Calendar</h3>
      <div style={{display:'flex', gap:16}}>
        <div className="card">
          <Calendar value={value} onChange={setValue} tileClassName={tileClassName} />
          <div style={{marginTop:8}}>
            <span style={{display:'inline-block', marginRight:8'}}><b>Legend:</b></span>
            <span style={{background:'#dcfce7',padding:'4px 8px',borderRadius:6,marginRight:6}}>Present</span>
            <span style={{background:'#fee2e2',padding:'4px 8px',borderRadius:6,marginRight:6}}>Absent</span>
            <span style={{background:'#fff7ed',padding:'4px 8px',borderRadius:6,marginRight:6}}>Late</span>
            <span style={{background:'#fff4e6',padding:'4px 8px',borderRadius:6}}>Half-day</span>
          </div>
        </div>

        <div style={{flex:1}}>
          <div className="card">
            <h4 style={{marginTop:0}}>Records for {selected}</h4>
            {list.length===0 ? <div className="small">No records for this date</div> : (
              <table className="table">
                <thead><tr><th>Name</th><th>Dept</th><th>In</th><th>Out</th><th>Status</th></tr></thead>
                <tbody>
                  {list.map(r=>(
                    <tr key={r._id}>
                      <td>{r.userId?.name}</td>
                      <td>{r.userId?.department}</td>
                      <td>{r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString() : '-'}</td>
                      <td>{r.checkOutTime ? new Date(r.checkOutTime).toLocaleTimeString() : '-'}</td>
                      <td>{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
