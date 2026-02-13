import { useState, useEffect } from 'react';
import { Dialog } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import api from '../../api/axios';
import ComplaintDetailsContent from '../../pages/common/ComplaintDetailsContent';
import { useTranslation } from 'react-i18next';

const ComplaintDetailModal = ({ isOpen, onClose, complaintId, readOnly = false }) => {
    const { t } = useTranslation();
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
            setError(err.response?.data?.message || `${t('error')}: ${t('failed_to_load_details')}`);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (newStatus) => {
        if (!confirm(t('confirm_status_update', { status: newStatus }))) return;

        try {
            setStatusUpdating(true);
            const response = await api.put(
                `/admin/complaints/${complaintId}/status`,
                { status: newStatus }
            );

            if (response.data.success) {
                fetchComplaintDetails();
            }
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || t('error'));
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
                            {t('complaint_details_modal')}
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
                                <div className="text-gray-500">{t('loading_component')}</div>
                            </div>
                        ) : error ? (
                            <div className="text-center text-red-600 p-8">
                                {t('error')}: {error}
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
                                {t('no_complaints_found')}
                            </div>
                        )}
                    </div>
                </Dialog.Panel>
            </div>
        </Dialog>
    );
};

export default ComplaintDetailModal;
