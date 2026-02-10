import { clsx } from 'clsx';
import { COMPLAINT_STATUS } from '../utils/constants';

const StatusBadge = ({ status }) => {
    return (
        <span
            className={clsx(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                {
                    'bg-yellow-100 text-yellow-800': status === COMPLAINT_STATUS.PENDING,
                    'bg-blue-100 text-blue-800': status === COMPLAINT_STATUS.IN_PROGRESS,
                    'bg-green-100 text-green-800': status === COMPLAINT_STATUS.RESOLVED,
                    'bg-gray-100 text-gray-800': !status // Default case
                }
            )}
        >
            {status}
        </span>
    );
};

export default StatusBadge;
