import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Plus, UserPlus, X, Loader2 } from 'lucide-react';

export default function Attendees() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'user' });

    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const isAdmin = userInfo.role === 'admin';

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/users');
            setUsers(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/users', formData);
            setFormData({ name: '', email: '', password: '', role: 'user' });
            setShowForm(false);
            fetchUsers();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to create user");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (row) => {
        if (!isAdmin) return;
        if (confirm(`Are you sure you want to delete user ${row.name}?`)) {
            try {
                await api.delete(`/users/${row._id}`);
                setUsers(users.filter(user => user._id !== row._id));
            } catch (error) {
                console.error(error);
                alert('Failed to delete user');
            }
        }
    };

    const columns = [
        { header: "Name", accessor: "name" },
        { header: "Email", accessor: "email" },
        {
            header: "Role",
            accessor: "role",
            cell: (row) => (
                <span className={`px-2 py-1 rounded-md text-[10px] font-bold border ${row.role === 'admin' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                    row.role === 'organizer' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-gray-500/10 text-gray-500 border-gray-500/20'
                    }`}>
                    {row.role.toUpperCase()}
                </span>
            )
        },
        {
            header: "Joined",
            accessor: "createdAt",
            cell: (row) => format(new Date(row.createdAt), 'PP')
        }
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">User Directory</h1>
                    <p className="text-muted-foreground mt-1">
                        {isAdmin ? 'Manage all system users and roles.' : 'View all community members and organizers.'}
                    </p>
                </div>
                {isAdmin && (
                    <Button
                        onClick={() => setShowForm(!showForm)}
                        className={showForm ? "bg-slate-700" : "bg-primary"}
                    >
                        {showForm ? <X className="w-4 h-4 mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
                        {showForm ? "Cancel" : "Add New User"}
                    </Button>
                )}
            </div>

            {isAdmin && showForm && (
                <Card className="glass-card border-white/10 bg-card/40 animate-in slide-in-from-top-4 duration-300">
                    <CardHeader>
                        <CardTitle className="text-lg">Create System User</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Input
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                            <Input
                                type="email"
                                placeholder="Email Address"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                            <Input
                                type="password"
                                placeholder="Password"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                            <div className="flex gap-2">
                                <select
                                    value={formData.role}
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                    className="flex h-10 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                >
                                    <option value="user">User</option>
                                    <option value="organizer">Organizer</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <Button type="submit" disabled={submitting} className="px-8">
                                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <DataTable
                columns={columns}
                data={users}
                isLoading={loading}
                onDelete={isAdmin ? handleDelete : null}
            />
        </div>
    );
}
