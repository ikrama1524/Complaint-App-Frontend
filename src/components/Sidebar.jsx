import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
    UserCircleIcon,
    ArrowRightOnRectangleIcon,
    EnvelopeIcon,
    PhoneIcon,
    MapPinIcon,
    IdentificationIcon,
    ShieldCheckIcon,
    BuildingOfficeIcon
} from '@heroicons/react/24/outline';
import { ROLES } from '../utils/constants';
import { useTranslation } from 'react-i18next';

const Sidebar = () => {
    const { t } = useTranslation();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case ROLES.SUPER_ADMIN: return t('super_admin');
            case ROLES.ADMIN: return t('corporator');
            case ROLES.CITIZEN: return t('citizen');
            default: return 'User';
        }
    };

    const getRoleColor = (role) => {
        switch (role) {
            case ROLES.SUPER_ADMIN: return 'bg-purple-100 text-purple-700 ring-purple-200';
            case ROLES.ADMIN: return 'bg-blue-100 text-blue-700 ring-blue-200';
            case ROLES.CITIZEN: return 'bg-green-100 text-green-700 ring-green-200';
            default: return 'bg-gray-100 text-gray-700 ring-gray-200';
        }
    };

    const getRoleIcon = (role) => {
        switch (role) {
            case ROLES.SUPER_ADMIN: return ShieldCheckIcon;
            case ROLES.ADMIN: return BuildingOfficeIcon;
            case ROLES.CITIZEN: return UserCircleIcon;
            default: return UserCircleIcon;
        }
    };

    const RoleIcon = getRoleIcon(user?.role);

    return (
        <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 pt-16">
            <div className="flex-1 flex flex-col min-h-0 border-r border-gray-200 bg-gradient-to-b from-white to-gray-50 shadow-lg">
                <div className="flex-1 flex flex-col pt-8 pb-4 overflow-y-auto px-4">

                    {/* User Profile Section */}
                    <div className="flex flex-col items-center mb-6">
                        <div className={`h-20 w-20 rounded-full ${getRoleColor(user?.role).split(' ')[0]} flex items-center justify-center mb-3 ring-4 ${getRoleColor(user?.role).split(' ')[2]}`}>
                            <RoleIcon className={`h-12 w-12 ${getRoleColor(user?.role).split(' ')[1]}`} />
                        </div>
                        <h3 className="text-base font-bold text-gray-900 text-center">
                            {user?.fullName || 'User'}
                        </h3>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold mt-2 ${getRoleColor(user?.role)}`}>
                            {getRoleLabel(user?.role)}
                        </span>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-3 mb-6">
                        <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                            <div className="flex items-start space-x-2">
                                <EnvelopeIcon className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium text-gray-500 mb-0.5">{t('email')}</p>
                                    <p className="text-xs text-gray-900 break-all leading-relaxed">
                                        {user?.email || 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {user?.phoneNumber && (
                            <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                                <div className="flex items-start space-x-2">
                                    <PhoneIcon className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="text-xs font-medium text-gray-500 mb-0.5">{t('mobile')}</p>
                                        <p className="text-xs text-gray-900">
                                            {user.phoneNumber}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {user?.prabhag && (
                            <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                                <div className="flex items-start space-x-2">
                                    <MapPinIcon className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="text-xs font-medium text-gray-500 mb-0.5">{t('ward')}</p>
                                        <p className="text-xs text-gray-900 font-medium">
                                            {user.prabhag.name}
                                        </p>
                                        {user.prabhag.code && (
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                Code: {user.prabhag.code}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Account Details */}
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-3 border border-gray-200">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center">
                            <IdentificationIcon className="h-4 w-4 mr-1.5" />
                            Account Info
                        </h4>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-600">User ID</span>
                                <span className="text-xs font-mono text-gray-900 bg-white px-2 py-0.5 rounded border border-gray-200">
                                    {user?.id ? `...${user.id.slice(-8)}` : 'N/A'}
                                </span>
                            </div>
                            {user?.role === ROLES.ADMIN && user?.prabhag && (
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-gray-600">Ward ID</span>
                                    <span className="text-xs font-mono text-gray-900 bg-white px-2 py-0.5 rounded border border-gray-200">
                                        {user.prabhag.id ? `...${user.prabhag.id.slice(-8)}` : 'N/A'}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                                <span className="text-xs text-gray-600">{t('status')}</span>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 mr-1.5"></span>
                                    Active
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Logout Section */}
                <div className="p-4 border-t border-gray-200 bg-white">
                    <button
                        onClick={handleLogout}
                        className="flex items-center justify-center w-full px-4 py-2.5 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 transform hover:scale-105"
                    >
                        <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
                        {t('logout')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
