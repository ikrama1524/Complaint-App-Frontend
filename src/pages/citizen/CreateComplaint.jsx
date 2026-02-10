import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { showSuccess, showError } from '../../utils/toast';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

// Fix for default Leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl,
    iconUrl,
    shadowUrl,
});

const COMPLAINT_TYPES = [
    { value: 'ROAD_DAMAGE', label: 'Road Damage' },
    { value: 'STREET_LIGHT', label: 'Street Light Issue' },
    { value: 'GARBAGE_COLLECTION', label: 'Garbage Collection' },
    { value: 'WATER_SUPPLY', label: 'Water Supply' },
    { value: 'DRAINAGE', label: 'Drainage Problem' },
    { value: 'ILLEGAL_CONSTRUCTION', label: 'Illegal Construction' },
    { value: 'NOISE_POLLUTION', label: 'Noise Pollution' },
    { value: 'PUBLIC_PROPERTY_DAMAGE', label: 'Public Property Damage' },
    { value: 'OTHER', label: 'Other' }
];

const LocationMarker = ({ position, onLocationSelect }) => {
    useMapEvents({
        click(e) {
            onLocationSelect(e.latlng);
        },
    });

    return position === null ? null : (
        <Marker position={position}></Marker>
    );
}

const CreateComplaint = () => {
    const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm();
    const [loading, setLoading] = useState(false);
    const [mapPosition, setMapPosition] = useState(null); // { lat, lng }
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previews, setPreviews] = useState([]);
    const navigate = useNavigate();

    // Pune default center
    const defaultCenter = [18.5204, 73.8567];

    const handleLocationSelect = async (latlng) => {
        setMapPosition(latlng);
        setValue('latitude', latlng.lat);
        setValue('longitude', latlng.lng);

        // Reverse Geocoding
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}`);
            const data = await response.json();
            if (data && data.display_name) {
                setValue('address', data.display_name);
            }
        } catch (error) {
            console.error("Geocoding failed", error);
            // Fallback: manually enter address
        }
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setSelectedFiles(files);

        // create previews
        const newPreviews = files.map(file => URL.createObjectURL(file));
        setPreviews(newPreviews);
    };

    const onSubmit = async (data) => {
        if (!mapPosition) {
            showError('Please select a location on the map.');
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();

            const complaintData = {
                title: data.title,
                description: data.description,
                complaintType: data.complaintType,
                latitude: data.latitude,
                longitude: data.longitude,
                locationText: data.address // Mapping address field to locationText
            };

            // Append the JSON part as a blob with content type application/json
            formData.append('complaint', new Blob([JSON.stringify(complaintData)], {
                type: 'application/json'
            }));


            // Append files
            selectedFiles.forEach((file) => {
                formData.append('files', file);
            });

            await api.post('/citizen/complaints/create', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            showSuccess('Complaint submitted successfully!');
            navigate('/citizen/dashboard');
        } catch (err) {
            console.error("Failed to create complaint", err);
            showError(err.response?.data?.message || 'Failed to submit complaint. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Report a Civic Issue</h1>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

                        {/* Title */}
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
                            <input
                                type="text"
                                id="title"
                                {...register("title", { required: "Title is required" })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder="e.g., Pothole on Main St"
                            />
                            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
                        </div>

                        {/* Complaint Type */}
                        <div>
                            <label htmlFor="complaintType" className="block text-sm font-medium text-gray-700">Complaint Type</label>
                            <select
                                id="complaintType"
                                {...register("complaintType", { required: "Please select a complaint type" })}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                            >
                                <option value="">Select a type</option>
                                {COMPLAINT_TYPES.map(type => (
                                    <option key={type.value} value={type.value}>{type.label}</option>
                                ))}
                            </select>
                            {errors.complaintType && <p className="mt-1 text-sm text-red-600">{errors.complaintType.message}</p>}
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                            <textarea
                                id="description"
                                rows={3}
                                {...register("description", { required: "Description is required" })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder="Describe the issue in detail..."
                            />
                            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
                        </div>

                        {/* Map Picker */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Location (Click on map to select)</label>
                            <div className="h-64 w-full rounded-md overflow-hidden border border-gray-300">
                                <MapContainer center={defaultCenter} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                                    <TileLayer
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />
                                    <LocationMarker onLocationSelect={handleLocationSelect} position={mapPosition} />
                                </MapContainer>
                            </div>
                            {/* Hidden inputs to store lat/lng for form submission */}
                            <input type="hidden" {...register("latitude", { required: true })} />
                            <input type="hidden" {...register("longitude", { required: true })} />

                            {!mapPosition && <p className="mt-1 text-sm text-gray-500">Tap on the map to pinpoint the exact location.</p>}
                        </div>

                        {/* Address (Auto-filled but editable) */}
                        <div>
                            <label htmlFor="address" className="block text-sm font-medium text-gray-700">Address / Location Details</label>
                            <input
                                type="text"
                                id="address"
                                {...register("address", { required: "Address is required" })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder="Nearby landmark or street name"
                            />
                            {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>}
                        </div>

                        {/* Image Upload */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Upload Images (Optional)</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                <div className="space-y-1 text-center">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    <div className="flex text-sm text-gray-600">
                                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                                            <span>Upload a file</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple accept="image/*" onChange={handleFileChange} />
                                        </label>
                                        <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                                </div>
                            </div>

                            {/* Previews */}
                            {previews.length > 0 && (
                                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                                    {previews.map((src, idx) => (
                                        <div key={idx} className="relative aspect-w-1 aspect-h-1">
                                            <img src={src} alt={`Preview ${idx}`} className="object-cover rounded-md shadow-sm w-full h-24" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="pt-5">
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => navigate('/citizen/dashboard')}
                                    className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white ${loading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
                                >
                                    {loading ? 'Submitting...' : 'Submit Complaint'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateComplaint;
