import React, { useState } from 'react';
import api from '../api';
import { useStore } from '../store';
import { useNavigate } from 'react-router-dom';

export default function LoginPage(){
  const setAuth = useStore(s=>s.setAuth);
  const nav = useNavigate();
  const [msg, setMsg] = useState('');
  const demo = async ()=>{ 
    try{
      const res = await api.post('/auth/login', { email:'alice@example.com', password:'password123' });
      setAuth(res.data.token, res.data.user);
      nav('/');
    }catch(e){
      setMsg(e?.response?.data?.msg || 'Login failed');
    }
  }
  return (
    <div className="card">
      <h2>Login</h2>
      <p>Demo: alice@example.com / password123</p>
      <button onClick={demo} className="btn">Login as Alice</button>
      <div className="error">{msg}</div>
    </div>
  );
}
