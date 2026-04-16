import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import API from '../../utils/api';
import { formatZAR, formatDateTime, getImageUrl } from '../../utils/helpers';

/* ── OVERVIEW ────────────────────────────────────────────── */
function Overview() {
  const [summary, setSummary] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/sales/summary'),
      API.get('/commissions/all'),
      API.get('/products'),
    ]).then(([s, c, p]) => { setSummary(s.data); setCommissions(c.data); setProducts(p.data); })
      .finally(() => setLoading(false));
  }, []);

  const totalRev = summary.reduce((a, s) => a + Number(s.total_revenue || 0), 0);
  const totalComm = commissions.reduce((a, c) => a + Number(c.total_amount || 0), 0);

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card gold">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{formatZAR(totalRev)}</div>
          <div className="stat-sub">All agents combined</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Active Agents</div>
          <div className="stat-value">{summary.length}</div>
          <div className="stat-sub">Registered agents</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Products</div>
          <div className="stat-value">{products.length}</div>
          <div className="stat-sub">In catalogue</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Pending Commission</div>
          <div className="stat-value" style={{ fontSize: 20 }}>{formatZAR(totalComm)}</div>
          <div className="stat-sub">Awaiting payment</div>
        </div>
      </div>

      <div className="card">
        <div className="page-title" style={{ fontSize: 16, marginBottom: 16 }}>Agent Performance</div>
        {loading ? <div style={{ textAlign: 'center', padding: 32 }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Agent</th><th>Ref ID</th><th>Sales</th><th>Customers</th><th>Revenue</th><th>Commission</th><th>Status</th></tr></thead>
              <tbody>
                {summary.map(a => (
                  <tr key={a.id}>
                    <td className="td-primary">{a.full_name}</td>
                    <td><code style={{ fontSize: 12, color: 'var(--gold)' }}>{a.reference_id || '—'}</code></td>
                    <td>{a.total_sales}</td>
                    <td>{a.total_customers}</td>
                    <td style={{ color: 'var(--green)' }}>{formatZAR(a.total_revenue)}</td>
                    <td style={{ color: 'var(--gold)' }}>{formatZAR(a.commission_total)}</td>
                    <td><span className={`badge ${a.commission_status === 'paid' ? 'badge-green' : 'badge-amber'}`}>{a.commission_status || 'pending'}</span></td>
                  </tr>
                ))}
                {summary.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text3)' }}>No agents yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

/* ── PRODUCTS ────────────────────────────────────────────── */
function ProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    product_code: product?.product_code || '',
    price: product?.price || '',
    commission_percentage: product?.commission_percentage || '',
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(product?.image ? getImageUrl(product.image) : null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.product_code || !form.price || !form.commission_percentage) {
      setError('All fields are required.'); return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (image) fd.append('image', image);

      if (product) await API.put(`/products/${product.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      else await API.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving product.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{product ? 'Edit Product' : 'New Product'}</div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 20, cursor: 'pointer' }}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}

            <div
              className="upload-preview"
              onClick={() => fileRef.current.click()}
              style={{ marginBottom: 18 }}
            >
              {preview
                ? <img src={preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div className="upload-preview-text">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 6 }}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    <div>Click to upload product image</div>
                    <div style={{ fontSize: 11, marginTop: 4 }}>PNG, JPG up to 5MB</div>
                  </div>
              }
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
            </div>

            <div className="form-group">
              <label className="form-label">Product Name</label>
              <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. LED Floodlight 50W" />
            </div>
            <div className="form-group">
              <label className="form-label">Product Code</label>
              <input className="form-control" value={form.product_code} onChange={e => setForm({ ...form, product_code: e.target.value })} placeholder="e.g. ELEC-001" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Price (ZAR)</label>
                <input className="form-control" type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
              </div>
              <div className="form-group">
                <label className="form-label">Commission %</label>
                <input className="form-control" type="number" min="0" max="100" step="0.01" value={form.commission_percentage} onChange={e => setForm({ ...form, commission_percentage: e.target.value })} placeholder="0.00" />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'new' | product obj

  const loadProducts = () => {
    setLoading(true);
    API.get('/products').then(r => setProducts(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { loadProducts(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await API.delete(`/products/${id}`); loadProducts(); }
    catch (e) { alert(e.response?.data?.message || 'Error'); }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.product_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Products</div><div className="page-subtitle">Manage your product catalogue</div></div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div className="search-bar">
            <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input className="form-control" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
          </div>
          <button className="btn btn-primary" onClick={() => setModal('new')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Product
          </button>
        </div>
      </div>

      <div className="table-wrapper">
        {loading ? <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
          <table>
            <thead><tr><th>Image</th><th>Name</th><th>Code</th><th>Price (ZAR)</th><th>Commission</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>
                    {p.image
                      ? <img src={getImageUrl(p.image)} alt={p.name} className="product-thumb" />
                      : <div className="product-thumb-placeholder">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                        </div>
                    }
                  </td>
                  <td className="td-primary">{p.name}</td>
                  <td><code style={{ color: 'var(--gold)', fontSize: 12 }}>{p.product_code}</code></td>
                  <td style={{ color: 'var(--green)' }}>{formatZAR(p.price)}</td>
                  <td><span className="badge badge-blue">{p.commission_percentage}%</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => setModal(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6}>
                  <div className="empty-state">
                    <div className="empty-state-icon">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                    </div>
                    <p>No products yet. Click "Add Product" to get started.</p>
                  </div>
                </td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <ProductModal
          product={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); loadProducts(); }}
        />
      )}
    </>
  );
}

/* ── AGENTS PAGE ─────────────────────────────────────────── */
function AgentsPage() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [assignModal, setAssignModal] = useState(null);
  const [refInput, setRefInput] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState('');
  const [assignSuccess, setAssignSuccess] = useState('');

  const loadData = () => {
    setLoading(true);
    API.get('/agents/all').then(r => setAgents(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleAssign = async () => {
    if (!refInput.trim()) { setAssignError('Reference ID is required.'); return; }
    setAssigning(true); setAssignError(''); setAssignSuccess('');
    try {
      const res = await API.post('/agents/assign-ref', { agent_id: assignModal.id, reference_id: refInput.trim() });
      setAssignSuccess(res.data.message);
      setTimeout(() => { setAssignModal(null); setRefInput(''); setAssignSuccess(''); loadData(); }, 2000);
    } catch (e) {
      setAssignError(e.response?.data?.message || 'Error assigning ID.');
    } finally { setAssigning(false); }
  };

  const filtered = agents.filter(a =>
    a.full_name.toLowerCase().includes(search.toLowerCase()) ||
    a.email.toLowerCase().includes(search.toLowerCase()) ||
    (a.reference_id || '').toLowerCase().includes(search.toLowerCase())
  );

  const pendingCount = agents.filter(a => !a.reference_id).length;

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Agents</div>
          <div className="page-subtitle">
            {pendingCount > 0
              ? <span style={{ color: 'var(--amber)' }}>{pendingCount} agent{pendingCount > 1 ? 's' : ''} awaiting Reference ID assignment</span>
              : 'All agents are approved'}
          </div>
        </div>
        <div className="search-bar">
          <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="form-control" placeholder="Search agents..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
      </div>

      <div className="table-wrapper">
        {loading ? <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Ref ID</th>
                <th>Sales</th><th>Customers</th><th>Commission</th>
                <th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id}>
                  <td className="td-primary">{a.full_name}</td>
                  <td>{a.email}</td>
                  <td>
                    {a.reference_id
                      ? <code style={{ color: 'var(--gold)', fontSize: 12 }}>{a.reference_id}</code>
                      : <span style={{ color: 'var(--text3)', fontSize: 12 }}>Not assigned</span>}
                  </td>
                  <td>{a.total_sales}</td>
                  <td>{a.total_customers}</td>
                  <td style={{ color: 'var(--gold)' }}>{formatZAR(a.commission_total)}</td>
                  <td>
                    <span className={`badge ${a.is_approved ? 'badge-green' : 'badge-amber'}`}>
                      {a.is_approved ? 'Active' : 'Pending'}
                    </span>
                  </td>
                  <td>
                    {!a.reference_id && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => { setAssignModal(a); setRefInput(''); setAssignError(''); setAssignSuccess(''); }}
                      >
                        Assign Ref ID
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 24, color: 'var(--text3)' }}>No agents found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {assignModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <div className="modal-title">Assign Reference ID</div>
              <button onClick={() => setAssignModal(null)} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 20, cursor: 'pointer' }}>×</button>
            </div>
            <div className="modal-body">
              {assignError && <div className="alert alert-error">{assignError}</div>}
              {assignSuccess && <div className="alert alert-success">{assignSuccess}</div>}

              <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '14px 16px', marginBottom: 18 }}>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>Assigning to</div>
                <div style={{ fontWeight: 600, color: 'var(--text)' }}>{assignModal.full_name}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)' }}>{assignModal.email}</div>
              </div>

              <div className="form-group">
                <label className="form-label">Reference ID</label>
                <input
                  className="form-control"
                  placeholder="e.g. AGT-0002"
                  value={refInput}
                  onChange={e => setRefInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAssign()}
                  autoFocus
                />
              </div>

              <div style={{ background: 'var(--blue-dim)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 13, color: 'var(--blue)' }}>
                The Reference ID will be emailed to <strong>{assignModal.email}</strong> automatically.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setAssignModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAssign} disabled={assigning || !!assignSuccess}>
                {assigning ? 'Sending...' : 'Assign & Email Agent'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ── COMMISSIONS PAGE ────────────────────────────────────── */
function CommissionsPage() {
  const [commissions, setCommissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);

  const loadData = () => {
    setLoading(true);
    API.get('/commissions/all').then(r => setCommissions(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handlePay = async (agentId) => {
    if (!window.confirm('Mark commission as PAID and reset balance?')) return;
    setPaying(agentId);
    try { await API.put(`/commissions/pay/${agentId}`); loadData(); }
    catch (e) { alert(e.response?.data?.message || 'Error'); }
    finally { setPaying(null); }
  };

  const totalPending = commissions.filter(c => c.status === 'pending').reduce((s, c) => s + Number(c.total_amount), 0);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Commission Management</div>
          <div className="page-subtitle">Total pending: {formatZAR(totalPending)}</div>
        </div>
      </div>

      <div className="table-wrapper">
        {loading ? <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
          <table>
            <thead><tr><th>Agent</th><th>Email</th><th>Ref ID</th><th>Commission (ZAR)</th><th>Status</th><th>Last Updated</th><th>Actions</th></tr></thead>
            <tbody>
              {commissions.map(c => (
                <tr key={c.id}>
                  <td className="td-primary">{c.full_name}</td>
                  <td>{c.email}</td>
                  <td><code style={{ color: 'var(--gold)', fontSize: 12 }}>{c.reference_id || '—'}</code></td>
                  <td style={{ color: Number(c.total_amount) > 0 ? 'var(--gold)' : 'var(--text3)' }}>{formatZAR(c.total_amount)}</td>
                  <td><span className={`badge ${c.status === 'paid' ? 'badge-green' : 'badge-amber'}`}>{c.status}</span></td>
                  <td>{formatDateTime(c.updated_at)}</td>
                  <td>
                    {Number(c.total_amount) > 0 && (
                      <button className="btn btn-success btn-sm" onClick={() => handlePay(c.agent_id)} disabled={paying === c.agent_id}>
                        {paying === c.agent_id ? '...' : 'Mark Paid'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {commissions.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text3)' }}>No commission records.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

/* ── REPORTS PAGE ────────────────────────────────────────── */
function ReportsPage() {
  const [summary, setSummary] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get('/sales/summary'), API.get('/sales/all')])
      .then(([s, a]) => { setSummary(s.data); setSales(a.data); })
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = sales.reduce((a, s) => a + Number(s.amount), 0);
  const totalCommission = sales.reduce((a, s) => a + Number(s.commission_earned), 0);

  // Product performance
  const productMap = {};
  sales.forEach(s => {
    if (!productMap[s.product_name]) productMap[s.product_name] = { name: s.product_name, code: s.product_code, count: 0, revenue: 0 };
    productMap[s.product_name].count++;
    productMap[s.product_name].revenue += Number(s.amount);
  });
  const productStats = Object.values(productMap).sort((a, b) => b.revenue - a.revenue);

  return (
    <>
      <div className="page-title" style={{ marginBottom: 20 }}>Sales Reports</div>

      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card gold">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{formatZAR(totalRevenue)}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Total Transactions</div>
          <div className="stat-value">{sales.length}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Total Commission</div>
          <div className="stat-value" style={{ fontSize: 20 }}>{formatZAR(totalCommission)}</div>
        </div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="page-title" style={{ fontSize: 15, marginBottom: 16 }}>Sales by Agent</div>
            <table style={{ width: '100%' }}>
              <thead><tr><th>Agent</th><th>Sales</th><th>Revenue</th></tr></thead>
              <tbody>
                {summary.sort((a, b) => b.total_revenue - a.total_revenue).map(a => (
                  <tr key={a.id}>
                    <td className="td-primary">{a.full_name}</td>
                    <td>{a.total_sales}</td>
                    <td style={{ color: 'var(--green)' }}>{formatZAR(a.total_revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <div className="page-title" style={{ fontSize: 15, marginBottom: 16 }}>Product Performance</div>
            <table style={{ width: '100%' }}>
              <thead><tr><th>Product</th><th>Units</th><th>Revenue</th></tr></thead>
              <tbody>
                {productStats.map((p, i) => (
                  <tr key={i}>
                    <td>
                      <div className="td-primary" style={{ fontSize: 13 }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{p.code}</div>
                    </td>
                    <td>{p.count}</td>
                    <td style={{ color: 'var(--green)' }}>{formatZAR(p.revenue)}</td>
                  </tr>
                ))}
                {productStats.length === 0 && <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--text3)', padding: 20 }}>No data</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

/* ── OWNER DASHBOARD SHELL ───────────────────────────────── */
export default function OwnerDashboard() {
  const titles = {
    '/owner': 'Overview',
    '/owner/products': 'Products',
    '/owner/agents': 'Agents',
    '/owner/commissions': 'Commissions',
    '/owner/reports': 'Reports',
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar title="Owner Dashboard" />
        <div className="page-body">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/agents" element={<AgentsPage />} />
            <Route path="/commissions" element={<CommissionsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}