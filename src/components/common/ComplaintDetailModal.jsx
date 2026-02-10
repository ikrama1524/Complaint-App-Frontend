import { useState, useEffect } from 'react';
import { Dialog } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import api from '../../api/axios';
import ComplaintDetailsContent from '../../pages/common/ComplaintDetailsContent';

const ComplaintDetailModal = ({ isOpen, onClose, complaintId, readOnly = false }) => {
    const [complaint, setComplaint] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusUpdating, setStatusUpdating] = useState(false);

    useEffect(() => {
        if (isOpen && complaintId) {
            fetchComplaintDetails();
        } else {
            // Reset state when closed
            setComplaint(null);
            setLoading(true);
            setError(null);
        }
    }, [isOpen, complaintId]);

    const fetchComplaintDetails = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/complaints/${complaintId}`);
            if (response.data.success) {
                setComplaint(response.data.data);
            } else {
                setError(response.data.message);
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to load complaint details");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (newStatus) => {
        if (!confirm(`Are you sure you want to update status to ${newStatus}?`)) return;

        try {
            setStatusUpdating(true);
            const response = await api.put(
                `/admin/complaints/${complaintId}/status`,
                { status: newStatus }
            );

            if (response.data.success) {
                fetchComplaintDetails();
                // Optional: Notify parent to refresh list? 
                // For now, just refreshing modal content is sufficient for the view. 
                // Parent list won't reflect status change until refreshed manually or by effect.
            }
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Failed to update status");
        } finally {
            setStatusUpdating(false);
        }
    };

    return (
        <Dialog open={isOpen} onClose={onClose} className="relative z-50">
            {/* The backdrop, rendered as a fixed sibling to the panel container */}
            <div className="fixed inset-0 bg-black/50" aria-hidden="true" />

            {/* Full-screen container to center the panel */}
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <Dialog.Panel className="mx-auto max-w-5xl w-full bg-white rounded-xl shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 flex-shrink-0">
                        <Dialog.Title className="text-lg font-bold text-gray-900">
                            Complaint Details
                        </Dialog.Title>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-500 focus:outline-none"
                        >
                            <XMarkIcon className="h-6 w-6" />
                        </button>
                    </div>

                    {/* Content (Scrollable) */}
                    <div className="p-6 overflow-y-auto flex-grow">
                        {loading ? (
                            <div className="flex justify-center items-center h-64">
                                <div className="text-gray-500">Loading details...</div>
                            </div>
                        ) : error ? (
                            <div className="text-center text-red-600 p-8">
                                Error: {error}
                            </div>
                        ) : complaint ? (
                            <ComplaintDetailsContent
                                complaint={complaint}
                                onStatusUpdate={handleStatusUpdate}
                                isStatusUpdating={statusUpdating}
                                readOnly={readOnly}
                            />
                        ) : (
                            <div className="text-center text-gray-500 p-8">
                                No complaint data found.
                            </div>
                        )}
                    </div>
                </Dialog.Panel>
            </div>
        </Dialog>
    );
};

export default ComplaintDetailModal;
