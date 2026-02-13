import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useTranslation } from 'react-i18next';

const Register = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [loading, setLoading] = useState(false);
    const [prabhags, setPrabhags] = useState([]);
    const [prabhagLoading, setPrabhagLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { t } = useTranslation();

    useEffect(() => {
        const fetchPrabhags = async () => {
            try {
                const response = await api.get('/api/master/prabhags');
                setPrabhags(response.data.data);
            } catch (err) {
                console.error("Failed to fetch prabhags", err);
                setError(t('failed_to_load_prabhags'));
            } finally {
                setPrabhagLoading(false);
            }
        };
        fetchPrabhags();
    }, [t]);

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        try {
            const payload = {
                ...data,
                prabhagId: parseInt(data.prabhagId, 10)
            };
            await api.post('/auth/register', payload);
            navigate('/auth/citizen/login');
        } catch (err) {
            console.error("Registration failed", err);
            setError(err.response?.data?.message || t('registration_failed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        {t('create_citizen_account')}
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        {t('or')}{' '}
                        <Link to="/auth/citizen/login" className="font-medium text-blue-600 hover:text-blue-500">
                            {t('sign_in_to_account')}
                        </Link>
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4" role="alert">
                        <p className="text-red-700">{error}</p>
                    </div>
                )}

                <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        {/* Full Name */}
                        <div className="mb-4">
                            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">{t('full_name')}</label>
                            <input
                                id="fullName"
                                type="text"
                                {...register("fullName", { required: t('full_name_required') })}
                                className={`mt-1 appearance-none rounded-md relative block w-full px-3 py-2 border ${errors.fullName ? 'border-red-300' : 'border-gray-300'} placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm`}
                                placeholder={t('john_doe_placeholder')}
                            />
                            {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>}
                        </div>

                        {/* Mobile Number */}
                        <div className="mb-4">
                            <label htmlFor="mobileNumber" className="block text-sm font-medium text-gray-700">{t('mobile')}</label>
                            <input
                                id="mobileNumber"
                                type="text"
                                {...register("mobileNumber", {
                                    required: t('mobile_required'),
                                    pattern: {
                                        value: /^[0-9]{10}$/,
                                        message: t('mobile_invalid')
                                    }
                                })}
                                className={`mt-1 appearance-none rounded-md relative block w-full px-3 py-2 border ${errors.mobileNumber ? 'border-red-300' : 'border-gray-300'} placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm`}
                                placeholder={t('mobile_placeholder')}
                            />
                            {errors.mobileNumber && <p className="mt-1 text-xs text-red-500">{errors.mobileNumber.message}</p>}
                        </div>

                        {/* Email */}
                        <div className="mb-4">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">{t('email')}</label>
                            <input
                                id="email"
                                type="email"
                                {...register("email", {
                                    required: t('email_required'),
                                    pattern: {
                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                        message: t('email_invalid')
                                    }
                                })}
                                className={`mt-1 appearance-none rounded-md relative block w-full px-3 py-2 border ${errors.email ? 'border-red-300' : 'border-gray-300'} placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm`}
                                placeholder={t('email_placeholder')}
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
                        </div>

                        {/* Address */}
                        <div className="mb-4">
                            <label htmlFor="address" className="block text-sm font-medium text-gray-700">{t('address')}</label>
                            <textarea
                                id="address"
                                {...register("address", { required: t('address_required') })}
                                className={`mt-1 appearance-none rounded-md relative block w-full px-3 py-2 border ${errors.address ? 'border-red-300' : 'border-gray-300'} placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm`}
                                placeholder={t('address_placeholder_msg')}
                                rows="3"
                            />
                            {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address.message}</p>}
                        </div>

                        {/* Pin Code */}
                        <div className="mb-4">
                            <label htmlFor="pinCode" className="block text-sm font-medium text-gray-700">{t('pin_code')}</label>
                            <input
                                id="pinCode"
                                type="text"
                                {...register("pinCode", {
                                    required: t('pin_code_required'),
                                    pattern: {
                                        value: /^[0-9]{6}$/,
                                        message: t('pin_code_invalid')
                                    }
                                })}
                                className={`mt-1 appearance-none rounded-md relative block w-full px-3 py-2 border ${errors.pinCode ? 'border-red-300' : 'border-gray-300'} placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm`}
                                placeholder={t('pin_placeholder')}
                            />
                            {errors.pinCode && <p className="mt-1 text-xs text-red-500">{errors.pinCode.message}</p>}
                        </div>

                        {/* Prabhag Dropdown */}
                        <div className="mb-4">
                            <label htmlFor="prabhagId" className="block text-sm font-medium text-gray-700">{t('prabhag')}</label>
                            <select
                                id="prabhagId"
                                {...register("prabhagId", { required: t('prabhag_required') })}
                                disabled={prabhagLoading}
                                className={`mt-1 block w-full pl-3 pr-10 py-2 text-base border ${errors.prabhagId ? 'border-red-300' : 'border-gray-300'} focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md ${prabhagLoading ? 'bg-gray-100' : 'bg-white'}`}
                            >
                                <option value="">{t('select_prabhag')}</option>
                                {prabhags.map((prabhag) => (
                                    <option key={prabhag.id} value={prabhag.id}>
                                        {prabhag.name} - {prabhag.code}
                                    </option>
                                ))}
                            </select>
                            {prabhagLoading && <p className="mt-1 text-xs text-gray-500">{t('loading_prabhags')}</p>}
                            {errors.prabhagId && <p className="mt-1 text-xs text-red-500">{errors.prabhagId.message}</p>}
                        </div>

                        {/* Password */}
                        <div className="mb-6">
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">{t('password')}</label>
                            <input
                                id="password"
                                type="password"
                                {...register("password", {
                                    required: t('password_required'),
                                    minLength: {
                                        value: 6,
                                        message: t('password_length_error')
                                    }
                                })}
                                className={`mt-1 appearance-none rounded-md relative block w-full px-3 py-2 border ${errors.password ? 'border-red-300' : 'border-gray-300'} placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm`}
                                placeholder={t('password_placeholder')}
                            />
                            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out`}
                        >
                            {loading ? (
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : null}

                            {loading ? t('loading') : t('register')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
