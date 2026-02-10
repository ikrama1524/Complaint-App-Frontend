import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useSearchParams } from 'react-router-dom';
// ... existing imports

const MyComplaints = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    // Initialize filters from URL
    const getInitialFilters = () => ({
        search: searchParams.get('search') || '',
        status: searchParams.get('status') || '',
        complaintType: searchParams.get('complaintType') || '',
        pinCode: searchParams.get('pinCode') || '' // Though citizens might not use pincode much
    });

    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const pageSize = 9;

    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedComplaintId, setSelectedComplaintId] = useState(null);

    const [filters, setFilters] = useState(getInitialFilters());

    // Sync state with URL params change
    useEffect(() => {
        setFilters(getInitialFilters());
    }, [searchParams]);

    const fetchComplaints = async () => {
        try {
            setLoading(true);
            // Pass filters to API
            const params = {
                page: currentPage - 1,
                size: pageSize,
                ...filters
            };

            // Clean up empty filters
            Object.keys(params).forEach(key => {
                if (params[key] === '' || params[key] === null) {
                    delete params[key];
                }
            });

            const response = await api.get('/citizen/complaints', { params });

            // Handle ApiResponse wrapper
            const apiResponse = response.data;
            if (apiResponse.success && apiResponse.data) {
                const pageData = apiResponse.data;
                setComplaints(pageData.content || []);
                setTotalPages(pageData.totalPages || 0);
                setError('');
            } else {
                setComplaints([]);
                setTotalPages(0);
                setError(apiResponse.message || 'Failed to load complaints');
            }
        } catch (err) {
            console.error('Error fetching complaints:', err);
            setError('Failed to load complaints. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComplaints();
    }, [currentPage, filters]); // Re-fetch on filter change

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        // Update URL
        const params = {};
        if (newFilters.search) params.search = newFilters.search;
        if (newFilters.status) params.status = newFilters.status;
        if (newFilters.complaintType) params.complaintType = newFilters.complaintType;
        if (newFilters.pinCode) params.pinCode = newFilters.pinCode;

        setSearchParams(params);
        setCurrentPage(1);
    };

    // Client-side filtering if backend doesn't support all filters yet
    const filteredComplaints = complaints.filter(complaint => {
        // Search filter
        // Search filter
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            const titleMatch = (complaint.title || '').toLowerCase().includes(searchLower);
            const descMatch = (complaint.description || '').toLowerCase().includes(searchLower);
            if (!titleMatch && !descMatch) {
                return false;
            }
        }
        // Status filter
        if (filters.status && complaint.status !== filters.status) {
            return false;
        }
        // Type filter
        if (filters.complaintType && complaint.complaintType !== filters.complaintType) {
            return false;
        }
        // Pin code filter - assuming complaint has locationText or similar to check against
        // Simplified check for now
        return true;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return 'bg-yellow-100 text-yellow-800';
            case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800';
            case 'RESOLVED': return 'bg-green-100 text-green-800';
            case 'REJECTED': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Complaints</h1>
                    <p className="mt-2 text-sm text-gray-500">Track and manage your reported civic issues.</p>
                </div>
                <Link to="/citizen/create-complaint" className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Report New Issue
                </Link>
            </div>

            <SearchAndFilterBar onFilterChange={handleFilterChange} initialFilters={filters} />

            {filteredComplaints.length === 0 ? (
                <div className="bg-white/80 backdrop-blur-sm shadow-lg rounded-2xl border border-dashed border-gray-300 p-12 text-center">
                    <div className="mx-auto h-24 w-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                        <svg className="h-12 w-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <h3 className="mt-2 text-xl font-bold text-gray-900">No complaints found</h3>
                    <p className="mt-2 text-gray-500 max-w-sm mx-auto">
                        {complaints.length === 0
                            ? "You haven't reported any issues yet. Help improve your community by reporting a problem."
                            : "No complaints match your specific search criteria."}
                    </p>
                    {complaints.length === 0 && (
                        <div className="mt-8">
                            <Link to="/citizen/create-complaint" className="inline-flex items-center px-6 py-3 border border-transparent shadow-sm text-sm font-medium rounded-xl text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                                Report Issue Now
                            </Link>
                        </div>
                    )}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredComplaints.map((complaint) => (
                            <div key={complaint.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col overflow-hidden relative">
                                <div className="p-6 flex-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex-1 mr-3">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-600 mb-2 uppercase tracking-wide">
                                                {complaint.complaintType?.replace(/_/g, ' ') || 'General'}
                                            </span>
                                            <h3 className="text-xl font-bold text-gray-900 line-clamp-1 group-hover:text-indigo-600 transition-colors" title={complaint.title}>
                                                {complaint.title}
                                            </h3>
                                        </div>
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm ${getStatusColor(complaint.status || 'PENDING')}`}>
                                            {(complaint.status || 'PENDING').replace(/_/g, ' ')}
                                        </span>
                                    </div>

                                    <p className="text-gray-600 text-sm line-clamp-3 mb-6 leading-relaxed">
                                        {complaint.description}
                                    </p>

                                    <div className="space-y-3 mt-auto">
                                        <div className="flex items-start text-sm text-gray-500">
                                            <svg className="h-5 w-5 text-indigo-400 mr-2.5 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13 21.314l-4.657-4.657A8 8 0 0113 2a8 8 0 014.657 14.657z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            <span className="font-medium">{complaint.locationText || "Location not provided"}</span>
                                        </div>
                                        <div className="flex items-center text-sm text-gray-500">
                                            <svg className="h-5 w-5 text-indigo-400 mr-2.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <span className="font-medium">{complaint.createdAt ? formatDate(complaint.createdAt) : "N/A"}</span>
                                        </div>
                                        {/* Image Indicator */}
                                        {complaint.imageUrls && complaint.imageUrls.length > 0 && (
                                            <div className="flex items-center text-sm text-blue-500 font-medium">
                                                <svg className="h-5 w-5 mr-2.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                <span>{complaint.imageUrls.length} Image{complaint.imageUrls.length !== 1 ? 's' : ''} Attached</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100 flex justify-between items-center group-hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center space-x-2">
                                        <Link
                                            to={`/citizen/complaints/${complaint.id}`}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setSelectedComplaintId(complaint.id);
                                                setShowDetailModal(true);
                                            }}
                                            className="text-lg font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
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
                                            <ClipboardDocumentIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <Link
                                        to={`/citizen/complaints/${complaint.id}`}
                                        className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors inline-flex items-center"
                                    >
                                        View Details
                                        <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>

                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />

                    {/* Complaint Detail Modal */}
                    <ComplaintDetailModal
                        isOpen={showDetailModal}
                        onClose={() => setShowDetailModal(false)}
                        complaintId={selectedComplaintId}
                    />
                </>
            )}
        </div>
    );
};

export default MyComplaints;
