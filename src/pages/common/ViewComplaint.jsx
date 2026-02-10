import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import api from '../../api/axios';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import ComplaintDetailsContent from './ComplaintDetailsContent';
import { showSuccess, showError } from '../../utils/toast';

const ViewComplaint = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [complaint, setComplaint] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusUpdating, setStatusUpdating] = useState(false);

    useEffect(() => {
        fetchComplaintDetails();
    }, [id]);

    const fetchComplaintDetails = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/complaints/${id}`);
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
                `/admin/complaints/${id}/status`,
                { status: newStatus }
            );

            if (response.data.success) {
                showSuccess(`Status updated to ${newStatus}`);
                fetchComplaintDetails();
            }
        } catch (err) {
            console.error(err);
            showError(err.response?.data?.message || "Failed to update status");
        } finally {
            setStatusUpdating(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading complaint details...</div>;
    if (error) return <div className="p-8 text-center text-red-600">Error: {error}</div>;
    if (!complaint) return <div className="p-8 text-center">Complaint not found</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header / Nav */}
            <div className="mb-6">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-gray-600 hover:text-gray-900"
                >
                    <ArrowLeftIcon className="h-5 w-5 mr-2" />
                    Back
                </button>
            </div>

            <ComplaintDetailsContent
                complaint={complaint}
                onStatusUpdate={handleStatusUpdate}
                isStatusUpdating={statusUpdating}
            />
        </div>
    );
};

export default ViewComplaint;
