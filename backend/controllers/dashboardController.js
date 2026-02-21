import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import mongoose from 'mongoose';

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private (Admin/Organizer)
const getDashboardStats = async (req, res, next) => {
    try {
        const now = new Date();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        // Run queries in parallel
        const [
            totalAttendeesResult,
            activeEventsCount,
            totalRevenueResult,
            monthlyRevenue,
            eventsByCategory,
            totalRegistrations
        ] = await Promise.all([
            // 1. Total Attendees
            Registration.aggregate([
                { $match: { status: { $in: ['accepted', 'registered'] } } },
                { $group: { _id: null, totalSeats: { $sum: "$seats" } } }
            ]),
            // 2. Active Events
            Event.countDocuments({ date: { $gte: now } }),
            // 3. Total Revenue
            Registration.aggregate([
                { $match: { paymentStatus: 'paid' } },
                { $group: { _id: null, totalRevenue: { $sum: "$amount" } } }
            ]),
            // 4. Monthly Revenue
            Registration.aggregate([
                {
                    $match: {
                        paymentStatus: 'paid',
                        registeredAt: { $gte: sixMonthsAgo }
                    }
                },
                {
                    $group: {
                        _id: {
                            month: { $month: "$registeredAt" },
                            year: { $year: "$registeredAt" }
                        },
                        sales: { $sum: "$amount" },
                        attendees: { $sum: "$seats" }
                    }
                },
                { $sort: { "_id.year": 1, "_id.month": 1 } }
            ]),
            // 5. Events by Category
            Event.aggregate([
                { $match: { date: { $gte: now } } },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: '_id',
                        as: 'categoryDetail'
                    }
                },
                { $unwind: '$categoryDetail' },
                {
                    $group: {
                        _id: '$categoryDetail.name',
                        value: { $count: {} }
                    }
                },
                {
                    $project: {
                        name: '$_id',
                        value: 1,
                        _id: 0
                    }
                }
            ]),
            // 6. Total Registrations
            Registration.countDocuments()
        ]);

        const totalAttendees = totalAttendeesResult.length > 0 ? totalAttendeesResult[0].totalSeats : 0;
        const totalRevenue = totalRevenueResult.length > 0 ? totalRevenueResult[0].totalRevenue : 0;

        // Format for Recharts (e.g., "Jan", "Feb")
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const salesChartData = monthlyRevenue.map(item => ({
            name: monthNames[item._id.month - 1],
            sales: item.sales,
            attendees: item.attendees
        }));

        res.json({
            stats: {
                totalAttendees,
                activeEvents: activeEventsCount,
                totalRevenue,
                totalRegistrations,
                conversionRate: 0
            },
            charts: {
                salesData: salesChartData,
                categoryData: eventsByCategory
            }
        });

    } catch (error) {
        next(error);
    }
};

export { getDashboardStats };
