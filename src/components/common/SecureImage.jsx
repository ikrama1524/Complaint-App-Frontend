import { useState, useEffect } from 'react';
import api from '../../api/axios';

const SecureImage = ({ src, alt, className }) => {
    const [imageSrc, setImageSrc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let isMounted = true;
        let objectUrl = null;

        const fetchImage = async () => {
            if (!src) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                // Extract the relative path if it's a full URL, or use as is
                // The backend currently returns full URL: http://localhost:8080/complaints/attachments/{id}
                // We need to route this through our axios instance which might have a different baseURL

                // Flexible parsing: 
                // If src starts with http, we might need to be careful about which axios instance we use.
                // But our api instance has the auth interceptor.

                // Strategy: Use the api instance. 
                // If the src is a full URL matching our backend, extract the path.
                let fetchUrl = src;
                const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

                // If the provided src includes the default backend base, strip it to use the axios configured base
                // However, ComplaintService returns `baseUrl + "/complaints/attachments/"`
                // If baseUrl is http://localhost:8080 and context path is /api, 
                // the service might be returning http://localhost:8080/complaints/attachments/ID 
                // formatted incorrectly if it misses /api. 

                // Let's assume for a moment we blindly try to fetch the URL.
                // Since 'api' instance has baseURL configured, we should ideally pass a relative path.

                // Quick hack: Just try fetching with the `api` instance. 
                // If `src` is absolute, axios might override baseURL or behave specifically.
                // Safer: manual fetch with headers.

                const token = localStorage.getItem('token');
                const response = await fetch(src, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error('Failed to load image');
                }

                const blob = await response.blob();
                objectUrl = URL.createObjectURL(blob);

                if (isMounted) {
                    setImageSrc(objectUrl);
                    setLoading(false);
                }
            } catch (err) {
                console.error("Error loading secure image:", err);
                if (isMounted) {
                    setError(true);
                    setLoading(false);
                }
            }
        };

        fetchImage();

        return () => {
            isMounted = false;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [src]);

    if (loading) {
        return (
            <div className={`flex items-center justify-center bg-gray-100 ${className}`}>
                <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error || !imageSrc) {
        return (
            <div className={`flex items-center justify-center bg-gray-100 text-gray-400 ${className}`}>
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            </div>
        );
    }

    return <img src={imageSrc} alt={alt} className={className} />;
};

export default SecureImage;
