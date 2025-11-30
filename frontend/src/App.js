/*
Employee Attendance - Full UI (Single-file React app)

How to use:
1. Copy this file to your frontend project's src/App.jsx (or src/App.js) and replace existing App.
2. Ensure you have an index.js that mounts <App /> (example provided below).
3. Install required dependencies in frontend folder:
   npm install react-router-dom axios zustand recharts react-calendar classnames date-fns

4. If you're using Tailwind, great. If not, the app still uses basic utility classes but will work without Tailwind.

5. Start frontend: npm start

Note: This App expects your backend at http://localhost:5000/api (change api.baseURL if different).

Files included (all code is inside this single React file for easy copy-paste):
- src/App.jsx  (default export)
- src/index.js (example below - paste into your index.js)

*/

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { create } from 'zustand';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid, Legend, BarChart, Bar 
} from 'recharts';

import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

// ------------------- API Setup -------------------
const api = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api' });

// ------------------- Zustand store -------------------
const useStore = create(set => ({
  token: localStorage.getItem('token') || null,
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  setAuth: (token, user) => set(() => { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); return { token, user }; }),
  logout: () => set(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); return { token: null, user: null }; })
}));

// Add token interceptor
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers['x-auth-token'] = token;
  return config;
});

// ------------------- Small UI components -------------------
import "./components/NavFix.css";

function Nav() {
  const { user, logout } = useStore();

  return (
    <nav className="nav-container">
      <div className="nav-left">
        <div className="nav-title">Attendance App</div>

        {user && (
          <div className="nav-links">
            <Link to="/">Home</Link>
            {user.role === "manager" && <Link to="/manager">Manager</Link>}
            <Link to="/profile">Profile</Link>
          </div>
        )}
      </div>

      {user && (
        <button onClick={logout} className="logout-btn">
          Logout
        </button>
      )}
    </nav>
  );
}




import { Outlet } from "react-router-dom";

function Layout() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Nav />
      <div className="p-6">
        <Outlet />   {/* THIS is what renders: Home / Attendance / History / Profile */}
      </div>
    </div>
  );
}


// ------------------- Pages -------------------
function LoginPage() {
  const setAuth = useStore(s => s.setAuth);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const login = async () => {
    try {
      const res = await api.post("/auth/login", { email, password });
      setAuth(res.data.token, res.data.user);
      navigate("/");
    } catch (err) {
      setMsg(err?.response?.data?.msg || "Login failed");
    }
  };

  const demoLogin = async () => {
    try {
      const res = await api.post("/auth/login", {
        email: "alice@example.com",
        password: "password123"
      });
      setAuth(res.data.token, res.data.user);
      navigate("/");
    } catch (err) {
      setMsg("Demo login failed");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Login</h2>

      <div className="mb-3">
        <label>Email</label>
        <input
          className="w-full border p-2 rounded"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter email"
        />
      </div>

      <div className="mb-3">
        <label>Password</label>
        <input
          className="w-full border p-2 rounded"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter password"
        />
      </div>

      <button onClick={login} className="bg-blue-600 text-white px-4 py-2 rounded w-full">
        Login
      </button>

      <hr className="my-4" />

      <button onClick={demoLogin} className="bg-gray-700 text-white px-4 py-2 rounded w-full">
        Demo Login as Alice
      </button>

      <p className="text-red-600 mt-3">{msg}</p>
    </div>
  );
}


function Home(){
  const { user } = useStore();
  if(!user) return <Navigate to="/login" />;
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="col-span-2 bg-white p-4 rounded shadow">
        {user.role === 'employee' ? <EmployeeDashboard/> : <ManagerDashboard/>}
      </div>
      <div className="bg-white p-4 rounded shadow">
        <QuickActions />
      </div>
    </div>
  );
}

function QuickActions(){
  const [status, setStatus] = useState('');
  const token = useStore(s=>s.token);
  const fetchToday = async ()=>{
    try{ const res = await api.get('/attendance/today'); setStatus(JSON.stringify(res.data)); }catch(e){ setStatus(''); }
  }
  useEffect(()=>{ fetchToday(); },[]);

  return (
    <div>
      <h3 className="font-semibold mb-2">Quick</h3>
      <Link to="/attendance" className="block mb-2 text-blue-600">Mark Attendance</Link>
      <Link to="/history" className="block mb-2 text-blue-600">My Attendance History</Link>
      <div className="mt-4 text-sm text-gray-600">Today: {status}</div>
    </div>
  );
}

function EmployeeDashboard(){
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(()=>{
    const load = async ()=>{
      try{
        const s = await api.get('/attendance/my-summary');
        setSummary(s.data);
        const r = await api.get('/dashboard/employee');
        setRecent(r.data.recent || []);
      }catch(e){ console.error(e); }
    }
    load();
  },[]);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Employee Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-green-50 rounded">Present: {summary?.present || 0}</div>
        <div className="p-4 bg-red-50 rounded">Absent: {summary?.absent || 0}</div>
        <div className="p-4 bg-yellow-50 rounded">Late: {summary?.late || 0}</div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-semibold mb-2">Recent Attendance (last 7)</h3>
        <ul>
          {recent.map(r=> (
            <li key={r._id} className="border-b py-2">{r.date} - In: {r.checkInTime?new Date(r.checkInTime).toLocaleTimeString():'-'} Out: {r.checkOutTime?new Date(r.checkOutTime).toLocaleTimeString():'-'} Status: {r.status}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ManagerDashboard(){
  const [stats, setStats] = useState({ totalEmployees: 0, presentToday:0, absentToday:0, lateToday:0 });
  const [weekly, setWeekly] = useState([]);
  const [deptData, setDeptData] = useState([]);
  const [todayList, setTodayList] = useState([]);

  useEffect(()=> {
    const load = async ()=> {
      try{
        const d = await api.get('/dashboard/manager').catch(()=>null);
        if(d?.data){
          setStats({
            totalEmployees: d.data.totalEmployees || 0,
            presentToday: d.data.presentToday || 0,
            absentToday: d.data.absentToday || 0,
            lateToday: d.data.lateToday || 0
          });
        }

        const res = await api.get('/attendance/all');
        const all = res.data || [];

        const today = new Date().toISOString().slice(0,10);
        const todayRecords = all.filter(r=> r.date === today);
        setTodayList(todayRecords);

        const arr = [];
        for(let i=6;i>=0;i--){
          const d = new Date();
          d.setDate(d.getDate()-i);
          const key = d.toISOString().slice(0,10);
          const count = all.filter(r=> r.date===key && r.status==='present').length;
          arr.push({ day: d.toLocaleDateString('en-US',{weekday:'short'}), present: count });
        }
        setWeekly(arr);

        const deptMap = {};
        all.forEach(r=>{
          const dep = r.userId?.department || 'Unknown';
          deptMap[dep] = (deptMap[dep]||0) + (r.status === 'present' ? 1 : 0);
        });
        setDeptData(Object.keys(deptMap).map(k=>({ department:k, count: deptMap[k] })));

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
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="present" stroke="#4f46e5" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{marginTop:0}}>Department - Present</h3>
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
          <thead><tr><th>Name</th><th>Dept</th><th>In</th><th>Out</th><th>Status</th></tr></thead>
          <tbody>
            {todayList.map(r=>(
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
      </div>

    </div>
  );
}


function AttendancePage(){
  const [msg, setMsg] = useState('');
  const checkIn = async ()=>{
    try{ await api.post('/attendance/checkin'); setMsg('Checked in'); }catch(e){ setMsg(e?.response?.data?.msg || 'Error'); }
  }
  const checkOut = async ()=>{
    try{ await api.post('/attendance/checkout'); setMsg('Checked out'); }catch(e){ setMsg(e?.response?.data?.msg || 'Error'); }
  }
  return (
    <div className="max-w-md bg-white p-6 rounded shadow">
      <h3 className="font-semibold mb-2">Mark Attendance</h3>
      <div className="flex gap-2">
        <button onClick={checkIn} className="bg-green-600 text-white px-4 py-2 rounded">Check In</button>
        <button onClick={checkOut} className="bg-indigo-600 text-white px-4 py-2 rounded">Check Out</button>
      </div>
      <p className="mt-3">{msg}</p>
    </div>
  );
}

function HistoryPage(){
  const [records, setRecords] = useState([]);
  useEffect(()=>{
    const load = async ()=>{
      try{ const res = await api.get('/attendance/my-history'); setRecords(res.data); }catch(e){ console.error(e); }
    }
    load();
  },[]);

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-2">My Attendance History</h3>
      <table className="w-full text-left">
        <thead><tr><th>Date</th><th>Check In</th><th>Check Out</th><th>Status</th><th>Hours</th></tr></thead>
        <tbody>
          {records.map(r=> (
            <tr key={r._id} className="border-t"><td>{r.date}</td><td>{r.checkInTime?new Date(r.checkInTime).toLocaleTimeString():'-'}</td><td>{r.checkOutTime?new Date(r.checkOutTime).toLocaleTimeString():'-'}</td><td>{r.status}</td><td>{r.totalHours}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProfilePage(){
  const { user } = useStore();
  if(!user) return <Navigate to="/login" />;
  return (
    <div className="bg-white p-4 rounded shadow max-w-md">
      <h3 className="font-semibold mb-2">Profile</h3>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>
    </div>
  );
}

import ManagerLayout from './components/ManagerLayout';
/* (place import near top with the other imports) */

function ManagerRoutes(){
  return (
    <ManagerLayout>
      <Routes>
        <Route path="/manager" element={<ManagerDashboard/>} />
        <Route path="/manager/employees" element={<AllEmployees/>} />
        <Route path="/manager/calendar" element={<TeamCalendar/>} />
        <Route path="/manager/reports" element={<ReportsPage/>} />
      </Routes>
    </ManagerLayout>
  );
}

function AllEmployees(){
  const [list, setList] = useState([]);
  useEffect(()=>{ (async ()=>{ try{ const res = await api.get('/attendance/all'); setList(res.data); }catch(e){ console.error(e); } })(); },[]);
  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-2">All Employees Attendance</h3>
      <table className="w-full text-left">
        <thead><tr><th>Name</th><th>Date</th><th>CheckIn</th><th>CheckOut</th><th>Status</th></tr></thead>
        <tbody>
          {list.map(r=> (
            <tr key={r._id} className="border-t"><td>{r.userId?.name}</td><td>{r.date}</td><td>{r.checkInTime?new Date(r.checkInTime).toLocaleTimeString():'-'}</td><td>{r.checkOutTime?new Date(r.checkOutTime).toLocaleTimeString():'-'}</td><td>{r.status}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TeamCalendar(){
  const [value, setValue] = useState(new Date());
  const [records, setRecords] = useState([]);
  useEffect(()=>{ (async ()=>{ try{ const res = await api.get('/attendance/all'); setRecords(res.data); }catch(e){ console.error(e); } })(); },[]);
  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-2">Team Calendar View</h3>
      <Calendar onChange={setValue} value={value} />
      <p className="mt-2 text-sm">Selected date: {value.toISOString().slice(0,10)}</p>
    </div>
  );
}

function ReportsPage(){
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState([]);
  const exportCSV = ()=>{
    const csv = rows.map(r=> [r.userId?.name, r.date, r.checkInTime, r.checkOutTime, r.status, r.totalHours].join(',')).join('\n');
    const blob = new Blob([csv], { type:'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'report.csv'; a.click();
  }
  const run = async ()=>{
    try{ const res = await api.get('/attendance/all'); setRows(res.data); }catch(e){ console.error(e); }
  }
  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-2">Reports</h3>
      <div className="flex gap-2 mb-2">
        <input value={from} onChange={e=>setFrom(e.target.value)} placeholder="from yyyy-mm-dd" className="border p-1" />
        <input value={to} onChange={e=>setTo(e.target.value)} placeholder="to yyyy-mm-dd" className="border p-1" />
        <button onClick={run} className="bg-blue-600 text-white px-3 py-1 rounded">Run</button>
        <button onClick={exportCSV} className="bg-green-600 text-white px-3 py-1 rounded">Export CSV</button>
      </div>
      <table className="w-full text-left"><thead><tr><th>Name</th><th>Date</th><th>Status</th></tr></thead><tbody>{rows.map(r=> (<tr key={r._id}><td>{r.userId?.name}</td><td>{r.date}</td><td>{r.status}</td></tr>))}</tbody></table>
    </div>
  );
}

// ------------------- App -------------------
export default function App() {
  const { user } = useStore();

  return (
    <Router>
      <Routes>

        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />

        {/* Employee Routes (inside Layout) */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* Manager Routes (NO Layout → uses ManagerLayout) */}
        <Route
          path="/manager"
          element={
            user?.role === "manager" ? <ManagerLayout /> : <Navigate to="/" />
          }
        >
          <Route index element={<ManagerDashboard />} />
          <Route path="employees" element={<AllEmployees />} />
          <Route path="calendar" element={<TeamCalendar />} />
          <Route path="reports" element={<ReportsPage />} />
        </Route>

      </Routes>
    </Router>
  );
}

