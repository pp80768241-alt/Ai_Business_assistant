import { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Search, X, Mail, Phone, Building2, Edit2, Users } from 'lucide-react';

function CustomerModal({ onClose, onSave, initial }) {
  const [form, setForm] = useState(initial || { name: '', email: '', phone: '', company: '', notes: '', status: 'active' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name required');
    setLoading(true);
    try { await onSave(form); onClose(); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-white">{initial ? 'Edit Customer' : 'Add Customer'}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Full Name *</label>
              <input className="input" placeholder="John Smith" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Email</label>
              <input type="email" className="input" placeholder="john@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Phone</label>
              <input className="input" placeholder="+1 234 567 8900" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Company</label>
              <input className="input" placeholder="Acme Inc." value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Status</label>
              <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="prospect">Prospect</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Notes</label>
              <textarea className="input resize-none h-16" placeholder="Customer notes..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Saving...' : initial ? 'Save' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const statusColor = (s) => s === 'active' ? 'bg-emerald-500/10 text-emerald-400' : s === 'prospect' ? 'bg-brand-500/10 text-brand-400' : 'bg-gray-500/10 text-gray-400';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      const { data } = await api.get('/customers', { params });
      setCustomers(data);
    } catch { toast.error('Failed to load customers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCustomers(); }, [search, statusFilter]);

  const handleSave = async (form) => {
    if (editCustomer) {
      await api.put(`/customers/${editCustomer._id}`, form);
      toast.success('Customer updated');
    } else {
      await api.post('/customers', form);
      toast.success('Customer added');
    }
    setEditCustomer(null);
    fetchCustomers();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return;
    await api.delete(`/customers/${id}`);
    toast.success('Customer deleted');
    fetchCustomers();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Customers</h2>
          <p className="text-gray-500 text-sm mt-0.5">{customers.length} contacts</p>
        </div>
        <button onClick={() => { setEditCustomer(null); setShowModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Customer
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input className="input pl-10" placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1.5 glass rounded-xl p-1">
          {['all', 'active', 'prospect', 'inactive'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${statusFilter === s ? 'bg-brand-500 text-white' : 'text-gray-400 hover:text-white'}`}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : customers.length === 0 ? (
        <div className="card text-center py-16">
          <Users size={40} className="mx-auto mb-3 text-gray-700" />
          <p className="text-gray-500">No customers yet</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4 inline-flex items-center gap-2">
            <Plus size={15} /> Add your first customer
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map(c => (
            <div key={c._id} className="card glass-hover group">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/20 flex items-center justify-center text-brand-400 font-bold">
                  {c.name[0].toUpperCase()}
                </div>
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditCustomer(c); setShowModal(true); }}
                    className="w-8 h-8 rounded-lg bg-surface-600/60 hover:bg-brand-500/20 text-gray-400 hover:text-brand-400 flex items-center justify-center transition-all">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(c._id)}
                    className="w-8 h-8 rounded-lg bg-surface-600/60 hover:bg-red-500/20 text-gray-400 hover:text-red-400 flex items-center justify-center transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-white mb-0.5">{c.name}</h3>
              {c.company && <p className="text-xs text-gray-500 mb-3 flex items-center gap-1"><Building2 size={11} />{c.company}</p>}
              <div className="space-y-1.5">
                {c.email && <p className="text-sm text-gray-400 flex items-center gap-2"><Mail size={13} className="text-gray-600" />{c.email}</p>}
                {c.phone && <p className="text-sm text-gray-400 flex items-center gap-2"><Phone size={13} className="text-gray-600" />{c.phone}</p>}
              </div>
              {c.notes && <p className="text-xs text-gray-600 mt-3 line-clamp-2">{c.notes}</p>}
              <div className="mt-3 pt-3 border-t border-white/5">
                <span className={`badge ${statusColor(c.status)}`}>{c.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <CustomerModal
          initial={editCustomer}
          onClose={() => { setShowModal(false); setEditCustomer(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
