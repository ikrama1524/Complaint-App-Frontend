import React, { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageIcon } from '@heroicons/react/24/outline';
import { Menu, Transition } from '@headlessui/react';

const LanguageSwitcher = () => {
    const { i18n, t } = useTranslation();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    const languages = [
        { code: 'en', label: 'English' },
        { code: 'hi', label: 'हिंदी (Hindi)' },
        { code: 'mr', label: 'मराठी (Marathi)' }
    ];

    return (
        <Menu as="div" className="relative">
            <div>
                <Menu.Button className="flex items-center text-white hover:text-blue-100 transition-colors focus:outline-none py-2 px-1 rounded-md">
                    <LanguageIcon className="h-6 w-6 mr-1" />
                    <span className="hidden md:inline text-sm font-medium uppercase">
                        {i18n.language ? i18n.language.split('-')[0] : 'en'}
                    </span>
                </Menu.Button>
            </div>

            <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
            >
                <Menu.Items className="absolute right-0 mt-2 w-40 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50 overflow-hidden border border-gray-100 shadow-xl">
                    <div className="py-1">
                        {languages.map((lang) => (
                            <Menu.Item key={lang.code}>
                                {({ active }) => (
                                    <button
                                        onClick={() => changeLanguage(lang.code)}
                                        className={`
                                            ${active ? 'bg-blue-50 text-blue-700' : 'text-gray-700'}
                                            ${i18n.language === lang.code ? 'font-bold bg-blue-50/50 text-blue-600' : ''}
                                            group flex w-full items-center px-4 py-2.5 text-sm transition-colors duration-150
                                        `}
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <span>{lang.label}</span>
                                            {i18n.language === lang.code && (
                                                <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            )}
                                        </div>
                                    </button>
                                )}
                            </Menu.Item>
                        ))}
                    </div>
                </Menu.Items>
            </Transition>
        </Menu>
    );
};

export default LanguageSwitcher;
