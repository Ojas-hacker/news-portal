"use client";

import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    site_name: '',
    seo_title: '',
    seo_description: '',
    seo_keywords: '',
    contact_email: '',
    logo_url: '',
    favicon_url: '',
    social_facebook: '',
    social_twitter: '',
    social_youtube: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/settings`)
      .then(res => res.json())
      .then(data => {
        if (data && Object.keys(data).length > 0) {
          setSettings(prev => ({ ...prev, ...data }));
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('image', file);

      try {
        const token = Cookies.get('admin_token');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/upload`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        
        if (res.ok) {
          const data = await res.json();
          setSettings(prev => ({ ...prev, logo_url: data.url }));
        } else {
          setMessage('Image upload failed');
        }
      } catch (error) {
        console.error(error);
        setMessage('Image upload failed');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    
    try {
      const token = Cookies.get('admin_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      
      if (res.ok) {
        setMessage('Settings updated successfully! Refresh the main site to see changes.');
        // Briefly wait and refresh so context updates in admin if needed
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setMessage('Failed to update settings');
      }
    } catch (err) {
      console.error(err);
      setMessage('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading settings...</div>;

  const isError = message.toLowerCase().includes('fail');

  return (
    <div style={{ padding: '2rem', maxWidth: '800px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Global Site Settings</h1>
      
      {message && (
        <div style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '4px', backgroundColor: isError ? '#fef2f2' : '#ecfdf5', color: isError ? '#991b1b' : '#065f46', border: `1px solid ${isError ? '#fca5a5' : '#6ee7b7'}` }}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: 'white' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1rem' }}>Brand & Identity</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>Site Name</label>
              <input 
                type="text" 
                name="site_name" 
                value={settings.site_name} 
                onChange={handleChange} 
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%' }}
                required 
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>Contact Email</label>
              <input 
                type="email" 
                name="contact_email" 
                value={settings.contact_email} 
                onChange={handleChange} 
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>Site Logo</label>
              {settings.logo_url && (
                <div style={{ marginBottom: '0.5rem' }}>
                  <img src={settings.logo_url} alt="Current logo" style={{ height: '50px', objectFit: 'contain' }} />
                </div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload} 
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%' }}
              />
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Leave blank to use the text-based site name and newspaper icon.</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>Favicon</label>
              {settings.favicon_url && (
                <div style={{ marginBottom: '0.5rem' }}>
                  <img src={settings.favicon_url} alt="Current favicon" style={{ height: '32px', width: '32px', objectFit: 'contain' }} />
                </div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                onChange={async (e) => {
                  if (e.target.files && e.target.files[0]) {
                    const file = e.target.files[0];
                    const formData = new FormData();
                    formData.append('image', file);
                    try {
                      const token = Cookies.get('admin_token');
                      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/upload`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}` },
                        body: formData
                      });
                      if (res.ok) {
                        const data = await res.json();
                        setSettings(prev => ({ ...prev, favicon_url: data.url }));
                      } else {
                        setMessage('Favicon upload failed');
                      }
                    } catch (error) {
                      setMessage('Favicon upload failed');
                    }
                  }
                }} 
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%' }}
              />
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Upload a small square image (e.g., 32x32) for the browser tab.</span>
            </div>
          </div>
        </div>

        <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: 'white' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1rem' }}>Search Engine Optimization (SEO)</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>SEO Title (Used in browser tabs and search results)</label>
              <input 
                type="text" 
                name="seo_title" 
                value={settings.seo_title} 
                onChange={handleChange} 
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>SEO Keywords (Comma separated)</label>
              <input 
                type="text" 
                name="seo_keywords" 
                value={settings.seo_keywords} 
                onChange={handleChange} 
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>SEO Description & Footer About Text</label>
              <textarea 
                name="seo_description" 
                value={settings.seo_description} 
                onChange={handleChange} 
                rows={4}
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%', resize: 'vertical' }}
              />
            </div>
          </div>
        </div>

        <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: 'white' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1rem' }}>Social Links</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>Facebook URL</label>
              <input 
                type="url" 
                name="social_facebook" 
                value={settings.social_facebook} 
                onChange={handleChange} 
                placeholder="https://facebook.com/..."
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>Twitter / X URL</label>
              <input 
                type="url" 
                name="social_twitter" 
                value={settings.social_twitter} 
                onChange={handleChange} 
                placeholder="https://twitter.com/..."
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontWeight: '500', fontSize: '0.9rem' }}>YouTube URL</label>
              <input 
                type="url" 
                name="social_youtube" 
                value={settings.social_youtube} 
                onChange={handleChange} 
                placeholder="https://youtube.com/..."
                style={{ padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', width: '100%' }}
              />
            </div>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Leave any URL blank to hide its icon from the footer.</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            type="submit" 
            disabled={saving}
            style={{ 
              padding: '0.75rem 2rem', 
              backgroundColor: saving ? '#94a3b8' : '#2563eb', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              fontWeight: '600',
              cursor: saving ? 'not-allowed' : 'pointer'
            }}
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
        
      </form>
    </div>
  );
}
