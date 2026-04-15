import { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Search, X, FileText, Edit2 } from 'lucide-react';

const NOTE_COLORS = [
  { value: '#1a1a2e', label: 'Dark' },
  { value: '#1a2440', label: 'Navy' },
  { value: '#1f2d1f', label: 'Forest' },
  { value: '#2a1a2e', label: 'Purple' },
  { value: '#2a2010', label: 'Amber' },
  { value: '#2a1010', label: 'Crimson' },
];

function NoteModal({ onClose, onSave, initial }) {
  const [form, setForm] = useState(initial || { title: '', content: '', tags: '', color: '#1a1a2e' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return toast.error('Title and content required');
    const payload = { ...form, tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [] };
    setLoading(true);
    try { await onSave(payload); onClose(); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-white">{initial ? 'Edit Note' : 'New Note'}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Title *</label>
            <input className="input" placeholder="Note title..." value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Content *</label>
            <textarea className="input resize-none h-32" placeholder="Write your note..." value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Tags (comma separated)</label>
            <input className="input" placeholder="ideas, marketing, strategy" value={typeof form.tags === 'string' ? form.tags : form.tags?.join(', ')} onChange={e => setForm({ ...form, tags: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2">Color</label>
            <div className="flex gap-2">
              {NOTE_COLORS.map(({ value, label }) => (
                <button key={value} type="button" title={label} onClick={() => setForm({ ...form, color: value })}
                  className={`w-7 h-7 rounded-lg border-2 transition-all ${form.color === value ? 'border-brand-400 scale-110' : 'border-transparent hover:border-white/20'}`}
                  style={{ background: value }} />
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Saving...' : initial ? 'Save' : 'Add Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchNotes = async () => {
    try {
      const params = search ? { search } : {};
      const { data } = await api.get('/notes', { params });
      setNotes(data);
    } catch { toast.error('Failed to load notes'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchNotes(); }, [search]);

  const handleSave = async (form) => {
    if (editNote) {
      await api.put(`/notes/${editNote._id}`, form);
      toast.success('Note updated');
    } else {
      await api.post('/notes', form);
      toast.success('Note saved');
    }
    setEditNote(null);
    fetchNotes();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this note?')) return;
    await api.delete(`/notes/${id}`);
    toast.success('Note deleted');
    fetchNotes();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Notes</h2>
          <p className="text-gray-500 text-sm mt-0.5">{notes.length} notes</p>
        </div>
        <button onClick={() => { setEditNote(null); setShowModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Note
        </button>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
        <input className="input pl-10" placeholder="Search notes..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : notes.length === 0 ? (
        <div className="card text-center py-16">
          <FileText size={40} className="mx-auto mb-3 text-gray-700" />
          <p className="text-gray-500">No notes yet</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4 inline-flex items-center gap-2">
            <Plus size={15} /> Write your first note
          </button>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {notes.map(note => (
            <div key={note._id} className="break-inside-avoid rounded-2xl p-5 border border-white/5 group relative animate-fade-in"
              style={{ background: note.color }}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-white text-sm leading-snug pr-2">{note.title}</h3>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button onClick={() => { setEditNote({ ...note, tags: note.tags?.join(', ') }); setShowModal(true); }}
                    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-gray-400 hover:text-white flex items-center justify-center">
                    <Edit2 size={12} />
                  </button>
                  <button onClick={() => handleDelete(note._id)}
                    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-red-500/30 text-gray-400 hover:text-red-300 flex items-center justify-center">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{note.content}</p>
              {note.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {note.tags.map(tag => (
                    <span key={tag} className="text-xs bg-white/10 text-gray-300 px-2 py-0.5 rounded-full">#{tag}</span>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-600 mt-3">{new Date(note.updatedAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <NoteModal
          initial={editNote}
          onClose={() => { setShowModal(false); setEditNote(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
