"use client";

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Cookies from 'js-cookie';

interface Article {
  id: number;
  title_en: string;
  category: string;
  publishedAt: string;
}

type SortOption = 'newest' | 'oldest' | 'title_asc' | 'title_desc' | 'id_desc' | 'id_asc';

export default function AdminArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  // Advanced Controls State
  const [searchQuery, setSearchQuery] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOption, setSortOption] = useState<SortOption>('id_desc');

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles`)
      .then(res => res.json())
      .then(data => {
        setArticles(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch articles", err);
        setLoading(false);
      });
  }, []);

  const deleteArticle = async (id: number) => {
    if (!confirm('Are you sure you want to delete this article?')) return;
    
    try {
      const token = Cookies.get('admin_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/articles/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (res.ok) {
        setArticles(articles.filter(a => a.id !== id));
      } else {
        alert('Failed to delete article');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete article');
    }
  };

  // 1. Filter by search
  const filteredArticles = useMemo(() => {
    if (!searchQuery) return articles;
    const lowerQuery = searchQuery.toLowerCase();
    return articles.filter(a => 
      a.title_en.toLowerCase().includes(lowerQuery) || 
      a.category.toLowerCase().includes(lowerQuery) ||
      a.id.toString().includes(lowerQuery)
    );
  }, [articles, searchQuery]);

  // 2. Sort
  const sortedArticles = useMemo(() => {
    return [...filteredArticles].sort((a, b) => {
      switch (sortOption) {
        case 'newest':
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        case 'oldest':
          return new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
        case 'title_asc':
          return a.title_en.localeCompare(b.title_en);
        case 'title_desc':
          return b.title_en.localeCompare(a.title_en);
        case 'id_asc':
          return a.id - b.id;
        case 'id_desc':
        default:
          return b.id - a.id;
      }
    });
  }, [filteredArticles, sortOption]);

  // 3. Paginate
  const totalPages = Math.ceil(sortedArticles.length / itemsPerPage);
  
  // Reset to page 1 if search or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortOption, itemsPerPage]);

  const paginatedArticles = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedArticles.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedArticles, currentPage, itemsPerPage]);

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title">Articles</h1>
        <Link href="/admin/articles/create" className="admin-btn admin-btn-primary">
          Create New Article
        </Link>
      </div>

      <div className="admin-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 300px' }}>
          <input 
            type="text" 
            placeholder="Search by title, ID, or category..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '0.375rem', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Sort Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', color: '#475569', fontWeight: 500 }}>Sort By:</label>
            <select 
              value={sortOption} 
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              style={{ padding: '0.6rem', borderRadius: '0.375rem', border: '1px solid #cbd5e1', backgroundColor: '#fff' }}
            >
              <option value="id_desc">Newest Added (ID Desc)</option>
              <option value="id_asc">Oldest Added (ID Asc)</option>
              <option value="newest">Publish Date (Newest)</option>
              <option value="oldest">Publish Date (Oldest)</option>
              <option value="title_asc">Title (A-Z)</option>
              <option value="title_desc">Title (Z-A)</option>
            </select>
          </div>

          {/* Entries Per Page Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', color: '#475569', fontWeight: 500 }}>Show:</label>
            <select 
              value={itemsPerPage} 
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              style={{ padding: '0.6rem', borderRadius: '0.375rem', border: '1px solid #cbd5e1', backgroundColor: '#fff' }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

      </div>

      <div className="admin-card" style={{ padding: 0, overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>
        ) : (
          <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title (EN)</th>
                  <th>Category</th>
                  <th>Published At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedArticles.map(article => (
                  <tr key={article.id}>
                    <td>{article.id}</td>
                    <td>{article.title_en}</td>
                    <td style={{ textTransform: 'capitalize' }}>{article.category}</td>
                    <td>{new Date(article.publishedAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <Link 
                          href={`/admin/articles/edit/${article.id}`}
                          style={{ color: '#0284c7', textDecoration: 'none' }}
                        >
                          Edit
                        </Link>
                        <button 
                          onClick={() => deleteArticle(article.id)}
                          style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedArticles.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>No articles found matching your criteria.</td>
                  </tr>
                )}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {totalPages > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.875rem' }}>
                  Showing {sortedArticles.length === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedArticles.length)} of {sortedArticles.length} entries
                </div>
                {totalPages > 1 && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(p => p - 1)}
                      style={{ padding: '0.5rem 0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.375rem', background: currentPage === 1 ? '#f8fafc' : '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', color: currentPage === 1 ? '#94a3b8' : '#0f172a' }}
                    >
                      Previous
                    </button>
                    <button 
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(p => p + 1)}
                      style={{ padding: '0.5rem 0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.375rem', background: currentPage === totalPages ? '#f8fafc' : '#fff', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', color: currentPage === totalPages ? '#94a3b8' : '#0f172a' }}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

