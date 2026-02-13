import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import SecureImage from '../../components/common/SecureImage';
import api from '../../api/axios';
import { showSuccess, showError } from '../../utils/toast';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-hot-toast';

const AdminManagement = () => {
    const { t } = useTranslation();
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
        prabhagId: '',
        hasPoster: false
    });
    const [createLoading, setCreateLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editAdminId, setEditAdminId] = useState(null);
    const fileInputRef = useRef(null);

    // Corporator State
    const [corporators, setCorporators] = useState([]);
    const [corporatorLoading, setCorporatorLoading] = useState(true);
    const [showCorporatorModal, setShowCorporatorModal] = useState(false);
    const [selectedCorporatorId, setSelectedCorporatorId] = useState(null);
    const [corporatorEmail, setCorporatorEmail] = useState('');
    const [corporatorMobile, setCorporatorMobile] = useState('');
    const [corporatorAddress, setCorporatorAddress] = useState('');
    const [corporatorPinCode, setCorporatorPinCode] = useState('');
    const [corporatorPassword, setCorporatorPassword] = useState('');
    const [confirmCorporatorPassword, setConfirmCorporatorPassword] = useState('');
    const [imagePreview, setImagePreview] = useState(null);
    const corporatorPosterRef = useRef(null);

    useEffect(() => {
        fetchAdmins();
        fetchPrabhags();
        fetchCorporators();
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

    const fetchCorporators = async () => {
        try {
            const response = await api.get('/api/super-admin/corporators');
            setCorporators(response.data.data);
        } catch (err) {
            console.error("Failed to fetch corporators", err);
        } finally {
            setCorporatorLoading(false);
        }
    };

    const openCorporatorModal = (corpId) => {
        const corp = corporators.find(c => c.id === corpId);
        setSelectedCorporatorId(corpId);
        setCorporatorEmail(corp?.email || '');
        setCorporatorMobile(corp?.mobileNumber || '');
        setCorporatorAddress('Corporator Office');
        setCorporatorPinCode('000000');
        setCorporatorPassword('');
        setConfirmCorporatorPassword('');
        setImagePreview(null);
        if (corporatorPosterRef.current) corporatorPosterRef.current.value = '';
        setShowCorporatorModal(true);
    };

    const handleCorporatorImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                showError("File size exceeds 2MB limit");
                e.target.value = ''; // Reset input
                setImagePreview(null);
                return;
            }
            if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                showError("Invalid file type. Only JPEG, PNG, and WebP are allowed");
                e.target.value = ''; // Reset input
                setImagePreview(null);
                return;
            }
            const objectUrl = URL.createObjectURL(file);
            setImagePreview(objectUrl);
        } else {
            setImagePreview(null);
        }
    };

    const handleCreateAdminFromCorporator = async (e) => {
        e.preventDefault();

        if (corporatorPassword.length < 8) {
            showError("Password must be at least 8 characters long");
            return;
        }

        if (corporatorPassword !== confirmCorporatorPassword) {
            showError("Passwords do not match");
            return;
        }

        setCreateLoading(true);
        try {
            const formData = new FormData();
            formData.append('password', corporatorPassword);
            if (corporatorEmail) formData.append('email', corporatorEmail);
            if (corporatorMobile) formData.append('mobileNumber', corporatorMobile);
            if (corporatorAddress) formData.append('address', corporatorAddress);
            if (corporatorPinCode) formData.append('pinCode', corporatorPinCode);
            if (corporatorPosterRef.current?.files[0]) {
                formData.append('posterImage', corporatorPosterRef.current.files[0]);
            }

            await api.post(`/api/super-admin/corporators/${selectedCorporatorId}/create-user`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setShowCorporatorModal(false);
            showSuccess("Corporator account created successfully");
            fetchAdmins();
            fetchCorporators();
        } catch (err) {
            console.error("Failed to create admin from corporator", err);
            showError(err.response?.data?.message || 'Failed to create corporator account');
        } finally {
            setCreateLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setEditAdminId(null);
        setFormData({
            fullName: '',
            email: '',
            mobileNumber: '',
            password: '',
            address: '',
            pinCode: '',
            prabhagId: ''
        });
        setShowCreateModal(true);
    };

    const openEditModal = (admin) => {
        setIsEditing(true);
        setEditAdminId(admin.id);
        setFormData({
            fullName: admin.fullName,
            email: admin.email,
            mobileNumber: admin.mobileNumber,
            password: '', // Password is empty for update (optional)
            address: admin.address || 'Corporator Office',
            pinCode: admin.pinCode || '000000',
            prabhagId: admin.prabhag ? admin.prabhag.id : '',
            hasPoster: admin.hasPoster || false
        });
        setShowCreateModal(true);
    };

    const handleCreateOrUpdateAdmin = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            const payload = {
                ...formData,
                prabhagId: parseInt(formData.prabhagId, 10)
            };

            if (isEditing) {
                if (!payload.password) delete payload.password; // Remove empty password
                await api.put(`/api/super-admin/admins/${editAdminId}`, payload);
                showSuccess("Corporator updated successfully");
            } else {
                await api.post('/api/super-admin/admins', payload);
                showSuccess("Corporator created successfully");
            }

            setShowCreateModal(false);
            fetchAdmins();
        } catch (err) {
            console.error("Failed to save admin", err);
            showError(err.response?.data?.message || 'Failed to save corporator');
        } finally {
            setCreateLoading(false);
        }
    };

    const handleManageCorporatorAdmin = (corp) => {
        if (!corp.prabhagId) {
            showError("Corporator has no Prabhag assigned");
            toast.error(t("corporator_no_prabhag_assigned"));
            return;
        }
        // Find admin with this prabhag
        const admin = admins.find(a => a.prabhag && a.prabhag.id === corp.prabhagId);
        if (admin) {
            openEditModal(admin);
        } else {
            toast.error(t("could_not_find_corporator_account_for_prabhag"));
        }
    };

    const openUploadModal = (adminId) => {
        setSelectedAdminId(adminId);
        setShowUploadModal(true);
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!fileInputRef.current.files[0]) {
            toast.error(t('please_select_a_file'));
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
            toast.success(t("poster_uploaded_successfully"));
            fetchAdmins();
        } catch (err) {
            console.error("Failed to upload poster", err);
            toast.error(err.response?.data?.message || t('failed_to_upload_poster'));
        } finally {
            setCreateLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 pt-24 pb-8">
            <button
                onClick={() => navigate('/super-admin/dashboard')}
                className="mb-6 flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                {t('back_to_dashboard')}
            </button>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">{t('corporator_management')}</h1>
                <button
                    onClick={openCreateModal}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                    {t('create_new_corporator')}
                </button>
            </div>

            {/* Admins Table */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('name')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('email')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('mobile')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('prabhag')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('actions')}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan="5" className="px-6 py-4 text-center">{t('loading')}...</td></tr>
                        ) : admins.length === 0 ? (
                            <tr><td colSpan="5" className="px-6 py-4 text-center">{t('no_corporators_found')}</td></tr>
                        ) : (
                            admins.map(admin => (
                                <tr key={admin.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{admin.fullName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{admin.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{admin.mobileNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {admin.prabhag ? admin.prabhag.name : t('n_a')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button
                                            onClick={() => openEditModal(admin)}
                                            className="text-blue-600 hover:text-blue-900 mr-4"
                                        >
                                            {t('edit')}
                                        </button>
                                        <button
                                            onClick={() => openUploadModal(admin.id)}
                                            className="text-indigo-600 hover:text-indigo-900 mr-4"
                                        >
                                            {t('upload_poster')}
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Admin From Corporator Section */}
            <div className="mt-10 mb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">{t('corporator_account_creation')}</h2>
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('name')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('email')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('mobile')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('prabhag')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('status')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('action')}</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {corporatorLoading ? (
                                <tr><td colSpan="6" className="px-6 py-4 text-center">{t('loading')}...</td></tr>
                            ) : corporators.length === 0 ? (
                                <tr><td colSpan="6" className="px-6 py-4 text-center">{t('no_corporators_found')}</td></tr>
                            ) : (
                                corporators.map(corp => (
                                    <tr key={corp.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{corp.fullName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{corp.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{corp.mobileNumber}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {corp.prabhagName || t('n_a')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {corp.isUserCreated ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    {t('active')}
                                                </span>
                                            ) : (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                                    {t('pending')}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            {corp.isUserCreated ? (
                                                <button
                                                    onClick={() => handleManageCorporatorAdmin(corp)}
                                                    className="text-indigo-600 hover:text-indigo-900 font-bold"
                                                >
                                                    {t('manage_corporator')}
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => openCorporatorModal(corp.id)}
                                                    className="text-blue-600 hover:text-blue-900 font-bold"
                                                >
                                                    {t('create_corporator_account')}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Admin Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">{isEditing ? t('edit_corporator') : t('create_new_corporator')}</h2>
                        <form onSubmit={handleCreateOrUpdateAdmin}>
                            {isEditing && formData.hasPoster && (
                                <div className="mb-4 flex justify-center">
                                    <div className="text-center">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('current_poster')}</label>
                                        <SecureImage
                                            src={`/api/super-admin/admins/${editAdminId}/poster`}
                                            alt={t("corporator_poster")}
                                            className="h-32 w-32 object-cover rounded-full border-2 border-gray-300 mx-auto"
                                        />
                                    </div>
                                </div>
                            )}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('full_name')}</label>
                                    <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('email')}</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('mobile_number')}</label>
                                    <input type="text" name="mobileNumber" value={formData.mobileNumber} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('password')}</label>
                                    <input type="password" name="password" value={formData.password} onChange={handleInputChange} required={!isEditing} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" placeholder={isEditing ? t("leave_blank_to_keep_current") : ""} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('address')}</label>
                                    <textarea name="address" value={formData.address} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" rows="2"></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('pin_code')}</label>
                                    <input type="text" name="pinCode" value={formData.pinCode} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t('prabhag')}</label>
                                    <select name="prabhagId" value={formData.prabhagId} onChange={handleInputChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                                        <option value="">{t('select_prabhag')}</option>
                                        {prabhags.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end space-x-3">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">{t('cancel')}</button>
                                <button type="submit" disabled={createLoading} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
                                    {createLoading ? (isEditing ? t('updating') : t('creating')) : (isEditing ? t('update_corporator') : t('create_corporator'))}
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
                        <h2 className="text-xl font-bold mb-4">{t('upload_poster')}</h2>
                        <form onSubmit={handleFileUpload}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">{t('select_image')}</label>
                                <input type="file" ref={fileInputRef} accept="image/*" className="mt-1 block w-full" />
                            </div>
                            <div className="mt-6 flex justify-end space-x-3">
                                <button type="button" onClick={() => setShowUploadModal(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">{t('cancel')}</button>
                                <button type="submit" disabled={createLoading} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50">
                                    {createLoading ? t('uploading') : t('upload')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Admin from Corporator Modal */}
            {showCorporatorModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">{t('set_password_for_corporator')}</h2>
                        <form onSubmit={handleCreateAdminFromCorporator}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">{t('email_required')}</label>
                                <input
                                    type="email"
                                    value={corporatorEmail}
                                    onChange={(e) => setCorporatorEmail(e.target.value)}
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    placeholder={t("enter_email_address")}
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">{t('mobile_number_required')}</label>
                                <input
                                    type="text"
                                    value={corporatorMobile}
                                    onChange={(e) => setCorporatorMobile(e.target.value)}
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    placeholder={t("enter_mobile_number")}
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">{t('address_required')}</label>
                                <textarea
                                    value={corporatorAddress}
                                    onChange={(e) => setCorporatorAddress(e.target.value)}
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    placeholder={t("enter_address")}
                                    rows="2"
                                ></textarea>
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">{t('pin_code_required')}</label>
                                <input
                                    type="text"
                                    value={corporatorPinCode}
                                    onChange={(e) => setCorporatorPinCode(e.target.value)}
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    placeholder={t("enter_pin_code")}
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">{t('poster_image_optional')}</label>
                                <input
                                    type="file"
                                    ref={corporatorPosterRef}
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleCorporatorImageChange}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                />
                                <p className="text-xs text-gray-500 mt-1">{t('max_size_image_formats')}</p>
                                {imagePreview && (
                                    <div className="mt-2">
                                        <p className="text-xs font-medium text-gray-700 mb-1">{t('preview')}:</p>
                                        <img
                                            src={imagePreview}
                                            alt={t("poster_preview")}
                                            className="h-32 w-auto object-cover rounded-md border border-gray-300"
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">{t('new_password')}</label>
                                <input
                                    type="password"
                                    value={corporatorPassword}
                                    onChange={(e) => setCorporatorPassword(e.target.value)}
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    placeholder={t("enter_secure_password_min_8_chars")}
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">{t('confirm_password')}</label>
                                <input
                                    type="password"
                                    value={confirmCorporatorPassword}
                                    onChange={(e) => setConfirmCorporatorPassword(e.target.value)}
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    placeholder={t("confirm_password")}
                                />
                            </div>
                            <div className="mt-6 flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowCorporatorModal(false)}
                                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                                >
                                    {t('cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={createLoading}
                                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {createLoading ? t('creating') : t('create_corporator')}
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
