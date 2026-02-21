import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Plus, Trash2, Edit2, LayoutGrid, Loader2 } from 'lucide-react';

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [editing, setEditing] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '' });

    let userInfo = {};
    try {
        userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    } catch (e) {
        userInfo = {};
    }
    const isAdmin = userInfo.role === 'admin';

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const { data } = await api.get('/categories');
            setCategories(data);
        } catch (error) {
            console.error("Failed to fetch categories", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editing) {
                await api.put(`/categories/${editing}`, formData);
            } else {
                await api.post('/categories', formData);
            }
            setFormData({ name: '', description: '' });
            setEditing(null);
            fetchCategories();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save category");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure? This might affect events using this category.")) return;
        try {
            await api.delete(`/categories/${id}`);
            fetchCategories();
        } catch (error) {
            alert("Failed to delete category");
        }
    };

    const columns = [
        {
            header: "Name",
            accessor: "name",
            cell: (row) => <span className="font-bold text-white">{row.name}</span>
        },
        {
            header: "Description",
            accessor: "description",
            cell: (row) => <span className="text-slate-400 text-sm italic">{row.description || 'No description'}</span>
        },
        {
            header: "Actions",
            cell: (row) => (
                <div className="flex gap-2">
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                            setEditing(row._id);
                            setFormData({ name: row.name, description: row.description || '' });
                        }}
                        className="w-8 h-8 text-primary hover:bg-primary/10"
                    >
                        <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(row._id)}
                        className="w-8 h-8 text-rose-500 hover:bg-rose-500/10"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        }
    ];

    if (!isAdmin) return <div className="p-8 text-center text-rose-500 font-bold">Access Denied: Admins Only</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div>
                <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                    Category Management
                </h1>
                <p className="text-slate-400 mt-2 font-medium">Organize your events into searchable classifications.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form Card */}
                <Card className="glass-card lg:col-span-1 shadow-2xl border-white/5 bg-card/40 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="text-xl font-bold">
                            {editing ? 'Edit Category' : 'Create Category'}
                        </CardTitle>
                        <CardDescription>
                            {editing ? 'Update existing classification details.' : 'Add a new classification for events.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Category Name</label>
                                <Input
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Ex: Technology, Music, Sports"
                                    required
                                    className="bg-white/5 border-white/10"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Brief summary of events in this category..."
                                    className="w-full h-24 bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none text-white"
                                />
                            </div>
                            <div className="flex gap-2 pt-2">
                                {editing && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="flex-1"
                                        onClick={() => {
                                            setEditing(null);
                                            setFormData({ name: '', description: '' });
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                )}
                                <Button
                                    type="submit"
                                    disabled={submitting}
                                    className={`flex-1 font-bold ${editing ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-primary hover:bg-primary/90'}`}
                                >
                                    {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : (editing ? <Edit2 className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />)}
                                    {editing ? 'Update' : 'Create'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* List Card */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-slate-900/50 rounded-3xl border border-white/10 overflow-hidden shadow-2xl backdrop-blur-md">
                        <div className="p-6 border-b border-white/5 bg-white/5 flex items-center gap-3">
                            <LayoutGrid className="w-5 h-5 text-primary" />
                            <h3 className="font-bold text-lg">Existing Categories</h3>
                            <span className="ml-auto bg-primary/20 text-primary text-[10px] font-black px-2 py-1 rounded-full">{categories.length} TOTAL</span>
                        </div>
                        <DataTable
                            columns={columns}
                            data={categories}
                            isLoading={loading}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
