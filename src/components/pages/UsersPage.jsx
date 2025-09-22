import React, { useState, useEffect } from 'react';
import { IconPlus, IconSearch, IconFilter, IconEdit, IconTrash, IconUserCheck, IconUserX, IconX } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';

const UsersPage = ({ user }) => {
    const { apiCall } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'BlogWriter'
    });

    useEffect(() => {
        fetchUsers();
    }, [currentPage, roleFilter, statusFilter]);

    const fetchUsers = async () => {
        try {
            setLoading(true);

            let url = `http://localhost:3000/api/v1/user?page=${currentPage}&limit=10`;
            if (roleFilter !== 'all') {
                url += `&role=${roleFilter}`;
            }
            if (statusFilter !== 'all') {
                url += `&isActive=${statusFilter === 'active'}`;
            }
            if (searchTerm) {
                url += `&search=${searchTerm}`;
            }

            const response = await apiCall(url);

            if (response.ok) {
                const data = await response.json();
                setUsers(data.data.users || []);
                setTotalPages(data.data.pagination?.totalPages || 1);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchUsers();
    };

    const toggleUserStatus = async (userId, currentStatus) => {
        try {
            const response = await apiCall(`http://localhost:3000/api/v1/user/${userId}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    isActive: !currentStatus
                })
            });

            if (response.ok) {
                fetchUsers(); // Refresh the list
            }
        } catch (error) {
            console.error('Error updating user status:', error);
        }
    };

    // Handle Create User
    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            const response = await apiCall('http://localhost:3000/api/v1/auth/register', {
                method: 'POST',
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setShowCreateModal(false);
                setFormData({ name: '', email: '', password: '', role: 'BlogWriter' });
                fetchUsers(); // Refresh the list
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to create user');
            }
        } catch (error) {
            console.error('Error creating user:', error);
            alert('Error creating user');
        }
    };

    // Handle Edit User
    const handleEditUser = (userData) => {
        setSelectedUser(userData);
        setFormData({
            name: userData.name,
            email: userData.email,
            role: userData.role,
            password: '' // Don't prefill password
        });
        setShowEditModal(true);
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        try {
            const updateData = {
                name: formData.name,
                email: formData.email,
                role: formData.role
            };

            const response = await apiCall(`http://localhost:3000/api/v1/user/${selectedUser._id}`, {
                method: 'PATCH',
                body: JSON.stringify(updateData)
            });

            if (response.ok) {
                setShowEditModal(false);
                setSelectedUser(null);
                setFormData({ name: '', email: '', password: '', role: 'BlogWriter' });
                fetchUsers(); // Refresh the list
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to update user');
            }
        } catch (error) {
            console.error('Error updating user:', error);
            alert('Error updating user');
        }
    };

    const getRoleBadge = (role) => {
        const roleColors = {
            'Admin': 'bg-red-100 text-red-800',
            'BlogIdeaGiver': 'bg-blue-100 text-blue-800',
            'BlogAssigner': 'bg-purple-100 text-purple-800',
            'BlogWriter': 'bg-green-100 text-green-800',
            'BlogClusterReviewer': 'bg-cyan-100 text-cyan-800',
            'BlogReviewer1': 'bg-yellow-100 text-yellow-800',
            'BlogReviewer2': 'bg-orange-100 text-orange-800',
            'BlogDesigner': 'bg-pink-100 text-pink-800',
            'BlogImageReviewer': 'bg-indigo-100 text-indigo-800',
            'BlogFinalReviewer': 'bg-teal-100 text-teal-800',
            'BlogPublisher': 'bg-emerald-100 text-emerald-800'
        };

        const colorClass = roleColors[role] || 'bg-gray-100 text-gray-800';
        const displayName = role.replace(/([A-Z])/g, ' $1').trim();

        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
                {displayName}
            </span>
        );
    };

    const getStatusBadge = (isActive) => {
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${isActive
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
                }`}>
                {isActive ? 'Active' : 'Inactive'}
            </span>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">All Users</h1>
                    <p className="text-gray-600 dark:text-gray-300 mt-1">
                        Manage team members and their roles
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                    <IconPlus className="h-4 w-4" />
                    <span>Add User</span>
                </button>
            </div>

            {/* Filters and Search */}
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <form onSubmit={handleSearch} className="flex-1">
                        <div className="relative">
                            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                            />
                        </div>
                    </form>

                    {/* Role Filter */}
                    <div className="flex items-center space-x-2">
                        <IconFilter className="h-4 w-4 text-gray-400" />
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                        >
                            <option value="all">All Roles</option>
                            <option value="Admin">Admin</option>
                            <option value="BlogIdeaGiver">Blog Idea Giver</option>
                            <option value="BlogAssigner">Blog Assigner</option>
                            <option value="BlogWriter">Blog Writer</option>
                            <option value="BlogClusterReviewer">Blog Cluster Reviewer</option>
                            <option value="BlogReviewer1">Blog Reviewer 1</option>
                            <option value="BlogReviewer2">Blog Reviewer 2</option>
                            <option value="BlogDesigner">Blog Designer</option>
                            <option value="BlogImageReviewer">Blog Image Reviewer</option>
                            <option value="BlogFinalReviewer">Blog Final Reviewer</option>
                            <option value="BlogPublisher">Blog Publisher</option>
                        </select>
                    </div>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 overflow-y-auto">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-700">
                                <thead className="bg-neutral-50 dark:bg-neutral-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            User
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Role
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Created
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Last Login
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-700">
                                    {users.length > 0 ? (
                                        users.map((userData) => (
                                            <tr key={userData._id} className="hover:bg-neutral-50 dark:hover:bg-neutral-700">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="h-10 w-10 flex-shrink-0">
                                                            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                                                                <span className="text-white text-sm font-medium">
                                                                    {userData.name.charAt(0).toUpperCase()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {userData.name}
                                                            </div>
                                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                                {userData.email}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {getRoleBadge(userData.role)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {getStatusBadge(userData.isActive)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                    {new Date(userData.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                    {userData.lastLogin
                                                        ? new Date(userData.lastLogin).toLocaleDateString()
                                                        : 'Never'
                                                    }
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => handleEditUser(userData)}
                                                            className="text-blue-600 hover:text-blue-800 p-1"
                                                            title="Edit User"
                                                        >
                                                            <IconEdit className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => toggleUserStatus(userData._id, userData.isActive)}
                                                            className={`p-1 ${userData.isActive
                                                                ? 'text-red-600 hover:text-red-800'
                                                                : 'text-green-600 hover:text-green-800'
                                                                }`}
                                                            title={userData.isActive ? 'Deactivate User' : 'Activate User'}
                                                        >
                                                            {userData.isActive ? (
                                                                <IconUserX className="h-4 w-4" />
                                                            ) : (
                                                                <IconUserCheck className="h-4 w-4" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                                No users found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="bg-white dark:bg-neutral-800 px-4 py-3 flex items-center justify-between border-t border-neutral-200 dark:border-neutral-700">
                                <div className="flex-1 flex justify-between sm:hidden">
                                    <button
                                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                        disabled={currentPage === 1}
                                        className="relative inline-flex items-center px-4 py-2 border border-neutral-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                        disabled={currentPage === totalPages}
                                        className="ml-3 relative inline-flex items-center px-4 py-2 border border-neutral-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        Next
                                    </button>
                                </div>
                                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">
                                            Showing page <span className="font-medium">{currentPage}</span> of{' '}
                                            <span className="font-medium">{totalPages}</span>
                                        </p>
                                    </div>
                                    <div>
                                        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                            <button
                                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                                disabled={currentPage === 1}
                                                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-neutral-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                            >
                                                Previous
                                            </button>
                                            <button
                                                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                                disabled={currentPage === totalPages}
                                                className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-neutral-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                            >
                                                Next
                                            </button>
                                        </nav>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Edit User Modal */}
            {showEditModal && selectedUser && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Edit User</h3>
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <IconX className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleUpdateUser} className="px-6 py-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Role
                                </label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                >
                                    <option value="BlogWriter">Blog Writer</option>
                                    <option value="BlogIdeaGiver">Blog Idea Giver</option>
                                    <option value="BlogAssigner">Blog Assigner</option>
                                    <option value="BlogClusterReviewer">Blog Cluster Reviewer</option>
                                    <option value="BlogReviewer1">Blog Reviewer 1</option>
                                    <option value="BlogReviewer2">Blog Reviewer 2</option>
                                    <option value="BlogDesigner">Blog Designer</option>
                                    <option value="BlogImageReviewer">Blog Image Reviewer</option>
                                    <option value="BlogFinalReviewer">Blog Final Reviewer</option>
                                    <option value="BlogPublisher">Blog Publisher</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                                >
                                    Update User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create User Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Create New User</h3>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <IconX className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleCreateUser} className="px-6 py-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Password *
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength="6"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Role
                                </label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                >
                                    <option value="BlogWriter">Blog Writer</option>
                                    <option value="BlogIdeaGiver">Blog Idea Giver</option>
                                    <option value="BlogAssigner">Blog Assigner</option>
                                    <option value="BlogClusterReviewer">Blog Cluster Reviewer</option>
                                    <option value="BlogReviewer1">Blog Reviewer 1</option>
                                    <option value="BlogReviewer2">Blog Reviewer 2</option>
                                    <option value="BlogDesigner">Blog Designer</option>
                                    <option value="BlogImageReviewer">Blog Image Reviewer</option>
                                    <option value="BlogFinalReviewer">Blog Final Reviewer</option>
                                    <option value="BlogPublisher">Blog Publisher</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                                >
                                    Create User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UsersPage;