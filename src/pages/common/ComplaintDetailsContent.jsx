import { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import SecureImage from '../../components/common/SecureImage';
import { ROLES, COMPLAINT_STATUS } from '../../utils/constants';
import {
    MapPinIcon,
    CalendarIcon,
    UserIcon,
    PhoneIcon,
    EnvelopeIcon,
    HomeIcon,
    PhotoIcon
} from '@heroicons/react/24/outline';
import { clsx } from 'clsx';
import { Dialog } from '@headlessui/react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';

// Fix for Leaflet marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const ComplaintDetailsContent = ({ complaint, onStatusUpdate, isStatusUpdating, readOnly = false }) => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [selectedImage, setSelectedImage] = useState(null);

    const isCitizen = user.role === ROLES.CITIZEN;
    const canUpdateStatus = !readOnly && [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user.role);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content - Left Col */}
            <div className="lg:col-span-2 space-y-6">
                {/* Complaint Card */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h1 className="text-xl font-bold text-gray-900">
                            {t('complaint')} #{complaint.complaintNumber}
                        </h1>
                        <span className={clsx(
                            "px-3 py-1 rounded-full text-sm font-medium",
                            complaint.status === 'PENDING' ? "bg-yellow-100 text-yellow-800" :
                                complaint.status === 'IN_PROGRESS' ? "bg-blue-100 text-blue-800" :
                                    "bg-green-100 text-green-800"
                        )}>
                            {t(complaint.status.toLowerCase())}
                        </span>
                    </div>
                    <div className="p-6 space-y-6">
                        <div>
                            <h2 className="text-lg font-medium text-gray-900 mb-2">{complaint.title}</h2>
                            <p className="text-gray-600 whitespace-pre-wrap">{complaint.description}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500">
                            <div className="flex items-center">
                                <MapPinIcon className="h-5 w-5 mr-2 flex-shrink-0" />
                                <span>{complaint.complaintType}</span>
                            </div>
                            <div className="flex items-center">
                                <CalendarIcon className="h-5 w-5 mr-2 flex-shrink-0" />
                                <span>{new Date(complaint.createdAt).toLocaleString()}</span>
                            </div>
                        </div>

                        {/* Attachments */}
                        {((complaint.imageUrls && complaint.imageUrls.length > 0) || (complaint.attachments && complaint.attachments.length > 0)) && (
                            <div>
                                <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                                    <PhotoIcon className="h-5 w-5 mr-2" />
                                    {t('attached_images')}
                                </h3>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                    {/* Handle imageUrls format (array of strings) */}
                                    {complaint.imageUrls && complaint.imageUrls.map((url, index) => (
                                        <div
                                            key={index}
                                            className="aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition"
                                            onClick={() => setSelectedImage(url)}
                                        >
                                            <SecureImage
                                                src={url}
                                                alt="Complaint attachment"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ))}
                                    {/* Handle attachments format (array of objects with url property) */}
                                    {complaint.attachments && complaint.attachments.map((attachment) => (
                                        <div
                                            key={attachment.id}
                                            className="aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition"
                                            onClick={() => setSelectedImage(attachment.url)}
                                        >
                                            <SecureImage
                                                src={attachment.url}
                                                alt="Complaint attachment"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Location Card */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900">{t('location_details')}</h3>
                    </div>
                    <div className="p-6">
                        <div className="bg-gray-50 p-4 rounded-md mb-4 text-sm text-gray-700">
                            <span className="font-semibold block mb-1">{t('address_landmark')}:</span>
                            {complaint.location?.locationText || "No location text provided"}
                        </div>
                        <div className="bg-gray-100 h-64 rounded-lg overflow-hidden z-0">
                            {complaint.location?.latitude && complaint.location?.longitude ? (
                                <MapContainer
                                    center={[complaint.location.latitude, complaint.location.longitude]}
                                    zoom={15}
                                    style={{ height: '100%', width: '100%' }}
                                    scrollWheelZoom={false}
                                >
                                    <TileLayer
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    />
                                    <Marker position={[complaint.location.latitude, complaint.location.longitude]}>
                                        <Popup>
                                            {complaint.location.locationText}
                                        </Popup>
                                    </Marker>
                                </MapContainer>
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    {t('location_coordinates_not_available')}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Sidebar - Right Col */}
            <div className="space-y-6">
                {/* Status Update (Admin Only) */}
                {canUpdateStatus && (
                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-blue-50">
                            <h3 className="text-lg font-medium text-blue-900">{t('actions')}</h3>
                        </div>
                        <div className="p-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('update_status')}
                            </label>
                            <select
                                value={complaint.status}
                                onChange={(e) => onStatusUpdate && onStatusUpdate(e.target.value)}
                                disabled={isStatusUpdating}
                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                            >
                                {Object.keys(COMPLAINT_STATUS).map(status => (
                                    <option key={status} value={status}>{t(status.toLowerCase())}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}

                {/* Raised By Info */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900">{t('raised_by_info')}</h3>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="flex items-start">
                            <UserIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-gray-900">{complaint.raisedBy?.fullName}</p>
                                <p className="text-xs text-gray-500">{t('citizen_info')}</p>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <PhoneIcon className="h-5 w-5 text-gray-400 mr-3" />
                            <span className="text-sm text-gray-600">{complaint.raisedBy?.mobileNumber}</span>
                        </div>
                        <div className="flex items-center">
                            <EnvelopeIcon className="h-5 w-5 text-gray-400 mr-3" />
                            <span className="text-sm text-gray-600">{complaint.raisedBy?.email}</span>
                        </div>
                        <div className="flex items-start">
                            <HomeIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                            <div className="text-sm text-gray-600">
                                <p>{complaint.raisedBy?.address}</p>
                                <p>PIN: {complaint.raisedBy?.pinCode}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Administrative Info */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900">{t('corporator_info')}</h3>
                    </div>
                    <div className="p-6 space-y-3">
                        <div>
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t('citizens_prabhag')}</span>
                            <p className="mt-1 text-sm text-gray-900">{complaint.raisedBy?.prabhagName || "N/A"}</p>
                        </div>
                        <div>
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t('assigned_prabhag')}</span>
                            <p className="mt-1 text-sm text-gray-900">{complaint.adminInfo?.prabhagName || t('unassigned')}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Image Modal */}
            <Dialog
                open={!!selectedImage}
                onClose={() => setSelectedImage(null)}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-black/70" aria-hidden="true" />

                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <Dialog.Panel className="mx-auto max-w-4xl w-full bg-transparent rounded-lg overflow-hidden shadow-xl">
                        {selectedImage && (
                            <SecureImage
                                src={selectedImage}
                                alt="Full size preview"
                                className="w-full h-auto max-h-[90vh] object-contain"
                            />
                        )}
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute top-4 right-4 text-white hover:text-gray-300"
                        >
                            <span className="sr-only">Close</span>
                            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </Dialog.Panel>
                </div>
            </Dialog>
        </div>
    );
};

export default ComplaintDetailsContent;
