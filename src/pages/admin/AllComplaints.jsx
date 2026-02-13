import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useSearchParams, Link } from 'react-router-dom';
import SearchAndFilterBar from '../../components/common/SearchAndFilterBar';
import Pagination from '../../components/common/Pagination';
import ComplaintDetailModal from '../../components/common/ComplaintDetailModal';
import SecureImage from '../../components/common/SecureImage';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ClipboardDocumentIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-hot-toast';

const AllComplaints = () => {
    const { t } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();

    // Initialize filters from URL
    const getInitialFilters = () => ({
        search: searchParams.get('search') || '',
        status: searchParams.get('status') || '',
        complaintType: searchParams.get('complaintType') || '',
        pinCode: searchParams.get('pinCode') || ''
    });

    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [showImageModal, setShowImageModal] = useState(false);
    const [showMapModal, setShowMapModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedComplaintId, setSelectedComplaintId] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [filters, setFilters] = useState(getInitialFilters());
    const pageSize = 10;

    // Sync state with URL params change (e.g. back button)
    useEffect(() => {
        setFilters(getInitialFilters());
    }, [searchParams]);

    useEffect(() => {
        fetchComplaints();
    }, [currentPage, filters]);

    const fetchComplaints = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/admin/complaints/all?page=${currentPage - 1}&size=${pageSize}`);
            const data = response.data?.data;
            setComplaints(data?.content || []);
            setTotalPages(data?.totalPages || 0);
        } catch (err) {
            console.error("Failed to fetch complaints", err);
            toast.error(t('failed_to_load_details'));
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo(0, 0);
    };

    const handleStatusUpdate = async (id, newStatus) => {
        if (!confirm(t('confirm_status_update', { status: t(newStatus.toLowerCase()) }))) return;
        try {
            await api.put(`/admin/complaints/${id}/status`, { status: newStatus });
            setComplaints(complaints.map(c =>
                c.id === id ? { ...c, status: newStatus } : c
            ));
            toast.success(t('update_status_success') || "Status updated");
        } catch (error) {
            console.error("Failed to update status", error);
            toast.error(t('error'));
        }
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        const params = {};
        if (newFilters.search) params.search = newFilters.search;
        if (newFilters.status) params.status = newFilters.status;
        if (newFilters.complaintType) params.complaintType = newFilters.complaintType;
        if (newFilters.pinCode) params.pinCode = newFilters.pinCode;

        setSearchParams(params);
        setCurrentPage(1);
    };

    const filteredComplaints = complaints.filter(complaint => {
        const matchesSearch = !filters.search ||
            complaint.title.toLowerCase().includes(filters.search.toLowerCase()) ||
            complaint.description.toLowerCase().includes(filters.search.toLowerCase());
        const matchesStatus = !filters.status || complaint.status === filters.status;
        const matchesType = !filters.complaintType || complaint.complaintType === filters.complaintType;
        const matchesPin = !filters.pinCode || (complaint.locationText && complaint.locationText.includes(filters.pinCode));

        return matchesSearch && matchesStatus && matchesType && matchesPin;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800 ring-1 ring-yellow-600/20';
            case 'IN_PROGRESS':
                return 'bg-blue-100 text-blue-800 ring-1 ring-blue-600/20';
            case 'RESOLVED':
                return 'bg-green-100 text-green-800 ring-1 ring-green-600/20';
            default:
                return 'bg-gray-100 text-gray-800 ring-1 ring-gray-600/20';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    const openImageModal = (complaint) => {
        setSelectedComplaint(complaint);
        setShowImageModal(true);
    };

    const openMapModal = (complaint) => {
        setSelectedComplaint(complaint);
        setShowMapModal(true);
    };

    if (loading) return <div className="p-8 text-center">{t('loading')}</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{t('all_complaints_title')}</h1>
                <p className="mt-2 text-sm text-gray-500 max-w-2xl">{t('all_complaints_desc')}</p>
            </div>

            <SearchAndFilterBar onFilterChange={handleFilterChange} initialFilters={filters} />

            <div className="mt-8 flex flex-col">
                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                        <div className="overflow-hidden shadow-xl shadow-gray-200/50 ring-1 ring-black ring-opacity-5 rounded-2xl bg-white">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50/50">
                                    <tr>
                                        <th scope="col" className="py-4 pl-4 pr-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider sm:pl-6">{t('complaint_no')}</th>
                                        <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{t('title_and_description')}</th>
                                        <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{t('type')}</th>
                                        <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{t('status')}</th>
                                        <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{t('date')}</th>
                                        <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{t('location')}</th>
                                        <th scope="col" className="relative py-4 pl-3 pr-4 sm:pr-6">
                                            <span className="sr-only">{t('actions')}</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 bg-white">
                                    {filteredComplaints.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="py-10 text-center text-sm text-gray-500">
                                                {t('no_complaints_matching')}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredComplaints.map((complaint) => (
                                            <tr key={complaint.id} className="hover:bg-gray-50/80 transition-colors duration-150 group">
                                                <td className="whitespace-nowrap py-5 pl-4 pr-3 text-sm sm:pl-6">
                                                    <div className="flex items-center space-x-2">
                                                        <Link
                                                            to={`/admin/complaints/${complaint.id}`}
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                setSelectedComplaintId(complaint.id);
                                                                setShowDetailModal(true);
                                                            }}
                                                            className="text-indigo-600 font-bold hover:text-indigo-900 hover:underline"
                                                        >
                                                            #{complaint.complaintNumber}
                                                        </Link>
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                navigator.clipboard.writeText(complaint.complaintNumber);
                                                                toast.success(t('copy_success') || "Copied");
                                                            }}
                                                            className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                                            title={t('copy')}
                                                        >
                                                            <ClipboardDocumentIcon className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-500">
                                                    <div className="font-semibold text-gray-900 truncate max-w-xs">{complaint.title}</div>
                                                    <div className="text-gray-500 truncate max-w-xs mt-1 text-xs">{complaint.description}</div>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-500">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-800">
                                                        {t(`complaint_type_${complaint.complaintType?.toLowerCase()}`)}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-500">
                                                    <div className="relative">
                                                        <select
                                                            value={complaint.status || 'PENDING'}
                                                            onChange={(e) => handleStatusUpdate(complaint.id, e.target.value)}
                                                            className={`text-xs font-bold rounded-full pl-3 pr-8 py-1.5 border-0 cursor-pointer shadow-sm appearance-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all ${getStatusColor(complaint.status || 'PENDING')}`}
                                                        >
                                                            <option value="PENDING">{t('pending')}</option>
                                                            <option value="IN_PROGRESS">{t('in_progress')}</option>
                                                            <option value="RESOLVED">{t('resolved')}</option>
                                                        </select>
                                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-current opacity-50">
                                                            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-500">
                                                    {complaint.createdAt ? formatDate(complaint.createdAt) : t('n_a')}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-5 text-sm text-gray-500 truncate max-w-xs" title={complaint.locationText}>
                                                    <div className="flex items-center">
                                                        <svg className="h-4 w-4 text-gray-400 mr-1.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13 21.314l-4.657-4.657A8 8 0 0113 2a8 8 0 014.657 14.657z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                        {complaint.locationText || t('n_a')}
                                                    </div>
                                                </td>
                                                <td className="relative whitespace-nowrap py-5 pl-3 pr-4 text-right text-sm font-medium sm:pr-6 space-x-3">
                                                    {complaint.attachmentUrls && complaint.attachmentUrls.length > 0 && (
                                                        <button
                                                            onClick={() => openImageModal(complaint)}
                                                            className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
                                                        >
                                                            {t('images')}
                                                        </button>
                                                    )}

                                                    <button
                                                        onClick={() => openMapModal(complaint)}
                                                        className="text-green-600 hover:text-green-900 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        {t('map')}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                />
            </div>

            {/* Image Modal */}
            {showImageModal && selectedComplaint && (
                <div className="fixed z-10 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setShowImageModal(false)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full sm:p-6">
                            <div>
                                <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">{t('complaint_images')}</h3>
                                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {selectedComplaint.attachmentUrls?.map((url, index) => (
                                        <SecureImage key={index} src={url} alt={`${t('image')} ${index + 1}`} className="w-full h-64 object-cover rounded-lg" />
                                    ))}
                                </div>
                            </div>
                            <div className="mt-5 sm:mt-6">
                                <button type="button" className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none sm:text-sm" onClick={() => setShowImageModal(false)}>
                                    {t('close')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Map Modal */}
            {showMapModal && selectedComplaint && (
                <div className="fixed z-10 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setShowMapModal(false)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full sm:p-6">
                            <div>
                                <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">{t('location_preview')}</h3>
                                <div className="mt-4 h-96 w-full rounded-lg overflow-hidden">
                                    <MapContainer
                                        center={[selectedComplaint.latitude || 0, selectedComplaint.longitude || 0]}
                                        zoom={15}
                                        style={{ height: '100%', width: '100%' }}
                                    >
                                        <TileLayer
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                        />
                                        <Marker position={[selectedComplaint.latitude || 0, selectedComplaint.longitude || 0]}>
                                            <Popup>
                                                {selectedComplaint.locationText}
                                            </Popup>
                                        </Marker>
                                    </MapContainer>
                                </div>
                            </div>
                            <div className="mt-5 sm:mt-6">
                                <button type="button" className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none sm:text-sm" onClick={() => setShowMapModal(false)}>
                                    {t('close')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <ComplaintDetailModal
                isOpen={showDetailModal}
                onClose={() => setShowDetailModal(false)}
                complaintId={selectedComplaintId}
            />
        </div >
    );
};

export default AllComplaints;
