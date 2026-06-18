"use client";

import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { Trash2 } from 'lucide-react';

interface Message {
  id: number;
  type: string;
  name: string;
  email: string;
  message_text: string;
  createdAt: string;
}

export default function AdminInbox() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'feedback' | 'contact'>('all');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const token = Cookies.get('admin_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this message?')) return;
    
    try {
      const token = Cookies.get('admin_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        setMessages(prev => prev.filter(m => m.id !== id));
      }
    } catch (err) {
      console.error('Delete failed', err);
    }
  };

  const filteredMessages = messages.filter(m => filter === 'all' || m.type === filter);

  if (loading) return <div style={{ padding: '2rem' }}>Loading inbox...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Inbox</h1>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            onClick={() => setFilter('all')}
            style={{ padding: '0.5rem 1rem', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: filter === 'all' ? '#e2e8f0' : 'white', cursor: 'pointer' }}
          >
            All
          </button>
          <button 
            onClick={() => setFilter('contact')}
            style={{ padding: '0.5rem 1rem', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: filter === 'contact' ? '#e2e8f0' : 'white', cursor: 'pointer' }}
          >
            Contact
          </button>
          <button 
            onClick={() => setFilter('feedback')}
            style={{ padding: '0.5rem 1rem', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: filter === 'feedback' ? '#e2e8f0' : 'white', cursor: 'pointer' }}
          >
            Feedback
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredMessages.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#64748b' }}>
            No messages found.
          </div>
        ) : (
          filteredMessages.map(msg => (
            <div key={msg.id} style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '9999px', 
                      fontSize: '0.75rem', 
                      fontWeight: 'bold', 
                      textTransform: 'uppercase',
                      backgroundColor: msg.type === 'contact' ? '#dbeafe' : '#fce7f3',
                      color: msg.type === 'contact' ? '#1e40af' : '#be185d'
                    }}>
                      {msg.type}
                    </span>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>{msg.name}</h3>
                  </div>
                  <a href={`mailto:${msg.email}`} style={{ color: '#2563eb', fontSize: '0.9rem' }}>{msg.email}</a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ color: '#64748b', fontSize: '0.85rem' }}>
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                  <button onClick={() => handleDelete(msg.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }} aria-label="Delete">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div style={{ whiteSpace: 'pre-wrap', color: '#334155', lineHeight: '1.6', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '4px' }}>
                {msg.message_text}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
