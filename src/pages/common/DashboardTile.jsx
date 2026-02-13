import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const MotionLink = motion(Link);
const MotionDiv = motion.div;


const DashboardTile = ({ title, count, icon: Icon, to, onClick, color = 'blue', className, index = 0 }) => {
    const { t } = useTranslation();

    const colorClasses = {
        blue: "from-blue-500 to-blue-600 shadow-blue-200",
        green: "from-green-500 to-green-600 shadow-green-200",
        yellow: "from-yellow-500 to-yellow-600 shadow-yellow-200",
        red: "from-red-500 to-red-600 shadow-red-200",
        indigo: "from-indigo-500 to-indigo-600 shadow-indigo-200",
        purple: "from-purple-500 to-purple-600 shadow-purple-200",
        gray: "from-gray-500 to-gray-600 shadow-gray-200",
    };

    const bgClass = colorClasses[color] || colorClasses.blue;

    const commonProps = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: {
            duration: 0.4,
            delay: index * 0.1,
            ease: "easeOut"
        },
        whileHover: { scale: 1.03 },
        whileTap: { scale: 0.98 },
        className: clsx(
            "block relative overflow-hidden rounded-xl bg-gradient-to-br shadow-lg transition-shadow duration-300 group",
            bgClass,
            onClick && "cursor-pointer", // Add cursor pointer for clickable tiles
            className
        )
    };

    const content = (
        <div className="p-6 relative z-10">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-white text-opacity-80 text-sm font-medium uppercase tracking-wider">
                        {title}
                    </p>
                    {count !== undefined && (
                        <motion.h3
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: index * 0.1 + 0.2, duration: 0.3 }}
                            className="text-white text-3xl font-bold mt-2"
                        >
                            {count}
                        </motion.h3>
                    )}
                </div>
                <div className="p-3 bg-white bg-opacity-20 rounded-lg backdrop-blur-sm">
                    <Icon className="h-8 w-8 text-white" />
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, x: -10 }}
                whileHover={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-4 flex items-center text-white text-sm font-medium"
            >
                <span>{onClick ? t('view') : t('view_details')}</span>
                <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
            </motion.div>

            {/* Decorative circles */}
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white opacity-10 rounded-full mix-blend-overlay" />
            <div className="absolute top-0 right-0 w-20 h-20 bg-white opacity-5 rounded-full transform translate-x-1/2 -translate-y-1/2" />
        </div>
    );

    // If onClick is provided, use a div instead of Link
    if (onClick) {
        return (
            <MotionDiv {...commonProps} onClick={onClick}>
                {content}
            </MotionDiv>
        );
    }

    // Otherwise use Link for navigation
    return (
        <MotionLink to={to} {...commonProps}>
            {content}
        </MotionLink>
    );
};

export default DashboardTile;
