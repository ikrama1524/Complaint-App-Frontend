import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../../api/axios';
import { toast } from 'react-toastify';
import { PhotoIcon } from '@heroicons/react/24/outline';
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

const center = [18.5204, 73.8567]; // Default to Pune

const LocationMarker = ({ position, setPosition, setAddress, setValue }) => {
    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            setPosition([lat, lng]);
            setValue('latitude', lat);
            setValue('longitude', lng);
            reverseGeocode(lat, lng, setAddress, setValue);
        },
    });

    return position === null ? null : (
        <Marker position={position} />
    );
};

const reverseGeocode = async (lat, lng, setAddress, setValue) => {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
        const data = await response.json();
        if (data && data.display_name) {
            setAddress(data.display_name);
            setValue('address', data.display_name);
        }
    } catch (error) {
        console.error("Reverse geocoding failed", error);
    }
};

const CreateComplaint = () => {
    const { t } = useTranslation();
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [address, setAddress] = useState('');
    const [images, setImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors }, setValue } = useForm();

    useEffect(() => {
        // Cleanup previews to avoid memory leaks
        return () => {
            imagePreviews.forEach(url => URL.revokeObjectURL(url));
        };
    }, [imagePreviews]);

    useEffect(() => {
        // Try to get user's current location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setSelectedLocation([latitude, longitude]);
                    setValue('latitude', latitude);
                    setValue('longitude', longitude);
                    reverseGeocode(latitude, longitude, setAddress, setValue);
                },
                () => {
                    console.log("Geolocation permission denied or error. Using default center.");
                }
            );
        }
    }, [setValue]);

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 3) {
            toast.error(t('max_images_error') || 'You can only upload up to 3 images');
            return;
        }

        // Cleanup old previews
        imagePreviews.forEach(url => URL.revokeObjectURL(url));

        const newPreviews = files.map(file => URL.createObjectURL(file));
        setImagePreviews(newPreviews);
        setImages(files);
    };

    const removeImage = (index) => {
        const newImages = [...images];
        const newPreviews = [...imagePreviews];

        URL.revokeObjectURL(newPreviews[index]);
        newImages.splice(index, 1);
        newPreviews.splice(index, 1);

        setImages(newImages);
        setImagePreviews(newPreviews);

        // Update file input if all images removed
        if (newImages.length === 0 && fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const onSubmit = async (data) => {
        if (!selectedLocation) {
            toast.error(t('location_required_error') || 'Please select a location on the map');
            return;
        }

        setIsSubmitting(true);
        // Using a promise toast or simple toast is cleaner than manual loading/update
        // Given the requirement for a specific look, let's use standard toast.success

        try {
            const formData = new FormData();

            // Construct the complaint object matching backend DTO
            const complaintData = {
                title: data.title,
                complaintType: data.type, // Enum value
                description: data.description,
                latitude: selectedLocation[0],
                longitude: selectedLocation[1],
                locationText: data.address // 'address' field maps to 'locationText' in backend
            };

            // Append 'complaint' part as JSON
            formData.append('complaint', new Blob([JSON.stringify(complaintData)], {
                type: 'application/json'
            }));

            // Append images as 'files' part
            images.forEach((image) => {
                formData.append('files', image);
            });

            const response = await api.post('/citizen/complaints/create', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            // Handle success based on either 'success' property or status codes
            if (response.data.success || response.status === 200 || response.status === 201) {
                // Use API message as requested
                const successMessage = response.data.message || t('complaint_submitted_success') || 'Complaint created successfully!';

                // Use colored theme to match the user's screenshot
                toast.success(successMessage, {
                    theme: "colored",
                    autoClose: 3000
                });

                // Navigate after short delay
                setTimeout(() => {
                    navigate('/citizen/dashboard');
                }, 1000);
            } else {
                toast.error(t('failed_to_submit_complaint'), { theme: "colored" });
            }
        } catch (error) {
            console.error('Error creating complaint:', error);
            const errorMessage = error.response?.data?.message || t('failed_to_submit_complaint');
            toast.error(errorMessage, { theme: "colored" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('report_civic_issue')}</h1>
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {/* Title */}
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700">{t('title')}</label>
                            <input
                                type="text"
                                id="title"
                                {...register("title", { required: t('title_required') })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder={t('enter_title')}
                            />
                            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
                        </div>

                        {/* Complaint Type */}
                        <div>
                            <label htmlFor="type" className="block text-sm font-medium text-gray-700">{t('complaint_type')}</label>
                            <select
                                id="type"
                                {...register("type", { required: t('select_type') })}
                                className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            >
                                <option value="">{t('select_type')}</option>
                                <option value="ROAD_DAMAGE">{t('complaint_type_road_damage')}</option>
                                <option value="STREET_LIGHT">{t('complaint_type_street_light')}</option>
                                <option value="GARBAGE_COLLECTION">{t('complaint_type_garbage_collection')}</option>
                                <option value="WATER_SUPPLY">{t('complaint_type_water_supply')}</option>
                                <option value="DRAINAGE">{t('complaint_type_drainage')}</option>
                                <option value="ILLEGAL_CONSTRUCTION">{t('complaint_type_illegal_construction')}</option>
                                <option value="NOISE_POLLUTION">{t('complaint_type_noise_pollution')}</option>
                                <option value="PUBLIC_PROPERTY_DAMAGE">{t('complaint_type_public_property_damage')}</option>
                                <option value="OTHER">{t('complaint_type_other')}</option>
                            </select>
                            {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>}
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">{t('description')}</label>
                            <textarea
                                id="description"
                                rows={4}
                                {...register("description", { required: t('description_required') || "Description is required" })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder={t('enter_description') || "Describe the issue in detail..."}
                            />
                            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
                        </div>

                        {/* Map for Location */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">{t('location_map_instruction')}</label>
                            <p className="text-sm text-gray-500 mb-2">{t('map_tap_instruction')}</p>
                            <div className="h-96 w-full rounded-md border border-gray-300 overflow-hidden z-0">
                                <MapContainer
                                    center={center}
                                    zoom={13}
                                    style={{ height: '100%', width: '100%' }}
                                >
                                    <TileLayer
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    />
                                    <LocationMarker
                                        position={selectedLocation}
                                        setPosition={setSelectedLocation}
                                        setAddress={setAddress}
                                        setValue={setValue}
                                    />
                                </MapContainer>
                            </div>
                            <input type="hidden" {...register("latitude", { required: true })} />
                            <input type="hidden" {...register("longitude", { required: true })} />
                            {errors.latitude && <p className="mt-1 text-sm text-red-600">{t('location_required_error') || "Location is required"}</p>}
                        </div>

                        {/* Address Text Field */}
                        <div>
                            <label htmlFor="address" className="block text-sm font-medium text-gray-700">{t('address_location_details')}</label>
                            <input
                                type="text"
                                id="address"
                                {...register("address", { required: t('address_required') || "Address is required" })}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder={t('address_placeholder') || "Nearby landmark or street name"}
                            />
                            {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>}
                        </div>

                        {/* Image Upload */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">{t('upload_images_optional')}</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                <div className="space-y-1 text-center">
                                    <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
                                    <div className="flex text-sm text-gray-600">
                                        <label
                                            htmlFor="file-upload"
                                            className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                                        >
                                            <span>{t('upload_file')}</span>
                                            <input
                                                id="file-upload"
                                                name="file-upload"
                                                type="file"
                                                className="sr-only"
                                                multiple
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                ref={fileInputRef}
                                            />
                                        </label>
                                        <p className="pl-1">{t('drag_and_drop')}</p>
                                    </div>
                                    <p className="text-xs text-gray-500">{t('image_format_hint')}</p>
                                </div>
                            </div>
                            {/* Image Preview Grid */}
                            {imagePreviews.length > 0 && (
                                <div className="mt-4 grid grid-cols-3 gap-4">
                                    {imagePreviews.map((url, index) => (
                                        <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 shadow-sm transition-all hover:shadow-md">
                                            <img
                                                src={url}
                                                alt={`Preview ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors focus:outline-none"
                                                title={t('remove_image')}
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end space-x-3">
                            <button
                                type="button"
                                onClick={() => navigate('/citizen/dashboard')}
                                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                {t('cancel')}
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {isSubmitting ? t('submitting') : t('submit_complaint')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateComplaint;
