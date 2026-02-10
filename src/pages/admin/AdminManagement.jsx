import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import api from '../../api/axios';
import { showSuccess, showError } from '../../utils/toast';

const AdminManagement = () => {
    const navigate = useNavigate();
    const [admins, setAdmins] = useState([]);
    const [prabhags, setPrabhags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [selectedAdminId, setSelectedAdminId] = useState(null);
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        mobileNumber: '',
        password: '',
        address: '',
        pinCode: '',
        prabhagId: ''
    });
    const [createLoading, setCreateLoading] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchAdmins();
        fetchPrabhags();
    }, []);

    const fetchAdmins = async () => {
        try {
            const response = await api.get('/api/super-admin/admins');
            setAdmins(response.data.data);
        } catch (err) {
            console.error("Failed to fetch admins", err);
            showError("Failed to fetch admins");
        } finally {
            setLoading(false);
        }
    };

    const fetchPrabhags = async () => {
        try {
            const response = await api.get('/api/master/prabhags');
            setPrabhags(response.data.data);
        } catch (err) {
            console.error("Failed to fetch prabhags", err);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            await api.post('/api/super-admin/admins', formData);
            setShowCreateModal(false);
            setFormData({
                fullName: '',
                email: '',
                mobileNumber: '',
                password: '',
                address: '',
                pinCode: '',
                prabhagId: ''
            });
            showSuccess("Admin created successfully");
            fetchAdmins();
        } catch (err) {
            console.error("Failed to create admin", err);
            showError(err.response?.data?.message || 'Failed to create admin');
        } finally {
            setCreateLoading(false);
        }
    };

    const openUploadModal = (adminId) => {
        setSelectedAdminId(adminId);
        setShowUploadModal(true);
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!fileInputRef.current.files[0]) {
            showError('Please select a file');
            return;
        }

        const formData = new FormData();
        formData.append('file', fileInputRef.current.files[0]);

        setCreateLoading(true);
        try {
            await api.post(`/api/super-admin/admins/${selectedAdminId}/poster`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setShowUploadModal(false);
            showSuccess("Poster uploaded successfully");
            fetchAdmins();
        } catch (err) {
            console.error("Failed to upload poster", err);
            showError(err.response?.data?.message || 'Failed to upload poster');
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
                Back to Dashboard
            </button>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Admin Management</h1>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                    Create New Admin
                </button>
            </div>

            {/* Admins Table */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobile</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prabhag</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan="5" className="px-6 py-4 text-center">Loading...</td></tr>
                        ) : admins.length === 0 ? (
                            <tr><td colSpan="5" className="px-6 py-4 text-center">No admins found</td></tr>
                        ) : (
                            admins.map(admin => (
                                <tr key={admin.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{admin.fullName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{admin.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{admin.mobileNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {admin.prabhag ? admin.prabhag.name : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button
                                            onClick={() => openUploadModal(admin.id)}
                                            className="text-indigo-600 hover:text-indigo-900 mr-4"
                                        >
                                            Upload Poster
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Admin Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Create New Admin</h2>
                        <form onSubmit={handleCreateAdmin}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                    <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Email</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
                                    <input type="text" name="mobileNumber" value={formData.mobileNumber} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Password</label>
                                    <input type="password" name="password" value={formData.password} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Address</label>
                                    <textarea name="address" value={formData.address} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" rows="2"></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Pin Code</label>
                                    <input type="text" name="pinCode" value={formData.pinCode} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Prabhag</label>
                                    <select name="prabhagId" value={formData.prabhagId} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                                        <option value="">Select Prabhag</option>
                                        {prabhags.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end space-x-3">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">Cancel</button>
                                <button type="submit" disabled={createLoading} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
                                    {createLoading ? 'Creating...' : 'Create Admin'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Upload Poster Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Upload Poster</h2>
                        <form onSubmit={handleFileUpload}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Select Image</label>
                                <input type="file" ref={fileInputRef} accept="image/*" className="mt-1 block w-full" />
                            </div>
                            <div className="mt-6 flex justify-end space-x-3">
                                <button type="button" onClick={() => setShowUploadModal(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">Cancel</button>
                                <button type="submit" disabled={createLoading} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50">
                                    {createLoading ? 'Uploading...' : 'Upload'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminManagement;
