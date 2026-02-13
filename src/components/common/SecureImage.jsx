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
                // Use the baseURL from our axios instance to ensure consistency
                const backendUrl = api.defaults.baseURL || 'http://localhost:8080/api';

                if (src && !src.startsWith('http')) {
                    // Check if src already starts with /api/ or not, and construct properly
                    // If src is /super-admin/... we might need to prepend /api if backendUrl includes it

                    // Simplest approach: If src is relative, prepend backendUrl.
                    // Remove leading slash from src if backendUrl has trailing slash, or vice versa

                    const cleanBackendUrl = backendUrl.endsWith('/') ? backendUrl.slice(0, -1) : backendUrl;
                    const cleanSrc = src.startsWith('/') ? src : '/' + src;

                    // If cleanSrc starts with /api and backendUrl ends with /api, avoid duplication
                    // But backendUrl usually is .../api.

                    // Let's assume src passed in is just the endpoint path (e.g. /super-admin/admins/...)
                    // But in AdminManagement.jsx we passed FULL URL.

                    // If we pass FULL URL, it should work.
                    // If it failed, maybe it's because of some other issue?

                    // Wait, if the user error log said "No static resource super-admin/admins/..."
                    // It implies the request was missing /api prefix.

                    // If I change AdminManagement to pass `/super-admin/admins/${id}/poster` (relative)
                    // And update this component to prepend `http://localhost:8080/api`
                    // Then it should work.

                    fetchUrl = `${cleanBackendUrl}${cleanSrc}`;
                    console.log(`SecureImage: Resolved relative path '${src}' to '${fetchUrl}' using base '${backendUrl}'`);
                }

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
                const response = await fetch(fetchUrl, {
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
