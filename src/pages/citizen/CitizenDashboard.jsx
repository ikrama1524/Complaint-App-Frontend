import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import DashboardTile from '../common/DashboardTile';
import CitizenComplaintsModal from '../../components/citizen/CitizenComplaintsModal';
import {
    PlusCircleIcon,
    ClipboardDocumentListIcon,
    ClockIcon,
    ArrowPathIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';

const CitizenDashboard = () => {
    const [posterUrl, setPosterUrl] = useState(null);
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0
    });
    const [loading, setLoading] = useState(true);

    // Modal state
    const [showComplaintsModal, setShowComplaintsModal] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [selectedStatusLabel, setSelectedStatusLabel] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Poster
                try {
                    const posterRes = await api.get('/api/citizen/admin-poster', { responseType: 'blob' });
                    setPosterUrl(URL.createObjectURL(posterRes.data));
                } catch (e) {
                    console.log("No admin poster found");
                }

                // Fetch Complaint Stats
                const complaintsRes = await api.get('/citizen/complaints?size=1000');
                const complaints = complaintsRes.data.data.content;

                setStats({
                    total: complaintsRes.data.data.totalElements,
                    pending: complaints.filter(c => c.status === 'PENDING').length,
                    inProgress: complaints.filter(c => c.status === 'IN_PROGRESS').length,
                    resolved: complaints.filter(c => c.status === 'RESOLVED').length
                });

            } catch (error) {
                console.error("Error fetching dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        return () => {
            if (posterUrl) URL.revokeObjectURL(posterUrl);
        };
    }, []);

    const handleTileClick = (status, label) => {
        setSelectedStatus(status);
        setSelectedStatusLabel(label);
        setShowComplaintsModal(true);
    };

    const handleCloseModal = () => {
        setShowComplaintsModal(false);
        setSelectedStatus(null);
        setSelectedStatusLabel('');
    };

    return (
        <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Citizen Dashboard</h1>
                <p className="mt-1 text-sm text-gray-500">Welcome to the civic complaint portal.</p>
            </div>

            {/* Admin Poster Banner */}
            {posterUrl && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-8">
                    <div className="rounded-xl overflow-hidden shadow-md ring-1 ring-black ring-opacity-5">
                        <img src={posterUrl} alt="Ward Announcement" className="w-full h-48 sm:h-64 object-cover" />
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                {loading ? (
                    <div className="flex justify-center p-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {/* Primary Action - Keep navigation */}
                        <DashboardTile
                            title="Report New Complaint"
                            icon={PlusCircleIcon}
                            to="/citizen/create-complaint"
                            color="blue"
                            className="sm:col-span-2 lg:col-span-1"
                            index={0}
                        />

                        {/* Stats Tiles - Use onClick instead of to */}
                        <DashboardTile
                            title="Total Complaints"
                            count={stats.total}
                            icon={ClipboardDocumentListIcon}
                            onClick={() => handleTileClick(null, 'All Complaints')}
                            color="indigo"
                            index={1}
                        />

                        <DashboardTile
                            title="Pending"
                            count={stats.pending}
                            icon={ClockIcon}
                            onClick={() => handleTileClick('PENDING', 'Pending Complaints')}
                            color="yellow"
                            index={2}
                        />

                        <DashboardTile
                            title="In Progress"
                            count={stats.inProgress}
                            icon={ArrowPathIcon}
                            onClick={() => handleTileClick('IN_PROGRESS', 'In Progress Complaints')}
                            color="purple"
                            index={3}
                        />

                        <DashboardTile
                            title="Resolved"
                            count={stats.resolved}
                            icon={CheckCircleIcon}
                            onClick={() => handleTileClick('RESOLVED', 'Resolved Complaints')}
                            color="green"
                            index={4}
                        />
                    </div>
                )}
            </div>

            {/* Complaints Modal */}
            <CitizenComplaintsModal
                isOpen={showComplaintsModal}
                onClose={handleCloseModal}
                status={selectedStatus}
                statusLabel={selectedStatusLabel}
            />
        </div>
    );
};

export default CitizenDashboard;
