"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Cookies from 'js-cookie';

export default function EditArticle() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: '',
    image: '',
    isTrending: false,
    isBreaking: false
  });
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // Fetch categories
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
      .then(res => res.json())
      .then(data => {
        setCategories(data);
      })
      .catch(err => console.error('Failed to fetch categories:', err));

    // Fetch existing article
    if (id) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${id}`)
        .then(res => res.json())
        .then(data => {
          setFormData({
            title: data.title_en || '',
            excerpt: data.excerpt_en || '',
            content: data.content_en || '',
            category: data.category || '',
            image: data.image || '',
            isTrending: data.isTrending || false,
            isBreaking: data.isBreaking || false
          });
          setLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch article:', err);
          alert('Failed to load article');
          router.push('/admin/articles');
        });
    }
  }, [id, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    
    let finalImageUrl = formData.image;
    const token = Cookies.get('admin_token');

    // 1. Upload image if selected
    if (imageFile) {
      const uploadData = new FormData();
      uploadData.append('image', imageFile);
      
      try {
        const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/upload`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: uploadData
        });
        
        if (uploadRes.ok) {
          const result = await uploadRes.json();
          finalImageUrl = result.url;
        } else {
          alert('Failed to upload image');
          setUploading(false);
          return;
        }
      } catch (err) {
        console.error('Image upload error:', err);
        alert('Error uploading image');
        setUploading(false);
        return;
      }
    }
    
    // 2. Map inputs for backend
    const payload = {
      title_en: formData.title,
      title_hi: formData.title,
      excerpt_en: formData.excerpt,
      excerpt_hi: formData.excerpt,
      content_en: formData.content,
      content_hi: formData.content,
      category: formData.category,
      image: finalImageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?q=80&w=800&auto=format&fit=crop',
      isTrending: formData.isTrending,
      isBreaking: formData.isBreaking
    };

    // 3. Update Article
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        router.push('/admin/articles');
      } else {
        alert('Failed to update article');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating article');
    } finally {
      setUploading(false);
    }
  };

  const formGroupStyle = { marginBottom: '1.5rem' };
  const labelStyle = { display: 'block', marginBottom: '0.5rem', fontWeight: 500 };
  const inputStyle = { width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #cbd5e1' };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading article...</div>;
  }

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title">Edit Article</h1>
      </div>

      <div className="admin-card">
        <form onSubmit={handleSubmit}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Title</label>
            <input name="title" value={formData.title} onChange={handleChange} style={inputStyle} required />
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Excerpt</label>
            <textarea name="excerpt" value={formData.excerpt} onChange={handleChange} style={{...inputStyle, minHeight: '80px'}} />
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Content</label>
            <textarea name="content" value={formData.content} onChange={handleChange} style={{...inputStyle, minHeight: '300px'}} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Category</label>
              <select name="category" value={formData.category} onChange={handleChange} style={inputStyle} required>
                {categories.length === 0 && <option value="">No categories available</option>}
                {categories.map((cat: any) => (
                  <option key={cat.id} value={cat.slug}>{cat.name_en}</option>
                ))}
              </select>
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Upload Image</label>
              <input type="file" accept="image/*" onChange={handleFileChange} style={inputStyle} />
              <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#64748b' }}>
                Or paste an image URL below:
              </div>
              <input name="image" value={formData.image} onChange={handleChange} style={{...inputStyle, marginTop: '0.5rem'}} placeholder="https://..." />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" name="isTrending" checked={formData.isTrending} onChange={handleChange} />
              Trending Article
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" name="isBreaking" checked={formData.isBreaking} onChange={handleChange} />
              Breaking News
            </label>
          </div>

          <button type="submit" className="admin-btn admin-btn-primary" disabled={uploading}>
            {uploading ? 'Updating...' : 'Update Article'}
          </button>
        </form>
      </div>
    </div>
  );
}
