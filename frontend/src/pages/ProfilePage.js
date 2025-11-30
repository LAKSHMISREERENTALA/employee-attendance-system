import React from 'react';
import { useStore } from '../store';

export default function ProfilePage(){
  const { user } = useStore();
  if(!user) return <div>Please login</div>;
  return (
    <div className="card">
      <h3>Profile</h3>
      <p><b>Name:</b> {user.name}</p>
      <p><b>Email:</b> {user.email}</p>
      <p><b>Role:</b> {user.role}</p>
    </div>
  );
}
