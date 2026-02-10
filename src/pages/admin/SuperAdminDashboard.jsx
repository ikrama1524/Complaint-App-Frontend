import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import api from '../../api/axios';
import { COMPLAINT_STATUS, ROLES } from '../../utils/constants';
import {
    ClipboardDocumentIcon,
    ClockIcon,
    ArrowPathIcon,
    CheckCircleIcon,
    UserGroupIcon,
    MapIcon
} from '@heroicons/react/24/outline';
import ComplaintDetailModal from '../../components/common/ComplaintDetailModal';
import DashboardTile from '../common/DashboardTile';

const SuperAdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const [loading, setLoading] = useState(true);
    const [complaints, setComplaints] = useState([]);
    const [stats, setStats] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedComplaintId, setSelectedComplaintId] = useState(null);

    // Filters initialized from URL
    const [admins, setAdmins] = useState([]);
    const [prabhags, setPrabhags] = useState([]);

    // We use URL params as source of truth where possible, 
    // but distinct state variables are used for controlled inputs.
    // We sync them on mount/update.
    const [selectedAdminId, setSelectedAdminId] = useState(searchParams.get('adminId') || '');
    const [selectedPrabhagId, setSelectedPrabhagId] = useState(searchParams.get('prabhagId') || '');
    const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || '');

    const [pagination, setPagination] = useState({
        page: 0,
        size: 10,
        totalPages: 0,
        totalElements: 0
    });

    useEffect(() => {
        // Only fetch metadata for Super Admins
        if (user?.role === ROLES.SUPER_ADMIN) {
            fetchMetadata();
        }
        fetchStats();
    }, [user]);

    // Sync state if URL changes (e.g. back button or tile click)
    useEffect(() => {
        setSelectedAdminId(searchParams.get('adminId') || '');
        setSelectedPrabhagId(searchParams.get('prabhagId') || '');
        setSelectedStatus(searchParams.get('status') || '');
    }, [searchParams]);

    useEffect(() => {
        // Only fetch complaints when user is available
        if (user) {
            fetchComplaints();
        }
    }, [pagination.page, selectedAdminId, selectedPrabhagId, selectedStatus, user]);

    const fetchMetadata = async () => {
        try {
            const [adminsRes, prabhagsRes] = await Promise.all([
                api.get('/api/super-admin/admins'),
                api.get('/api/master/prabhags')
            ]);
            setAdmins(adminsRes.data.data);
            setPrabhags(prabhagsRes.data.data);
        } catch (error) {
            console.error("Failed to fetch metadata", error);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await api.get('/admin/complaints/stats');
            setStats(response.data.data);
        } catch (error) {
            console.error("Failed to fetch stats", error);
        }
    };

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            const params = {
                page: pagination.page,
                size: pagination.size
            };

            if (selectedAdminId) params.adminId = selectedAdminId;
            if (selectedPrabhagId) params.prabhagId = selectedPrabhagId;
            if (selectedStatus) params.status = selectedStatus;

            // Use different endpoint based on role
            const endpoint = user?.role === ROLES.SUPER_ADMIN
                ? '/api/super-admin/complaints'
                : '/admin/complaints/all';

            const response = await api.get(endpoint, { params });
            const { content, totalPages, totalElements } = response.data.data;

            setComplaints(content);
            setPagination(prev => ({ ...prev, totalPages, totalElements }));
        } catch (error) {
            console.error("Failed to fetch complaints", error);
        } finally {
            setLoading(false);
        }
    };

    const updateParams = (updates) => {
        const newParams = {};
        if (updates.adminId !== undefined) {
            if (updates.adminId) newParams.adminId = updates.adminId;
        } else if (selectedAdminId) newParams.adminId = selectedAdminId;

        if (updates.prabhagId !== undefined) {
            if (updates.prabhagId) newParams.prabhagId = updates.prabhagId;
        } else if (selectedPrabhagId) newParams.prabhagId = selectedPrabhagId;

        if (updates.status !== undefined) {
            if (updates.status) newParams.status = updates.status;
        } else if (selectedStatus) newParams.status = selectedStatus;

        setSearchParams(newParams);
        setPagination(prev => ({ ...prev, page: 0 }));
    };

    const handleAdminChange = (e) => {
        const val = e.target.value;
        setSelectedAdminId(val);
        setSelectedPrabhagId(''); // Clear prabhag logic from previous code
        updateParams({ adminId: val, prabhagId: '' });
    };

    const handlePrabhagChange = (e) => {
        const val = e.target.value;
        setSelectedPrabhagId(val);
        setSelectedAdminId('');
        updateParams({ prabhagId: val, adminId: '' });
    };

    const handleStatusChange = (e) => {
        const val = e.target.value;
        setSelectedStatus(val);
        updateParams({ status: val });
    };

    const handlePageChange = (newPage) => {
        setPagination(prev => ({ ...prev, page: newPage }));
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">
                {user?.role === ROLES.SUPER_ADMIN ? 'Super Admin Dashboard' : 'Admin Dashboard'}
            </h1>

            {/* Management Modules - Only for Super Admin */}
            {user?.role === ROLES.SUPER_ADMIN && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <DashboardTile
                        title="Manage Admins"
                        count={null} // No count needed or fetch if available
                        icon={UserGroupIcon}
                        to="/super-admin/admins"
                        color="purple"
                        index={0}
                    />
                    <DashboardTile
                        title="Manage Prabhags"
                        count={null}
                        icon={MapIcon}
                        to="/super-admin/prabhags"
                        color="orange"
                        index={1}
                    />
                </div>
            )}

            <h2 className="text-xl font-semibold text-gray-800 mb-4">Complaint Overview</h2>

            {/* Stats Widgets */}
            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <DashboardTile
                        title="Total Complaints"
                        count={stats.total}
                        icon={ClipboardDocumentIcon}
                        to={user?.role === ROLES.SUPER_ADMIN ? "/super-admin/dashboard" : "/admin/dashboard"}
                        color="blue"
                        index={0}
                    />
                    <DashboardTile
                        title="Pending"
                        count={stats.pending}
                        icon={ClockIcon}
                        to={user?.role === ROLES.SUPER_ADMIN ? "/super-admin/dashboard?status=PENDING" : "/admin/dashboard?status=PENDING"}
                        color="yellow"
                        index={1}
                    />
                    <DashboardTile
                        title="In Progress"
                        count={stats.inProgress}
                        icon={ArrowPathIcon}
                        to={user?.role === ROLES.SUPER_ADMIN ? "/super-admin/dashboard?status=IN_PROGRESS" : "/admin/dashboard?status=IN_PROGRESS"}
                        color="indigo"
                        index={2}
                    />
                    <DashboardTile
                        title="Resolved"
                        count={stats.resolved}
                        icon={CheckCircleIcon}
                        to={user?.role === ROLES.SUPER_ADMIN ? "/super-admin/dashboard?status=RESOLVED" : "/admin/dashboard?status=RESOLVED"}
                        color="green"
                        index={3}
                    />
                </div>
            )}

            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
                <div className={`grid grid-cols-1 ${user?.role === ROLES.SUPER_ADMIN ? 'md:grid-cols-3' : 'md:grid-cols-1'} gap-4`}>
                    {/* Admin Filter - Super Admin Only */}
                    {user?.role === ROLES.SUPER_ADMIN && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Admin</label>
                            <select
                                value={selectedAdminId}
                                onChange={handleAdminChange}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">All Admins</option>
                                {admins.map(admin => (
                                    <option key={admin.id} value={admin.id}>{admin.fullName} ({admin.email})</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Prabhag Filter - Super Admin Only */}
                    {user?.role === ROLES.SUPER_ADMIN && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Prabhag</label>
                            <select
                                value={selectedPrabhagId}
                                onChange={handlePrabhagChange}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">All Prabhags</option>
                                {prabhags.map(prabhag => (
                                    <option key={prabhag.id} value={prabhag.id}>{prabhag.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Status Filter - Super Admin Only */}
                    {user?.role === ROLES.SUPER_ADMIN && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Status</label>
                            <select
                                value={selectedStatus}
                                onChange={handleStatusChange}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">All Statuses</option>
                                {Object.keys(COMPLAINT_STATUS).map(status => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
            </div>

            {/* Complaints Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Complaint No</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">Loading...</td>
                                </tr>
                            ) : complaints.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">No complaints found.</td>
                                </tr>
                            ) : (
                                complaints.map((complaint) => (
                                    <tr key={complaint.id} className="group hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center space-x-2">
                                                <Link
                                                    to={`/super-admin/complaints/${complaint.id}`}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        setSelectedComplaintId(complaint.id);
                                                        setShowDetailModal(true);
                                                    }}
                                                    className="text-indigo-600 font-bold hover:text-indigo-900 hover:underline text-xs"
                                                >
                                                    #{complaint.complaintNumber}
                                                </Link>
                                                <button
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        navigator.clipboard.writeText(complaint.complaintNumber);
                                                    }}
                                                    className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    title="Copy Complaint Number"
                                                >
                                                    <ClipboardDocumentIcon className="h-3 w-3" />
                                                </button>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{complaint.title}</div>
                                            <div className="text-xs text-gray-500">{complaint.locationText && complaint.locationText.substring(0, 30)}...</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{complaint.complaintType}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${complaint.status === 'RESOLVED' ? 'bg-green-100 text-green-800' :
                                                    complaint.status === 'IN_PROGRESS' ? 'bg-indigo-100 text-indigo-800' :
                                                        'bg-yellow-100 text-yellow-800'}`}>
                                                {complaint.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(complaint.createdAt).toLocaleDateString()}
                                        </td>

                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                    <div className="flex-1 flex justify-between sm:hidden">
                        <button
                            onClick={() => handlePageChange(pagination.page - 1)}
                            disabled={pagination.page === 0}
                            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => handlePageChange(pagination.page + 1)}
                            disabled={pagination.page >= pagination.totalPages - 1}
                            className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100"
                        >
                            Next
                        </button>
                    </div>
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm text-gray-700">
                                Showing page <span className="font-medium">{pagination.page + 1}</span> of <span className="font-medium">{pagination.totalPages}</span>
                            </p>
                        </div>
                        <div>
                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                <button
                                    onClick={() => handlePageChange(pagination.page - 1)}
                                    disabled={pagination.page === 0}
                                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => handlePageChange(pagination.page + 1)}
                                    disabled={pagination.page >= pagination.totalPages - 1}
                                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100"
                                >
                                    Next
                                </button>
                            </nav>
                        </div>
                    </div>
                </div>
            </div>
            {/* Complaint Detail Modal */}
            <ComplaintDetailModal
                isOpen={showDetailModal}
                onClose={() => setShowDetailModal(false)}
                complaintId={selectedComplaintId}
            />
        </div>
    );
};

export default SuperAdminDashboard;
