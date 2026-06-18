"use client";

import React, { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, FileText, Tags, Activity } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get('admin_token');
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch dashboard stats", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading dashboard...</div>;
  }

  if (!stats) {
    return <div style={{ padding: '2rem', color: 'red' }}>Failed to load dashboard data.</div>;
  }

  const kpiStyle = {
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flex: '1 1 200px'
  };

  const iconBoxStyle = {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title">Dashboard Overview</h1>
        <Link href="/admin/articles/create" className="admin-btn admin-btn-primary">
          + New Article
        </Link>
      </div>
      
      {/* KPI Cards */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="admin-card" style={kpiStyle}>
          <div style={{ ...iconBoxStyle, backgroundColor: '#e0f2fe', color: '#0284c7' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.875rem', fontWeight: 500 }}>Total Visitors</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
              {stats.totalVisitors.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="admin-card" style={kpiStyle}>
          <div style={{ ...iconBoxStyle, backgroundColor: '#f3e8ff', color: '#9333ea' }}>
            <FileText size={24} />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.875rem', fontWeight: 500 }}>Total Articles</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
              {stats.totalArticles.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="admin-card" style={kpiStyle}>
          <div style={{ ...iconBoxStyle, backgroundColor: '#fef3c7', color: '#d97706' }}>
            <Tags size={24} />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.875rem', fontWeight: 500 }}>Categories</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
              {stats.totalCategories.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="admin-card" style={kpiStyle}>
          <div style={{ ...iconBoxStyle, backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <Activity size={24} />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.875rem', fontWeight: 500 }}>Active Sessions</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
              {stats.activeSessions} <span style={{fontSize:'0.75rem', color: '#16a34a', fontWeight:'normal'}}>Right Now</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="admin-card" style={{ marginBottom: '2rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>Traffic Overview (Last 7 Days)</h2>
          <p style={{ color: '#64748b', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>Visitor traffic and page views on your portal</p>
        </div>
        <div style={{ width: '100%', height: '350px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.visitorHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9333ea" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ fontWeight: 600, color: '#0f172a', marginBottom: '0.5rem' }}
              />
              <Area type="monotone" dataKey="pageViews" name="Page Views" stroke="#9333ea" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
              <Area type="monotone" dataKey="visitors" name="Unique Visitors" stroke="#0284c7" strokeWidth={3} fillOpacity={1} fill="url(#colorVisitors)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      
    </div>
  );
}
