import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Fragment } from 'react';
import { Menu, Transition } from '@headlessui/react';
import {
    UserCircleIcon,
    ArrowRightOnRectangleIcon,
    ShieldCheckIcon,
    BuildingOfficeIcon
} from '@heroicons/react/24/solid';
import { ROLES } from '../utils/constants';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './common/LanguageSwitcher';

const Navbar = () => {
    const { t } = useTranslation();
    const { user, logout } = useAuth();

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
            case ROLES.SUPER_ADMIN: return 'bg-purple-100 text-purple-700';
            case ROLES.ADMIN: return 'bg-blue-100 text-blue-700';
            case ROLES.CITIZEN: return 'bg-green-100 text-green-700';
            default: return 'bg-gray-100 text-gray-700';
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

    const RoleIcon = user ? getRoleIcon(user.role) : UserCircleIcon;

    return (
        <nav className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 shadow-lg fixed top-0 left-0 right-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex-shrink-0 flex items-center group">
                            <div className="bg-white rounded-lg p-2 shadow-md group-hover:shadow-lg transition-shadow duration-200">
                                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 18c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm-1-9h2v2h-2v-2zm0 4h2v2h-2v-2z" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <h1 className="text-xl font-bold text-white tracking-tight">{t('app_name')}</h1>
                                <p className="text-xs text-blue-200 font-medium">Pune Municipal Corporation</p>
                            </div>
                        </Link>
                    </div>

                    <div className="flex items-center space-x-4">
                        <LanguageSwitcher />
                        {user ? (
                            <Menu as="div" className="ml-3 relative">
                                <div>
                                    <Menu.Button className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl flex items-center space-x-3 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/50 hover:bg-white/20 transition-all duration-200">
                                        <div className="flex items-center space-x-3">
                                            <div className="hidden sm:block text-right">
                                                <p className="text-sm font-semibold text-white leading-tight">
                                                    {user.fullName || 'User'}
                                                </p>
                                                <p className="text-xs text-blue-100 leading-tight">
                                                    {getRoleLabel(user.role)}
                                                </p>
                                            </div>
                                            <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-md">
                                                <RoleIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
                                            </div>
                                        </div>
                                    </Menu.Button>
                                </div>
                                <Transition
                                    as={Fragment}
                                    enter="transition ease-out duration-200"
                                    enterFrom="transform opacity-0 scale-95"
                                    enterTo="transform opacity-100 scale-100"
                                    leave="transition ease-in duration-75"
                                    leaveFrom="transform opacity-100 scale-100"
                                    leaveTo="transform opacity-0 scale-95"
                                >
                                    <Menu.Items className="origin-top-right absolute right-0 mt-2 w-72 rounded-xl shadow-2xl bg-white ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden">
                                        {/* User Info Header */}
                                        <div className="px-5 py-4 bg-gradient-to-br from-blue-50 to-indigo-50 border-b border-gray-100">
                                            <div className="flex items-center space-x-3 mb-3">
                                                <div className={`h-12 w-12 rounded-full ${getRoleColor(user.role)} flex items-center justify-center shadow-sm`}>
                                                    <RoleIcon className="h-7 w-7" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-base font-bold text-gray-900 truncate">
                                                        {user.fullName || 'User'}
                                                    </p>
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${getRoleColor(user.role)}`}>
                                                        {getRoleLabel(user.role)}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-xs text-gray-600 truncate flex items-center">
                                                    <svg className="h-3.5 w-3.5 mr-1.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                    </svg>
                                                    {user.email}
                                                </p>
                                                {user.prabhag && (
                                                    <p className="text-xs text-gray-600 flex items-center">
                                                        <svg className="h-3.5 w-3.5 mr-1.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                        {t('ward')}: {user.prabhag.name}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Sign Out Button */}
                                        <div className="p-2">
                                            <Menu.Item>
                                                {({ active }) => (
                                                    <button
                                                        onClick={logout}
                                                        className={`flex items-center justify-center w-full px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${active
                                                            ? 'bg-red-600 text-white shadow-md'
                                                            : 'bg-red-50 text-red-700 hover:bg-red-100'
                                                            }`}
                                                    >
                                                        <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
                                                        {t('logout')}
                                                    </button>
                                                )}
                                            </Menu.Item>
                                        </div>
                                    </Menu.Items>
                                </Transition>
                            </Menu>
                        ) : (
                            <Link
                                to="/login"
                                className="bg-white text-blue-700 hover:bg-blue-50 px-6 py-2 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                            >
                                {t('login')}
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
