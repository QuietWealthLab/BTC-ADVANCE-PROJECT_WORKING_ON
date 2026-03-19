import { useState, useEffect } from 'react';
import Dashboard from '../components/Dashboard';

export default function Home() {
  return (
    <div>
      <h1>AI-Powered Bitcoin Trading Dashboard</h1>
      <Dashboard />
    </div>
  );
}