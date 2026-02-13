import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import ComplaintDetailModal from '../../components/common/ComplaintDetailModal';
import Pagination from '../../components/common/Pagination';
import SearchAndFilterBar from '../../components/common/SearchAndFilterBar';
import { useTranslation } from 'react-i18next';
import { ClipboardDocumentIcon } from '@heroicons/react/24/outline'; // Imported missing icon

const MyComplaints = () => {
    const { t } = useTranslation();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedComplaintId, setSelectedComplaintId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Pagination & Filter Config
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const itemsPerPage = 5;

    const [filters, setFilters] = useState({
        search: '',
        status: '',
        type: ''
    });

    useEffect(() => {
        fetchComplaints();
    }, [currentPage, filters]);

    const fetchComplaints = async () => {
        try {
            setLoading(true);
            console.log('Fetching complaints...');
            const params = {};
            if (currentPage > 0) params.page = currentPage - 1;
            params.size = itemsPerPage;
            if (filters.search) params.search = filters.search;
            if (filters.status) params.status = filters.status;
            if (filters.type) params.type = filters.type;

            const response = await api.get('/citizen/complaints', { params });
            console.log('Fetch response:', response.data);

            if (response.data && response.data.success) {
                // Ensure array
                const data = Array.isArray(response.data.data) ? response.data.data : [];
                console.log('Processed complaints data:', data);
                setComplaints(data);
                setTotalPages(response.data.pagination?.totalPages || 1);
            } else {
                console.warn('API returned unsuccessful response:', response.data);
                setComplaints([]);
                setTotalPages(0);
            }
        } catch (error) {
            console.error('Error fetching complaints:', error);
            setComplaints([]);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        setCurrentPage(1); // Reset to page 1 on filter change
    };

    const openModal = (id) => {
        setSelectedComplaintId(id);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedComplaintId(null);
    };

    const getStatusColor = (status) => {
        // Normalize status check (case-insensitive if needed, but assuming exact match from backend enum)
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'In Progress': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Resolved': return 'bg-green-100 text-green-800 border-green-200';
            case 'Rejected': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    // Helper to translate status values for display
    const getTranslatedStatus = (status) => {
        switch (status) {
            case 'Pending': return t('pending');
            case 'In Progress': return t('in_progress');
            case 'Resolved': return t('resolved');
            case 'Rejected': return t('rejected');
            default: return status;
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{t('my_complaints')}</h1>
                    <p className="mt-2 text-sm text-gray-500">{t('track_manage_issues')}</p>
                </div>
                <Link to="/citizen/create-complaint" className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    {t('report_new_issue')}
                </Link>
            </div>

            <SearchAndFilterBar onFilterChange={handleFilterChange} initialFilters={filters} />

            <div className="bg-white shadow-lg rounded-2xl overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    {t('complaint_number')}
                                </th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    {t('title')}
                                </th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    {t('type')}
                                </th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    {t('status')}
                                </th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    {t('date')}
                                </th>
                                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    {t('actions')}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <div className="flex justify-center items-center space-x-2">
                                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : complaints.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-16 text-center text-gray-500">
                                        <div className="flex flex-col items-center">
                                            <svg className="w-12 h-12 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <p className="text-lg font-medium text-gray-900 mb-2">{t('no_complaints_found')}</p>
                                            {filters.search || filters.status || filters.type ? (
                                                <p className="text-gray-500 text-sm max-w-sm mx-auto">{t('no_complaints_match')}</p>
                                            ) : (
                                                <div className="text-center">
                                                    <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">{t('no_complaints_found_desc')}</p>
                                                    <Link to="/citizen/create-complaint" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                                                        {t('report_issue_now')}
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                complaints.map((complaint) => (
                                    <tr key={complaint.id} className="hover:bg-gray-50 transition-colors duration-150 group">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center">
                                            #{complaint.id}
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    navigator.clipboard.writeText(complaint.id); // Assuming ID is the complaint number or use a specific field if available
                                                }}
                                                className="ml-2 text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                                title={t('copy')}
                                            >
                                                <ClipboardDocumentIcon className="h-4 w-4" />
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {complaint.title}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {complaint.type}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(complaint.status)}`}>
                                                {getTranslatedStatus(complaint.status)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(complaint.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => openModal(complaint.id)}
                                                className="text-blue-600 hover:text-blue-900 font-medium hover:underline focus:outline-none inline-flex items-center"
                                            >
                                                {t('view_details')}
                                                <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="mt-6 flex justify-center">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                </div>
            )}

            {/* Detail Modal */}
            <ComplaintDetailModal
                isOpen={isModalOpen}
                onClose={closeModal}
                complaintId={selectedComplaintId}
            />
        </div>
    );
};

export default MyComplaints;
