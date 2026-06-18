"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, FileText, Settings, LogOut, Menu, X, Tags, MessageSquare, BookOpen } from 'lucide-react';
import Cookies from 'js-cookie';
import './admin.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAuth, setIsAuth] = useState<boolean | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (pathname === '/admin/login') {
      setIsAuth(true); // Don't check auth on login page
      return;
    }
    
    const token = Cookies.get('admin_token');
    if (!token) {
      router.push('/admin/login');
    } else {
      setIsAuth(true);
    }
  }, [pathname, router]);

  const handleLogout = () => {
    Cookies.remove('admin_token');
    router.push('/admin/login');
  };

  const navItems = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Articles', href: '/admin/articles', icon: FileText },
    { label: 'Categories', href: '/admin/categories', icon: Tags },
    { label: 'Pages', href: '/admin/pages', icon: BookOpen },
    { label: 'Inbox', href: '/admin/inbox', icon: MessageSquare },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (!isAuth) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <div className="admin-layout">
      {/* Mobile Header */}
      <div className="admin-mobile-header">
        <button onClick={() => setSidebarOpen(true)} className="admin-menu-btn">
          <Menu size={24} />
        </button>
        <span className="admin-mobile-title">News Portal Admin</span>
      </div>

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <h2>Admin Panel</h2>
          <button onClick={() => setSidebarOpen(false)} className="admin-close-btn">
            <X size={24} />
          </button>
        </div>
        
        <nav className="admin-nav">
          <ul>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/admin');
              return (
                <li key={item.href}>
                  <Link 
                    href={item.href} 
                    className={`admin-nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={handleLogout} className="admin-nav-item" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: 'inherit' }}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
          <Link href="/" className="admin-nav-item" style={{ marginTop: '0.5rem' }}>
            <FileText size={20} />
            <span>Exit to Site</span>
          </Link>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="admin-overlay" onClick={() => setSidebarOpen(false)}></div>
      )}

      {/* Main Content */}
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}
