
import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Reusable Pagination Component
 * 
 * Props:
 * - currentPage: number (1-based index)
 * - totalPages: number
 * - onPageChange: function(page)
 */
const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    const { t } = useTranslation();

    // If there's only one page or less, don't render anything
    if (totalPages <= 1) return null;

    // Helper to generate page numbers
    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5; // Adjust based on preference

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            // Logic to show a sliding window of pages
            let startPage = Math.max(1, currentPage - 2);
            let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

            if (endPage - startPage < maxVisiblePages - 1) {
                startPage = Math.max(1, endPage - maxVisiblePages + 1);
            }

            for (let i = startPage; i <= endPage; i++) {
                pages.push(i);
            }
        }
        return pages;
    };

    return (
        <div className="flex items-center justify-between bg-white/90 backdrop-blur-sm px-6 py-4 rounded-xl shadow-lg border border-gray-100 mt-8 transition-all duration-300 hover:shadow-xl">
            {/* Mobile View: Simple Previous/Next */}
            <div className="flex flex-1 justify-between sm:hidden">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`relative inline-flex items-center rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-indigo-600 transition-colors shadow-sm ${currentPage === 1 ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`}
                >
                    {t('previous')}
                </button>
                <span className="flex items-center text-sm font-medium text-gray-700">
                    {t('showing_page_of', { page: currentPage, totalPages: totalPages })}
                </span>
                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`relative ml-3 inline-flex items-center rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-indigo-600 transition-colors shadow-sm ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`}
                >
                    {t('next')}
                </button>
            </div>

            {/* Desktop View: Full Pagination */}
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm text-gray-600 font-medium">
                        {t('showing_page_of', { page: <span className="font-bold text-gray-900">{currentPage}</span>, totalPages: <span className="font-bold text-gray-900">{totalPages}</span> })}
                    </p>
                </div>
                <div>
                    <nav className="isolate inline-flex items-center gap-2" aria-label="Pagination">
                        {/* Previous Button */}
                        <button
                            onClick={() => onPageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`relative inline-flex items-center justify-center rounded-lg w-10 h-10 text-gray-500 border border-gray-200 bg-white hover:bg-gray-50 hover:text-indigo-600 hover:border-indigo-200 transition-all duration-200 focus:z-20 focus:outline-offset-0 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'shadow-sm'}`}
                        >
                            <span className="sr-only">Previous</span>
                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                            </svg>
                        </button>

                        {/* Page Numbers */}
                        {getPageNumbers().map((page) => (
                            <button
                                key={page}
                                onClick={() => onPageChange(page)}
                                aria-current={page === currentPage ? 'page' : undefined}
                                className={`relative inline-flex items-center justify-center rounded-lg w-10 h-10 text-sm font-semibold transition-all duration-200 focus:z-20 focus:outline-offset-0 ${page === currentPage
                                    ? 'z-10 bg-indigo-600 text-white shadow-md shadow-indigo-200 scale-105'
                                    : 'text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 hover:text-indigo-600 hover:border-indigo-200 shadow-sm'
                                    }`}
                            >
                                {page}
                            </button>
                        ))}

                        {/* Next Button */}
                        <button
                            onClick={() => onPageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`relative inline-flex items-center justify-center rounded-lg w-10 h-10 text-gray-500 border border-gray-200 bg-white hover:bg-gray-50 hover:text-indigo-600 hover:border-indigo-200 transition-all duration-200 focus:z-20 focus:outline-offset-0 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'shadow-sm'}`}
                        >
                            <span className="sr-only">Next</span>
                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </nav>
                </div>
            </div>
        </div>
    );
};

export default Pagination;
