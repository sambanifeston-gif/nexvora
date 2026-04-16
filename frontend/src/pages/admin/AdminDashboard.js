import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import API from '../../utils/api';
import { formatZAR, formatDateTime } from '../../utils/helpers';

function Overview() {
  const [users, setUsers] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get('/agents/users'), API.get('/sales/all')])
      .then(([u, s]) => { setUsers(u.data); setSales(s.data); })
      .finally(() => setLoading(false));
  }, []);

  const owners = users.filter(u => u.role === 'owner');
  const agents = users.filter(u => u.role === 'agent');
  const totalRevenue = sales.reduce((sum, s) => sum + Number(s.amount), 0);

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card gold">
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{users.length}</div>
          <div className="stat-sub">{owners.length} owners · {agents.length} agents</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Total Sales</div>
          <div className="stat-value">{sales.length}</div>
          <div className="stat-sub">All-time transactions</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value" style={{ fontSize: 20 }}>{formatZAR(totalRevenue)}</div>
          <div className="stat-sub">Across all agents</div>
        </div>
      </div>

      <div className="card">
        <div className="page-header" style={{ marginBottom: 16 }}>
          <div>
            <div className="page-title" style={{ fontSize: 16 }}>Recent Sales</div>
          </div>
        </div>
        {loading ? <div style={{ textAlign: 'center', padding: 32 }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr>
                <th>Agent</th><th>Product</th><th>Customer</th>
                <th>Amount</th><th>Commission</th><th>Date</th>
              </tr></thead>
              <tbody>
                {sales.slice(0, 20).map(s => (
                  <tr key={s.id}>
                    <td className="td-primary">{s.agent_name}</td>
                    <td>{s.product_name}</td>
                    <td>{s.customer_name}</td>
                    <td style={{ color: 'var(--green)' }}>{formatZAR(s.amount)}</td>
                    <td style={{ color: 'var(--gold)' }}>{formatZAR(s.commission_earned)}</td>
                    <td>{formatDateTime(s.created_at)}</td>
                  </tr>
                ))}
                {sales.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text3)' }}>No sales recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);

  const loadUsers = () => {
    setLoading(true);
    API.get('/agents/users').then(r => setUsers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { loadUsers(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    setDeleting(id);
    try { await API.delete(`/agents/users/${id}`); loadUsers(); }
    catch (e) { alert(e.response?.data?.message || 'Error'); }
    finally { setDeleting(null); }
  };

  const filtered = users.filter(u =>
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const roleBadge = (role) => {
    if (role === 'admin') return <span className="badge badge-gold">Admin</span>;
    if (role === 'owner') return <span className="badge badge-blue">Owner</span>;
    return <span className="badge badge-green">Agent</span>;
  };

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">User Management</div><div className="page-subtitle">All registered users</div></div>
        <div className="search-bar">
          <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="form-control" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
      </div>

      <div className="table-wrapper">
        {loading ? <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Reference ID</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td className="td-primary">{u.full_name}</td>
                  <td>{u.email}</td>
                  <td>{roleBadge(u.role)}</td>
                  <td>{u.reference_id || '—'}</td>
                  <td><span className={`badge ${u.is_approved ? 'badge-green' : 'badge-amber'}`}>{u.is_approved ? 'Active' : 'Pending'}</span></td>
                  <td>{formatDateTime(u.created_at)}</td>
                  <td>
                    {u.role !== 'admin' && (
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)} disabled={deleting === u.id}>
                        {deleting === u.id ? '...' : 'Delete'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text3)' }}>No users found.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function AllSalesPage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.get('/sales/all').then(r => setSales(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = sales.filter(s =>
    s.agent_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.product_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.customer_name?.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = filtered.reduce((s, r) => s + Number(r.amount), 0);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">All Sales</div>
          <div className="page-subtitle">System-wide transaction history · {formatZAR(totalRevenue)} total</div>
        </div>
        <div className="search-bar">
          <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="form-control" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
      </div>
      <div className="table-wrapper">
        {loading ? <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
          <table>
            <thead><tr><th>Agent</th><th>Product</th><th>Code</th><th>Customer</th><th>Amount (ZAR)</th><th>Commission</th><th>Date</th></tr></thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td className="td-primary">{s.agent_name}</td>
                  <td>{s.product_name}</td>
                  <td><code style={{ color: 'var(--text3)', fontSize: 12 }}>{s.product_code}</code></td>
                  <td>{s.customer_name}</td>
                  <td style={{ color: 'var(--green)' }}>{formatZAR(s.amount)}</td>
                  <td style={{ color: 'var(--gold)' }}>{formatZAR(s.commission_earned)}</td>
                  <td>{formatDateTime(s.created_at)}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text3)' }}>No sales found.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

export default function AdminDashboard() {
  const pages = { '/admin': 'Dashboard', '/admin/users': 'User Management', '/admin/sales': 'All Sales' };
  const [title, setTitle] = useState('Dashboard');

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar title={title} />
        <div className="page-body">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/sales" element={<AllSalesPage />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
