import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, CreditCard, Lock } from 'lucide-react';

export default function Payment() {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [eventData, setEventData] = useState(null);

    // Mock payment fields
    const [cardNumber, setCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvc, setCvc] = useState('');

    useEffect(() => {
        if (!location.state?.event) {
            // redirect if no data
            navigate('/events');
            return;
        }
        setEventData(location.state);
    }, [location, navigate]);

    const handlePayment = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Call backend to CREATE registration as PAID
            await api.post('/registrations', {
                eventId: eventData.event._id,
                seats: 1,
                paymentStatus: 'paid'
            });

            alert('Registration & Payment Successful!');
            navigate('/registrations');
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Payment failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!eventData) return null;

    return (
        <div className="min-h-[80vh] flex items-center justify-center">
            <Card className="w-full max-w-md glass-card">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Lock className="w-5 h-5 text-green-500" />
                        Secure Payment
                    </CardTitle>
                    <CardDescription>
                        Complete your registration for <strong>{eventData.event.title}</strong>
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-6 bg-secondary/50 p-4 rounded-lg">
                        <div className="flex justify-between text-sm mb-2">
                            <span>Amount Due:</span>
                            <span className="font-bold text-lg">${eventData.event.price}</span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Seats:</span>
                            <span>1</span>
                        </div>
                    </div>

                    <form onSubmit={handlePayment} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-medium uppercase text-muted-foreground">Card Number</label>
                            <div className="relative">
                                <CreditCard className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="0000 0000 0000 0000"
                                    className="pl-9"
                                    value={cardNumber}
                                    onChange={e => setCardNumber(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-medium uppercase text-muted-foreground">Expiry</label>
                                <Input
                                    placeholder="MM/YY"
                                    value={expiry}
                                    onChange={e => setExpiry(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium uppercase text-muted-foreground">CVC</label>
                                <Input
                                    type="password"
                                    placeholder="123"
                                    value={cvc}
                                    onChange={e => setCvc(e.target.value)}
                                    required
                                    maxLength={3}
                                />
                            </div>
                        </div>

                        <Button className="w-full bg-emerald-600 hover:bg-emerald-700 mt-4" disabled={loading}>
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                            Pay ${eventData.event.price}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
