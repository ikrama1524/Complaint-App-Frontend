import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import DashboardTile from '../common/DashboardTile';
import { useTranslation } from 'react-i18next';
import {
    ClipboardDocumentListIcon,
    ClockIcon,
    ArrowPathIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';

const AdminDashboard = () => {
    const { t } = useTranslation();
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/admin/complaints/stats');
                const data = response.data?.data;
                setStats(data || { total: 0, pending: 0, inProgress: 0, resolved: 0 });
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8">
            <div className="mb-10">
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{t('corporator_dashboard')}</h1>
                <p className="mt-2 text-sm text-gray-500">{t('admin_dashboard_desc')}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {/* Total Complaints */}
                <DashboardTile
                    title={t('all_complaints')}
                    count={stats.total}
                    icon={ClipboardDocumentListIcon}
                    to="/admin/complaints"
                    color="indigo"
                    index={0}
                />

                {/* Pending */}
                <DashboardTile
                    title={t('pending')}
                    count={stats.pending}
                    icon={ClockIcon}
                    to="/admin/complaints?status=PENDING"
                    color="yellow"
                    index={1}
                />

                {/* In Progress */}
                <DashboardTile
                    title={t('in_progress')}
                    count={stats.inProgress}
                    icon={ArrowPathIcon}
                    to="/admin/complaints?status=IN_PROGRESS"
                    color="blue"
                    index={2}
                />

                {/* Resolved */}
                <DashboardTile
                    title={t('resolved')}
                    count={stats.resolved}
                    icon={CheckCircleIcon}
                    to="/admin/complaints?status=RESOLVED"
                    color="green"
                    index={3}
                />
            </div>

            <div className="mt-12">
                <Link to="/admin/complaints" className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:from-indigo-700 hover:to-blue-700 hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    {t('view_all_complaints')}
                    <svg className="ml-2 -mr-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                </Link>
            </div>
        </div>
    );
};

export default AdminDashboard;
