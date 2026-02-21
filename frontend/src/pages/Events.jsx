import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Ticket } from 'lucide-react';
import { format } from 'date-fns';

export default function Events() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const isOrganizerOrAdmin = ['admin', 'organizer'].includes(userInfo.role);

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const { data } = await api.get('/events');
            setEvents(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (row) => {
        if (confirm('Are you sure you want to delete this event?')) {
            try {
                await api.delete(`/events/${row._id}`);
                fetchEvents();
            } catch (e) {
                alert('Failed to delete event');
            }
        }
    };

    const handleRegister = async (row) => {
        if (confirm(`Register for ${row.title}?`)) {
            try {
                if (row.price > 0) {
                    // Navigate to payment WITHOUT creating registration first
                    navigate('/payment', { state: { event: row } });
                } else {
                    // Free event, just register
                    await api.post('/registrations', { eventId: row._id, seats: 1 });
                    alert('Successfully registered!');
                    fetchEvents();
                }
            } catch (e) {
                if (e.response?.status === 400 && e.response?.data?.message?.includes('already registered')) {
                    alert('You are already registered for this event');
                } else {
                    alert(e.response?.data?.message || 'Failed to register');
                }
            }
        }
    };

    const columns = [
        { header: "Title", accessor: "title" },
        {
            header: "Category",
            accessor: "category",
            cell: (row) => <span className="bg-primary/10 text-primary px-2 py-1 rounded-md text-xs font-medium">{row.category?.name || 'Uncategorized'}</span>
        },
        {
            header: "Date",
            accessor: "date",
            cell: (row) => format(new Date(row.date), 'PPP p')
        },
        { header: "Location", accessor: "location" },
        {
            header: "Price",
            accessor: "price",
            cell: (row) => row.price === 0 ? <span className="text-green-400 font-bold">Free</span> : `$${row.price}`
        },
        {
            header: "Capacity",
            accessor: "capacity",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                            className="h-full bg-violet-500"
                            style={{ width: `${Math.min(((row.registrationCount || 0) / row.capacity) * 100, 100)}%` }}
                        />
                    </div>
                    <span className="text-xs text-muted-foreground">{row.registrationCount || 0}/{row.capacity}</span>
                </div>
            )
        },
        {
            header: "Action",
            accessor: "_id",
            cell: (row) => (
                !isOrganizerOrAdmin ? (
                    <Button size="sm" onClick={() => handleRegister(row)} className="gap-2 bg-emerald-600 hover:bg-emerald-700">
                        <Ticket className="w-4 h-4" /> Register
                    </Button>
                ) : null
            )
        }
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Events Management</h1>
                    <p className="text-muted-foreground mt-1">
                        {isOrganizerOrAdmin ? 'Create and manage your upcoming events.' : 'Browse and register for upcoming events.'}
                    </p>
                </div>
                {isOrganizerOrAdmin && (
                    <Button onClick={() => navigate('/events/create')} className="bg-primary hover:bg-primary/90">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Event
                    </Button>
                )}
            </div>

            <DataTable
                columns={columns}
                data={events}
                isLoading={loading}
                onDelete={isOrganizerOrAdmin ? handleDelete : null}
                onEdit={isOrganizerOrAdmin ? (row) => navigate(`/events/edit/${row._id}`, { state: { event: row } }) : null}
            />
        </div>
    );
}
