import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, XCircle, MessageSquare, AlertCircle, Send, Loader2 } from 'lucide-react';

const ActionModal = ({ isOpen, onClose, onSubmit, registration, title, type }) => {
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async () => {
        setLoading(true);
        await onSubmit(registration._id, notes);
        setLoading(false);
        setNotes('');
        onClose();
    };

    const colors = {
        accept: 'text-green-500 bg-green-500/10',
        reject: 'text-red-500 bg-red-500/10',
        request: 'text-blue-500 bg-blue-500/10'
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                <div className={`p-6 ${colors[type].split(' ')[1]}`}>
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${colors[type]}`}>
                            {type === 'accept' && <CheckCircle className="w-5 h-5" />}
                            {type === 'reject' && <XCircle className="w-5 h-5" />}
                            {type === 'request' && <MessageSquare className="w-5 h-5" />}
                        </div>
                        <h2 className="text-xl font-bold text-white">{title}</h2>
                    </div>
                </div>
                <div className="p-6 space-y-4">
                    <p className="text-slate-400 text-sm">
                        You are responding to <span className="text-white font-medium">{registration.attendeeDetails?.name || registration.user?.name}</span> for the event <span className="text-white font-medium">{registration.event?.title}</span>.
                    </p>
                    <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your Message / Admin Note</label>
                        <textarea
                            autoFocus
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder={type === 'request' ? "Ask for more details (e.g. proof of age, ID scan...)" : "Add a note for the user (optional)"}
                            className="w-full h-32 bg-slate-800 border border-white/5 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                        />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Button variant="ghost" className="flex-1 border border-white/5 hover:bg-white/5" onClick={onClose} disabled={loading}>
                            Cancel
                        </Button>
                        <Button
                            className={`flex-1 ${type === 'accept' ? 'bg-green-600 hover:bg-green-700' : type === 'reject' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                            Send Response
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function Registrations() {
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState({ isOpen: false, registration: null, title: '', type: '' });

    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const isAdmin = userInfo.role === 'admin';
    const isOrganizer = userInfo.role === 'organizer';

    useEffect(() => {
        fetchRegistrations();
    }, []);

    const fetchRegistrations = async () => {
        try {
            let endpoint = '/registrations/my';
            if (userInfo.role === 'admin') endpoint = '/registrations';
            else if (userInfo.role === 'organizer') endpoint = '/registrations/organizer';

            const { data } = await api.get(endpoint);
            setRegistrations(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, notes, endpoint) => {
        try {
            await api.put(`/registrations/${id}/${endpoint}`, { adminNotes: notes });
            fetchRegistrations();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Operation failed');
        }
    };

    const columns = [
        {
            header: "User",
            accessor: "user",
            cell: (row) => (
                <div className="flex flex-col">
                    <span className="font-medium">{row.attendeeDetails?.name || row.user?.name || 'Unknown'}</span>
                    <span className="text-xs text-muted-foreground">{row.attendeeDetails?.email || row.user?.email}</span>
                </div>
            )
        },
        {
            header: "Event",
            accessor: "event",
            cell: (row) => (
                <div className="flex flex-col">
                    <span className="font-semibold">{row.event?.title || 'Deleted Event'}</span>
                    {row.adminNotes && (
                        <div className="flex items-start gap-1.5 mt-1.5 p-2 rounded-lg bg-primary/5 border border-primary/10">
                            <MessageSquare className="w-3.5 h-3.5 text-primary mt-0.5" />
                            <span className="text-[11px] text-slate-300 leading-tight italic line-clamp-2">"{row.adminNotes}"</span>
                        </div>
                    )}
                </div>
            )
        },
        {
            header: "Status",
            accessor: "status",
            cell: (row) => {
                const statusConfig = {
                    accepted: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
                    pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
                    rejected: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
                    requested_info: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
                    cancelled: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
                };
                return (
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusConfig[row.status] || statusConfig.pending}`}>
                        {row.status.replace('_', ' ').toUpperCase()}
                    </span>
                );
            }
        },
        {
            header: "Payment",
            accessor: "paymentStatus",
            cell: (row) => (
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${row.paymentStatus === 'paid' ? 'text-green-500' :
                    row.paymentStatus === 'pending' ? 'text-yellow-500' : 'text-red-500'
                    }`}>
                    {row.paymentStatus.toUpperCase()}
                </span>
            )
        },
        {
            header: "Action",
            cell: (row) => {
                const canAction = (isAdmin || isOrganizer) && row.status !== 'cancelled';
                if (!canAction) return null;

                return (
                    <div className="flex gap-1">
                        {row.status !== 'accepted' && (
                            <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => setModal({ isOpen: true, registration: row, title: 'Accept Request', type: 'accept' })}
                                className="w-8 h-8 text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg"
                                title="Accept"
                            >
                                <CheckCircle className="w-4 h-4" />
                            </Button>
                        )}
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setModal({ isOpen: true, registration: row, title: 'Request Information', type: 'request' })}
                            className="w-8 h-8 text-blue-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg"
                            title="Request Info"
                        >
                            <MessageSquare className="w-4 h-4" />
                        </Button>
                        {row.status !== 'rejected' && (
                            <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => setModal({ isOpen: true, registration: row, title: 'Reject Request', type: 'reject' })}
                                className="w-8 h-8 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg"
                                title="Reject"
                            >
                                <XCircle className="w-4 h-4" />
                            </Button>
                        )}
                    </div>
                );
            }
        }
    ];

    const handleDelete = async (row) => {
        if (confirm(`Cancel registration for ${row.event?.title}?`)) {
            try {
                await api.delete(`/registrations/${row._id}`);
                fetchRegistrations();
            } catch (error) {
                console.error(error);
            }
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-r from-white to-white/40 bg-clip-text text-transparent">
                        Registrations
                    </h1>
                    <p className="text-slate-400 mt-2 font-medium">
                        {(isAdmin || isOrganizer) ? 'Evaluate and manage event participation requests.' : 'Track your event applications and status updates.'}
                    </p>
                </div>
                {(isAdmin || isOrganizer) && (
                    <div className="bg-blue-500/10 border border-blue-500/20 px-4 py-2 rounded-2xl flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-blue-500" />
                        <span className="text-xs font-bold text-blue-500 uppercase tracking-widest">
                            {registrations.filter(r => r.status === 'pending').length} Pending Requests
                        </span>
                    </div>
                )}
            </div>

            <DataTable
                columns={columns}
                data={registrations}
                isLoading={loading}
                onDelete={handleDelete}
            />

            <ActionModal
                isOpen={modal.isOpen}
                onClose={() => setModal({ ...modal, isOpen: false })}
                registration={modal.registration}
                title={modal.title}
                type={modal.type}
                onSubmit={(id, notes) => handleAction(id, notes, modal.type === 'request' ? 'request-info' : modal.type)}
            />
        </div>
    );
}

