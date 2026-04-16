import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import API from '../../utils/api';
import { formatZAR, formatDateTime, getImageUrl } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

/* ── AGENT OVERVIEW ──────────────────────────────────────── */
function AgentOverview() {
  const { user } = useAuth();
  const [commission, setCommission] = useState(null);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      API.get('/commissions/my').catch(() => ({ data: { total_amount: 0, status: 'pending' } })),
      API.get('/sales/my').catch(() => ({ data: [] })),
    ]).then(([c, s]) => {
      setCommission(c.data);
      setSales(s.data);
    }).finally(() => setLoading(false));
  }, []);

  const totalEarned = sales.reduce((a, s) => a + Number(s.commission_earned), 0);

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>;

  // Agent registered but no Reference ID yet — show waiting screen
  if (!user?.reference_id) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center', maxWidth: 480 }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'var(--gold-dim)', border: '2px solid var(--gold-dim2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px',
          }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>
            Awaiting Your Reference ID
          </h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>
            Your account has been created successfully. The Shop Owner is reviewing your registration and will assign your <strong style={{ color: 'var(--gold)' }}>Reference ID</strong> shortly.
          </p>
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '20px 24px', textAlign: 'left', marginBottom: 20,
          }}>
            <div style={{ fontSize: 12, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, fontWeight: 600 }}>
              What happens next
            </div>
            {[
              ['1', 'The Owner assigns your Reference ID in the Agents panel'],
              ['2', 'Your Reference ID is sent to your registered email address'],
              ['3', 'You log back in using your email, password, and Reference ID'],
            ].map(([num, text]) => (
              <div key={num} style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'flex-start' }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%', background: 'var(--gold-dim)',
                  color: 'var(--gold)', fontSize: 12, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {num}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text2)', paddingTop: 3 }}>{text}</div>
              </div>
            ))}
          </div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 16px' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>Registered email</div>
            <div style={{ fontSize: 14, color: 'var(--gold)', fontWeight: 600 }}>{user?.email}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card gold">
          <div className="stat-label">Pending Commission</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{formatZAR(commission?.total_amount || 0)}</div>
          <div className="stat-sub">
            <span className={`badge ${commission?.status === 'paid' ? 'badge-green' : 'badge-amber'}`} style={{ fontSize: 10 }}>
              {commission?.status || 'pending'}
            </span>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Total Sales</div>
          <div className="stat-value">{sales.length}</div>
          <div className="stat-sub">Recorded transactions</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Lifetime Earned</div>
          <div className="stat-value" style={{ fontSize: 20 }}>{formatZAR(totalEarned)}</div>
          <div className="stat-sub">Total commission earned</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="page-title" style={{ fontSize: 15 }}>Recent Sales</div>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/agent/record-sale')}>+ Record Sale</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Product</th><th>Customer</th><th>Amount</th><th>Commission</th></tr></thead>
              <tbody>
                {sales.slice(0, 8).map(s => (
                  <tr key={s.id}>
                    <td className="td-primary" style={{ fontSize: 13 }}>{s.product_name}</td>
                    <td style={{ fontSize: 13 }}>{s.customer_name}</td>
                    <td style={{ color: 'var(--green)', fontSize: 13 }}>{formatZAR(s.amount)}</td>
                    <td style={{ color: 'var(--gold)', fontSize: 13 }}>{formatZAR(s.commission_earned)}</td>
                  </tr>
                ))}
                {sales.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', padding: 20, color: 'var(--text3)', fontSize: 13 }}>No sales yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="page-title" style={{ fontSize: 15, marginBottom: 16 }}>My Details</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              ['Full Name', user?.full_name],
              ['Email', user?.email],
              ['Reference ID', user?.reference_id],
              ['Role', 'Sales Agent'],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text3)', fontSize: 13 }}>{label}</span>
                <span style={{ color: label === 'Reference ID' ? 'var(--gold)' : 'var(--text)', fontSize: 13, fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ── RECORD SALE ─────────────────────────────────────────── */
function RecordSale() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ amount: '', customer_name: '', customer_phone: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/products').then(r => setProducts(r.data));
  }, []);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.product_code.toLowerCase().includes(search.toLowerCase())
  );

  const selectProduct = (p) => {
    setSelected(p);
    setForm({ ...form, amount: p.price });
    setSearch('');
  };

  const commissionPreview = selected
    ? ((selected.commission_percentage / 100) * Number(form.amount || 0)).toFixed(2)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!selected) { setError('Please select a product.'); return; }
    if (!form.amount || Number(form.amount) <= 0) { setError('Amount must be greater than 0.'); return; }
    setLoading(true);
    try {
      const res = await API.post('/sales', {
        product_id: selected.id,
        amount: form.amount,
        customer_name: form.customer_name,
        customer_phone: form.customer_phone,
      });
      setSuccess(`Sale recorded! Commission earned: ${formatZAR(res.data.commission_earned)}`);
      setSelected(null);
      setForm({ amount: '', customer_name: '', customer_phone: '' });
      setSearch('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record sale.');
    } finally { setLoading(false); }
  };

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Record a Sale</div><div className="page-subtitle">Log a product sale and earn commission</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Search Product</label>
              <div style={{ position: 'relative' }}>
                <input
                  className="form-control"
                  placeholder="Type product name or code..."
                  value={selected ? `${selected.name} (${selected.product_code})` : search}
                  onChange={e => { setSearch(e.target.value); setSelected(null); }}
                  onFocus={() => setSelected(null)}
                />
                {search && !selected && filtered.length > 0 && (
                  <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', zIndex: 10, maxHeight: 240, overflowY: 'auto' }}>
                    {filtered.map(p => (
                      <div
                        key={p.id}
                        onClick={() => selectProduct(p)}
                        style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{p.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text3)' }}>{p.product_code}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 13, color: 'var(--green)' }}>{formatZAR(p.price)}</div>
                          <div style={{ fontSize: 11, color: 'var(--gold)' }}>{p.commission_percentage}% comm.</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {selected && (
              <div style={{ background: 'var(--gold-dim)', border: '1px solid var(--gold-dim2)', borderRadius: 'var(--radius)', padding: '12px 14px', marginBottom: 16 }}>
                <div style={{ fontWeight: 600, color: 'var(--gold)', marginBottom: 4 }}>{selected.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>Code: {selected.product_code} · Commission: {selected.commission_percentage}%</div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Sale Amount (ZAR)</label>
              <input className="form-control" type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
            </div>

            {selected && form.amount > 0 && (
              <div style={{ background: 'var(--green-dim)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: 'var(--radius)', padding: '10px 14px', marginBottom: 16, fontSize: 13 }}>
                Commission preview: <strong style={{ color: 'var(--green)' }}>{formatZAR(commissionPreview)}</strong>
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Customer Name (optional)</label>
                <input className="form-control" placeholder="Jane Doe" value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Customer Phone (optional)</label>
                <input className="form-control" placeholder="+27 ..." value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Recording...' : 'Record Sale'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="page-title" style={{ fontSize: 15, marginBottom: 16 }}>My Recent Sales</div>
          <SalesList />
        </div>
      </div>
    </>
  );
}

function SalesList() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/sales/my').then(r => setSales(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 24 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>;

  return (
    <div style={{ maxHeight: 400, overflowY: 'auto' }}>
      {sales.map(s => (
        <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{s.product_name}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>{s.customer_name} · {formatDateTime(s.created_at)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13, color: 'var(--green)' }}>{formatZAR(s.amount)}</div>
            <div style={{ fontSize: 11, color: 'var(--gold)' }}>+{formatZAR(s.commission_earned)}</div>
          </div>
        </div>
      ))}
      {sales.length === 0 && <div className="empty-state"><p>No sales recorded yet.</p></div>}
    </div>
  );
}

/* ── AGENT PRODUCTS ──────────────────────────────────────── */
function AgentProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.get('/products').then(r => setProducts(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.product_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Product Catalogue</div><div className="page-subtitle">Browse available products</div></div>
        <div className="search-bar">
          <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="form-control" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {filtered.map(p => (
            <div key={p.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ height: 140, background: 'var(--bg3)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {p.image
                  ? <img src={getImageUrl(p.image)} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="1.2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                }
              </div>
              <div style={{ padding: '14px 16px' }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', marginBottom: 4 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 10 }}>{p.product_code}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--green)' }}>{formatZAR(p.price)}</div>
                  <span className="badge badge-gold">{p.commission_percentage}% comm.</span>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1/-1' }}>
              <div className="empty-state"><p>No products found.</p></div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

/* ── AGENT COMMISSION PAGE ───────────────────────────────── */
function AgentCommission() {
  const [commission, setCommission] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get('/commissions/my'), API.get('/commissions/history')])
      .then(([c, h]) => { setCommission(c.data); setHistory(h.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>;

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">My Commission</div><div className="page-subtitle">Track your earnings</div></div>
      </div>

      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card gold">
          <div className="stat-label">Current Balance</div>
          <div className="stat-value" style={{ fontSize: 28 }}>{formatZAR(commission?.total_amount || 0)}</div>
          <div className="stat-sub" style={{ marginTop: 8 }}>
            <span className={`badge ${commission?.status === 'paid' ? 'badge-green' : 'badge-amber'}`}>
              {commission?.status || 'pending'}
            </span>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Total Payments Received</div>
          <div className="stat-value">{history.length}</div>
          <div className="stat-sub">Completed payouts</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">All-time Paid Out</div>
          <div className="stat-value" style={{ fontSize: 20 }}>{formatZAR(history.reduce((a, h) => a + Number(h.amount_paid), 0))}</div>
          <div className="stat-sub">Across all payouts</div>
        </div>
      </div>

      <div className="card">
        <div className="page-title" style={{ fontSize: 15, marginBottom: 16 }}>Payment History</div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Amount Paid (ZAR)</th><th>Date</th></tr></thead>
            <tbody>
              {history.map(h => (
                <tr key={h.id}>
                  <td style={{ color: 'var(--green)', fontWeight: 600 }}>{formatZAR(h.amount_paid)}</td>
                  <td>{formatDateTime(h.paid_at)}</td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr><td colSpan={2} style={{ textAlign: 'center', padding: 24, color: 'var(--text3)' }}>No payment history yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ── AGENT DASHBOARD SHELL ───────────────────────────────── */
export default function AgentDashboard() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar title="Agent Dashboard" />
        <div className="page-body">
          <Routes>
            <Route path="/" element={<AgentOverview />} />
            <Route path="/record-sale" element={<RecordSale />} />
            <Route path="/products" element={<AgentProducts />} />
            <Route path="/commission" element={<AgentCommission />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}