import React, { useState, useEffect } from 'react';

const SearchAndFilterBar = ({ onFilterChange, initialFilters = {} }) => {
    // Local state for controlled inputs
    const [search, setSearch] = useState(initialFilters.search || '');
    const [status, setStatus] = useState(initialFilters.status || '');
    const [complaintType, setComplaintType] = useState(initialFilters.complaintType || '');
    const [pinCode, setPinCode] = useState(initialFilters.pinCode || '');

    // Sync with initialFilters if they change externally
    useEffect(() => {
        if (initialFilters.search !== undefined) setSearch(initialFilters.search);
        if (initialFilters.status !== undefined) setStatus(initialFilters.status);
        if (initialFilters.complaintType !== undefined) setComplaintType(initialFilters.complaintType);
        if (initialFilters.pinCode !== undefined) setPinCode(initialFilters.pinCode);
    }, [initialFilters]);

    // Debounce logic for search input
    useEffect(() => {
        const handler = setTimeout(() => {
            handleFilterEmit();
        }, 500); // 500ms debounce

        return () => {
            clearTimeout(handler);
        };
    }, [search, status, complaintType, pinCode]); // Re-run when any filter changes

    // Helper to emit filters safely
    const handleFilterEmit = () => {
        if (onFilterChange) {
            onFilterChange({
                search: search || null,
                status: status || null,
                complaintType: complaintType || null,
                pinCode: pinCode || null
            });
        }
    };

    // Handler for clearing all filters
    const handleClear = () => {
        setSearch('');
        setStatus('');
        setComplaintType('');
        setPinCode('');
        // Notify parent immediately
        if (onFilterChange) {
            onFilterChange({
                search: '',
                status: '',
                complaintType: '',
                pinCode: ''
            });
        }
    };

    return (
        <div className="bg-white/90 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-gray-100 mb-8 transition-all duration-300 hover:shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-end">
                {/* Search Input */}
                <div className="lg:col-span-2 space-y-2">
                    <label htmlFor="search" className="block text-sm font-semibold text-gray-700">
                        Search Complaints
                    </label>
                    <div className="relative group">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 transition-colors group-focus-within:text-indigo-500 text-gray-400">
                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            name="search"
                            id="search"
                            className="block w-full rounded-lg border-gray-200 bg-gray-50 py-2.5 pl-10 text-gray-900 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 ease-in-out sm:text-sm sm:leading-6 shadow-sm hover:bg-gray-100"
                            placeholder="Search by title or description..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Status Dropdown */}
                <div className="space-y-2">
                    <label htmlFor="status" className="block text-sm font-semibold text-gray-700">
                        Status
                    </label>
                    <div className="relative">
                        <select
                            id="status"
                            name="status"
                            className="block w-full rounded-lg border-gray-200 bg-gray-50 py-2.5 text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 sm:text-sm sm:leading-6 shadow-sm hover:bg-gray-100 cursor-pointer appearance-none px-3"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="">All Statuses</option>
                            <option value="PENDING">Pending</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="RESOLVED">Resolved</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>

                {/* Complaint Type Dropdown */}
                <div className="space-y-2">
                    <label htmlFor="complaintType" className="block text-sm font-semibold text-gray-700">
                        Type
                    </label>
                    <div className="relative">
                        <select
                            id="complaintType"
                            name="complaintType"
                            className="block w-full rounded-lg border-gray-200 bg-gray-50 py-2.5 text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 sm:text-sm sm:leading-6 shadow-sm hover:bg-gray-100 cursor-pointer appearance-none px-3"
                            value={complaintType}
                            onChange={(e) => setComplaintType(e.target.value)}
                        >
                            <option value="">All Types</option>
                            <option value="NOISE">Noise</option>
                            <option value="GARBAGE">Garbage</option>
                            <option value="STREET_LIGHT">Street Light</option>
                            <option value="WATER_LEAKAGE">Water Leakage</option>
                            <option value="POTHOLE">Pothole</option>
                            <option value="OTHER">Other</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>

                {/* Pin Code Input */}
                <div className="space-y-2">
                    <label htmlFor="pinCode" className="block text-sm font-semibold text-gray-700">
                        Location Pin
                    </label>
                    <input
                        type="text"
                        name="pinCode"
                        id="pinCode"
                        className="block w-full rounded-lg border-gray-200 bg-gray-50 py-2.5 text-gray-900 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 sm:text-sm sm:leading-6 shadow-sm hover:bg-gray-100"
                        placeholder="e.g. 411001"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                    />
                </div>

                {/* Clear Button */}
                <div className="pb-0.5">
                    <button
                        type="button"
                        onClick={handleClear}
                        className="w-full inline-flex justify-center items-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 hover:text-indigo-600 hover:ring-indigo-200 transition-all duration-200 active:scale-95 active:shadow-inner"
                    >
                        <svg className="mr-2 h-4 w-4 text-gray-400 group-hover:text-indigo-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Clear Filters
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SearchAndFilterBar;
