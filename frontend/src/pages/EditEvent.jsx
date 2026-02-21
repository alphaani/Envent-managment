import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';

export default function EditEvent() {
    const navigate = useNavigate();
    const location = useLocation(); // Get passed state if available
    const { id } = useParams();

    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        date: '',
        time: '',
        location: '',
        capacity: '',
        price: '',
        category: ''
    });

    useEffect(() => {
        // 1. Fetch Categories
        const fetchCategories = async () => {
            try {
                const { data } = await api.get('/categories');
                setCategories(data);
            } catch (e) {
                console.error("Failed to fetch categories", e);
            }
        };
        fetchCategories();

        // 2. Initialize Form Data
        if (location.state?.event) {
            const e = location.state.event;
            // Format date/time for inputs
            const d = new Date(e.date);
            setFormData({
                title: e.title,
                description: e.description,
                date: format(d, 'yyyy-MM-dd'),
                time: e.time, // Assuming saved as HH:mm string or similar
                location: e.location,
                capacity: e.capacity,
                price: e.price,
                category: e.category?._id || e.category
            });
        } else {
            // Fetch if direct link
            const fetchEvent = async () => {
                try {
                    const { data } = await api.get(`/events/${id}`);
                    const d = new Date(data.date);
                    setFormData({
                        title: data.title,
                        description: data.description,
                        date: format(d, 'yyyy-MM-dd'),
                        time: data.time,
                        location: data.location,
                        capacity: data.capacity,
                        price: data.price,
                        category: data.category?._id || data.category
                    });
                } catch (e) {
                    console.error("Failed to fetch event", e);
                    alert('Event not found');
                    navigate('/events');
                }
            };
            fetchEvent();
        }
    }, [id, location.state, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await api.put(`/events/${id}`, {
                ...formData,
                capacity: Number(formData.capacity),
                price: Number(formData.price)
            });
            alert('Event updated successfully');
            navigate('/events');
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Failed to update event');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <Button variant="ghost" onClick={() => navigate('/events')} className="gap-2">
                <ArrowLeft className="w-4 h-4" /> Back to Events
            </Button>

            <Card className="glass-card">
                <CardHeader>
                    <CardTitle>Edit Event</CardTitle>
                    <CardDescription>Update event details.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Event Title</label>
                            <Input
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Date</label>
                                <Input
                                    type="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Time</label>
                                <Input
                                    type="time"
                                    name="time"
                                    value={formData.time}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Location</label>
                            <Input
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Capacity</label>
                                <Input
                                    type="number"
                                    name="capacity"
                                    value={formData.capacity}
                                    onChange={handleChange}
                                    required
                                    min="1"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Price ($)</label>
                                <Input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    required
                                    min="0"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="" disabled>Select a category</option>
                                {categories.map(cat => (
                                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="pt-4">
                            <Button
                                type="submit"
                                className="w-full bg-primary hover:bg-primary/90"
                                disabled={loading}
                            >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                Update Event
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
