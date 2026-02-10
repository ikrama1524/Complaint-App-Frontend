import { useState, useEffect } from 'react';
import { Dialog } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import api from '../../api/axios';
import ComplaintDetailModal from '../common/ComplaintDetailModal';

const CitizenComplaintsModal = ({ isOpen, onClose, status, statusLabel }) => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedComplaintId, setSelectedComplaintId] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchComplaints();
        } else {
            // Reset state when modal closes
            setComplaints([]);
            setLoading(true);
            setError(null);
        }
    }, [isOpen, status]);

    const fetchComplaints = async () => {
        try {
            setLoading(true);
            setError(null);

            const params = {
                size: 1000 // Fetch all for simplicity
            };

            if (status) {
                params.status = status;
            }

            const response = await api.get('/citizen/complaints', { params });

            if (response.data.success) {
                setComplaints(response.data.data.content || []);
            } else {
                setError(response.data.message || 'Failed to load complaints');
            }
        } catch (err) {
            console.error('Error fetching complaints:', err);
            setError('Failed to load complaints. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (complaintId) => {
        setSelectedComplaintId(complaintId);
        setShowDetailModal(true);
    };

    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedComplaintId(null);
    };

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
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <>
            <Dialog open={isOpen} onClose={onClose} className="relative z-50">
                <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" />

                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <Dialog.Panel className="mx-auto max-w-5xl w-full bg-white rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-gray-200">
                            <div>
                                <Dialog.Title className="text-2xl font-bold text-gray-900">
                                    {statusLabel || 'My Complaints'}
                                </Dialog.Title>
                                <p className="mt-1 text-sm text-gray-500">
                                    {complaints.length} {complaints.length === 1 ? 'complaint' : 'complaints'} found
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="rounded-lg p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors"
                            >
                                <XMarkIcon className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {loading ? (
                                <div className="flex justify-center items-center py-12">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                </div>
                            ) : error ? (
                                <div className="text-center py-12">
                                    <div className="text-red-600 mb-2">⚠️ Error</div>
                                    <p className="text-gray-600">{error}</p>
                                </div>
                            ) : complaints.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="mx-auto h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <svg className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No complaints found</h3>
                                    <p className="text-gray-500">
                                        {status ? `You don't have any ${statusLabel?.toLowerCase()} complaints.` : "You haven't reported any issues yet."}
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {complaints.map((complaint) => (
                                        <div
                                            key={complaint.id}
                                            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex-1 mr-2">
                                                    <span className="inline-block px-2 py-1 text-xs font-semibold bg-gray-100 text-gray-600 rounded mb-2 uppercase">
                                                        {complaint.complaintType?.replace(/_/g, ' ') || 'General'}
                                                    </span>
                                                    <h4 className="font-semibold text-gray-900 line-clamp-1" title={complaint.title}>
                                                        {complaint.title}
                                                    </h4>
                                                </div>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(complaint.status)}`}>
                                                    {complaint.status?.replace(/_/g, ' ')}
                                                </span>
                                            </div>

                                            <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                                                {complaint.description}
                                            </p>

                                            <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                                                <div className="flex items-center">
                                                    <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    {formatDate(complaint.createdAt)}
                                                </div>
                                                {complaint.complaintNumber && (
                                                    <span className="font-mono text-gray-400">
                                                        #{complaint.complaintNumber}
                                                    </span>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => handleViewDetails(complaint.id)}
                                                className="w-full px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex justify-end p-6 border-t border-gray-200">
                            <button
                                onClick={onClose}
                                className="px-6 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </Dialog.Panel>
                </div>
            </Dialog>

            {/* Complaint Detail Modal - Read-Only Mode */}
            {showDetailModal && (
                <ComplaintDetailModal
                    isOpen={showDetailModal}
                    onClose={handleCloseDetailModal}
                    complaintId={selectedComplaintId}
                    readOnly={true}
                />
            )}
        </>
    );
};

export default CitizenComplaintsModal;
