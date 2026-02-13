import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../auth/AuthContext';
import { useTranslation } from 'react-i18next';

const CitizenLogin = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();

    // Redirect to where they came from, or dashboard
    const from = location.state?.from?.pathname || "/citizen/dashboard";

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        try {
            const response = await api.post('/auth/citizen/login', data);
            const authData = response.data.data;
            const userData = {
                id: authData.userId,
                fullName: authData.fullName,
                email: authData.email,
                role: authData.role
            };
            login(authData.token, userData);
            navigate(from, { replace: true });
        } catch (err) {
            console.error("Login failed", err);
            setError(err.response?.data?.message || t('invalid_credentials'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        {t('citizen_login')}
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        {t('or')}{' '}
                        <Link to="/auth/register" className="font-medium text-blue-600 hover:text-blue-500">
                            {t('create_new_account')}
                        </Link>
                    </p>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        <Link to="/auth/admin/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                            {t('corporator_login')}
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
                        <div className="mb-4">
                            <label htmlFor="identifier" className="block text-sm font-medium text-gray-700">{t('email_or_mobile')}</label>
                            <input
                                id="identifier"
                                type="text"
                                {...register("identifier", { required: t('email_or_mobile_required') })}
                                className={`mt-1 appearance-none rounded-md relative block w-full px-3 py-2 border ${errors.identifier ? 'border-red-300' : 'border-gray-300'} placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm`}
                                placeholder={t('enter_email_mobile')}
                            />
                            {errors.identifier && <p className="mt-1 text-xs text-red-500">{errors.identifier.message}</p>}
                        </div>
                        <div className="mb-6">
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">{t('password')}</label>
                            <input
                                id="password"
                                type="password"
                                {...register("password", { required: t('password_required') })}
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
                            {loading ? t('loading') : t('sign_in')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CitizenLogin;
