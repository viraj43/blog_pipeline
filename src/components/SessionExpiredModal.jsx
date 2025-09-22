// components/SessionExpiredModal.jsx
import React from 'react';
import { IconX } from '@tabler/icons-react';

const SessionExpiredModal = ({ show, onLogin, onCancel }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Session Expired
            </h3>
            <button
              onClick={onCancel}
              className="text-gray-500 hover:text-gray-700"
            >
              <IconX className="h-5 w-5" />
            </button>
          </div>
        </div>
        
        <div className="px-6 py-4">
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Your session has expired for security reasons. Please log in again to continue working.
          </p>
          <div className="flex space-x-3">
            <button
              onClick={onLogin}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Log In Again
            </button>
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionExpiredModal;