import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import api from '../../api/axios';
import { showSuccess, showError } from '../../utils/toast';
import { useTranslation } from 'react-i18next';

const PrabhagManagement = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [prabhags, setPrabhags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        description: ''
    });
    const [createLoading, setCreateLoading] = useState(false);

    useEffect(() => {
        fetchPrabhags();
    }, []);

    const fetchPrabhags = async () => {
        try {
            const response = await api.get('/api/master/prabhags');
            setPrabhags(response.data.data);
        } catch (err) {
            console.error("Failed to fetch prabhags", err);
            showError(`${t('failed_to_fetch_prabhags')}: ` + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCreatePrabhag = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            await api.post('/api/master/prabhags', formData);
            setShowCreateModal(false);
            setFormData({
                name: '',
                code: '',
                description: ''
            });
            showSuccess(t('prabhag_created_success'));
            fetchPrabhags();
        } catch (err) {
            console.error("Failed to create prabhag", err);
            showError(err.response?.data?.message || t('failed_to_create_prabhag'));
        } finally {
            setCreateLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <button
                onClick={() => navigate('/super-admin/dashboard')}
                className="mb-6 flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                {t('back_to_dashboard')}
            </button>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">{t('prabhag_management')}</h1>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                    {t('add_new_prabhag')}
                </button>
            </div>

            {/* Prabhags Table */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('name')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('description')}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan="2" className="px-6 py-4 text-center">{t('loading')}</td></tr>
                        ) : prabhags.length === 0 ? (
                            <tr><td colSpan="2" className="px-6 py-4 text-center">{t('no_prabhags_found')}</td></tr>
                        ) : (
                            prabhags.map(prabhag => (
                                <tr key={prabhag.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{prabhag.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{prabhag.description}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Prabhag Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">{t('add_new_prabhag')}</h2>
                        <form onSubmit={handleCreatePrabhag}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('name')}</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                        placeholder="e.g., North Zone"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('code')}</label>
                                    <input
                                        type="text"
                                        name="code"
                                        value={formData.code}
                                        onChange={handleInputChange}
                                        required
                                        maxLength="10"
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                        placeholder="e.g., NZ or NORTH"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('description')}</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                        rows="3"
                                        placeholder="Brief description of the area"
                                    ></textarea>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end space-x-3">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">{t('cancel')}</button>
                                <button type="submit" disabled={createLoading} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
                                    {createLoading ? t('creating') : t('create_prabhag')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PrabhagManagement;
