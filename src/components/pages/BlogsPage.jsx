import React, { useState, useEffect } from 'react';
import { IconPlus, IconSearch, IconFilter, IconEdit, IconEye, IconTrash, IconX, IconCheck, IconArrowRight } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';

const BlogsPage = ({ user }) => {
    const { apiCall } = useAuth();
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedBlog, setSelectedBlog] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        excerpt: '',
        clusterSheet: '',
        content: '',
        cluster: {
            name: '',
            description: ''
        },
        tags: '',
        categories: '',
        expectedDeadline: '',
        isUrgent: false
    });

    useEffect(() => {
        fetchBlogs();
    }, [currentPage, statusFilter]);

    const fetchBlogs = async () => {
        try {
            setLoading(true);

            let url = `http://localhost:3000/api/v1/blogs?page=${currentPage}&limit=10`;
            if (statusFilter !== 'all') {
                url += `&status=${statusFilter}`;
            }
            if (searchTerm) {
                url += `&search=${searchTerm}`;
            }

            const response = await apiCall(url);

            if (response.ok) {
                const data = await response.json();
                setBlogs(data.data.blogs || []);
                setTotalPages(data.data.pagination?.totalPages || 1);
            }
        } catch (error) {
            console.error('Error fetching blogs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchBlogs();
    };

    const resetForm = () => {
        setFormData({
            title: '',
            excerpt: '',
            clusterSheet: '',
            content: '',
            cluster: { name: '', description: '' },
            tags: '',
            categories: '',
            expectedDeadline: '',
            isUrgent: false
        });
    };

    const handleCreateBlog = async (e) => {
        e.preventDefault();
        try {
            const response = await apiCall('http://localhost:3000/api/v1/blogs', {
                method: 'POST',
                body: JSON.stringify({
                    ...formData,
                    tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
                    categories: formData.categories ? formData.categories.split(',').map(cat => cat.trim()) : []
                })
            });

            if (response.ok) {
                setShowCreateModal(false);
                resetForm();
                fetchBlogs();
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to create blog');
            }
        } catch (error) {
            console.error('Error creating blog:', error);
            alert('Error creating blog');
        }
    };

    const handleEditBlog = (blog) => {
        setSelectedBlog(blog);
        setFormData({
            title: blog.title,
            excerpt: blog.excerpt || '',
            clusterSheet: blog.clusterSheet || '',
            content: blog.content || '',
            cluster: {
                name: blog.cluster?.name || '',
                description: blog.cluster?.description || ''
            },
            tags: blog.tags ? blog.tags.join(', ') : '',
            categories: blog.categories ? blog.categories.join(', ') : '',
            expectedDeadline: blog.expectedDeadline ? blog.expectedDeadline.split('T')[0] : '',
            isUrgent: blog.isUrgent || false
        });
        setShowEditModal(true);
    };

    const handleUpdateBlog = async (e) => {
        e.preventDefault();
        try {
            const response = await apiCall(`http://localhost:3000/api/v1/blogs/${selectedBlog._id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    ...formData,
                    tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
                    categories: formData.categories ? formData.categories.split(',').map(cat => cat.trim()) : [],
                    changeReason: 'Content updated via UI'
                })
            });

            if (response.ok) {
                setShowEditModal(false);
                setSelectedBlog(null);
                resetForm();
                fetchBlogs();
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to update blog');
            }
        } catch (error) {
            console.error('Error updating blog:', error);
            alert('Error updating blog');
        }
    };

    const handleStatusUpdate = async (newStatus, comments = '') => {
        try {
            const response = await apiCall(`http://localhost:3000/api/v1/blogs/${selectedBlog._id}/status`, {
                method: 'PATCH',
                body: JSON.stringify({
                    status: newStatus,
                    comments
                })
            });

            if (response.ok) {
                setShowStatusModal(false);
                setSelectedBlog(null);
                fetchBlogs();
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to update status');
            }
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Error updating status');
        }
    };

    const getAvailableStatusTransitions = (blog) => {
        const role = user?.role;
        const userId = user?._id;
        const currentStatus = blog.status;

        // Updated transitions for new workflow
        const transitions = {
            "idea": {
                "Admin": [
                    { status: "assigned", label: "Assign to Writer", icon: "👤" }
                ],
                "BlogAssigner": [
                    { status: "assigned", label: "Assign to Writer", icon: "👤" }
                ]
            },
            "assigned": {
                "Admin": [
                    { status: "cluster_pending", label: "Start Cluster Work", icon: "📊" },
                    { status: "idea", label: "Back to Idea", icon: "💡" }
                ],
                "BlogWriter": blog.writer?._id === userId ? [
                    { status: "cluster_pending", label: "Start Cluster Work", icon: "📊" }
                ] : []
            },
            "cluster_pending": {
                "Admin": [
                    { status: "cluster_review_pending", label: "Submit Cluster for Review", icon: "👁️" },
                    { status: "assigned", label: "Back to Assigned", icon: "👤" }
                ],
                "BlogWriter": blog.writer?._id === userId ? [
                    { status: "cluster_review_pending", label: "Submit Cluster for Review", icon: "👁️" }
                ] : []
            },
            "cluster_review_pending": {
                "Admin": [
                    { status: "cluster_approved", label: "Approve Cluster", icon: "✅" },
                    { status: "cluster_rejected", label: "Reject Cluster", icon: "❌" }
                ],
                "BlogClusterReviewer": blog.clusterReviewer?._id === userId ? [
                    { status: "cluster_approved", label: "Approve Cluster", icon: "✅" },
                    { status: "cluster_rejected", label: "Reject Cluster", icon: "❌" }
                ] : []
            },
            "cluster_rejected": {
                "Admin": [
                    { status: "cluster_pending", label: "Revise Cluster", icon: "📊" }
                ],
                "BlogWriter": blog.writer?._id === userId ? [
                    { status: "cluster_pending", label: "Revise Cluster", icon: "📊" }
                ] : []
            },
            "cluster_approved": {
                "Admin": [
                    { status: "content_pending", label: "Start Content Creation", icon: "📝" }
                ],
                "BlogAssigner": [
                    { status: "content_pending", label: "Start Content Creation", icon: "📝" }
                ],
                "BlogWriter": blog.writer?._id === userId ? [
                    { status: "content_pending", label: "Start Content Creation", icon: "📝" }
                ] : []
            },
            "content_pending": {
                "Admin": [
                    { status: "review1_pending", label: "Submit for Review 1", icon: "👁️" },
                    { status: "cluster_approved", label: "Back to Cluster Approved", icon: "📊" }
                ],
                "BlogWriter": blog.writer?._id === userId ? [
                    { status: "review1_pending", label: "Submit for Review 1", icon: "👁️" }
                ] : []
            },
            "review1_pending": {
                "Admin": [
                    { status: "review1_approved", label: "Approve Review 1", icon: "✅" },
                    { status: "review1_rejected", label: "Reject Review 1", icon: "❌" }
                ],
                "BlogReviewer1": blog.reviewer1?._id === userId ? [
                    { status: "review1_approved", label: "Approve", icon: "✅" },
                    { status: "review1_rejected", label: "Reject", icon: "❌" }
                ] : []
            },
            "review1_rejected": {
                "Admin": [
                    { status: "content_pending", label: "Revise Content", icon: "📝" }
                ],
                "BlogWriter": blog.writer?._id === userId ? [
                    { status: "content_pending", label: "Revise Content", icon: "📝" }
                ] : []
            },
            "review1_approved": {
                "Admin": [
                    { status: "review2_pending", label: "Submit for Review 2", icon: "👁️" }
                ],
                "BlogAssigner": [
                    { status: "review2_pending", label: "Submit for Review 2", icon: "👁️" }
                ]
            },
            "review2_pending": {
                "Admin": [
                    { status: "review2_approved", label: "Approve Review 2", icon: "✅" },
                    { status: "review2_rejected", label: "Reject Review 2", icon: "❌" }
                ],
                "BlogReviewer2": blog.reviewer2?._id === userId ? [
                    { status: "review2_approved", label: "Approve", icon: "✅" },
                    { status: "review2_rejected", label: "Reject", icon: "❌" }
                ] : []
            },
            "review2_rejected": {
                "Admin": [
                    { status: "content_pending", label: "Revise Content", icon: "📝" }
                ],
                "BlogWriter": blog.writer?._id === userId ? [
                    { status: "content_pending", label: "Revise Content", icon: "📝" }
                ] : []
            },
            "review2_approved": {
                "Admin": [
                    { status: "design_pending", label: "Send to Designer", icon: "🎨" }
                ],
                "BlogAssigner": [
                    { status: "design_pending", label: "Send to Designer", icon: "🎨" }
                ]
            },
            "design_pending": {
                "Admin": [
                    { status: "design_completed", label: "Design Completed", icon: "✅" }
                ],
                "BlogDesigner": blog.designer?._id === userId ? [
                    { status: "design_completed", label: "Design Completed", icon: "✅" }
                ] : []
            },
            "design_completed": {
                "Admin": [
                    { status: "image_review_pending", label: "Submit for Image Review", icon: "🖼️" }
                ],
                "BlogAssigner": [
                    { status: "image_review_pending", label: "Submit for Image Review", icon: "🖼️" }
                ]
            },
            "image_review_pending": {
                "Admin": [
                    { status: "image_review_approved", label: "Approve Images", icon: "✅" },
                    { status: "image_review_rejected", label: "Reject Images", icon: "❌" }
                ],
                "BlogImageReviewer": blog.imageReviewer?._id === userId ? [
                    { status: "image_review_approved", label: "Approve Images", icon: "✅" },
                    { status: "image_review_rejected", label: "Reject Images", icon: "❌" }
                ] : []
            },
            "image_review_rejected": {
                "Admin": [
                    { status: "design_pending", label: "Back to Designer", icon: "🎨" }
                ],
                "BlogDesigner": blog.designer?._id === userId ? [
                    { status: "design_pending", label: "Back to Designer", icon: "🎨" }
                ] : []
            },
            "image_review_approved": {
                "Admin": [
                    { status: "final_review_pending", label: "Submit for Final Review", icon: "🔍" }
                ],
                "BlogAssigner": [
                    { status: "final_review_pending", label: "Submit for Final Review", icon: "🔍" }
                ]
            },
            "final_review_pending": {
                "Admin": [
                    { status: "final_review_approved", label: "Approve Final Review", icon: "✅" },
                    { status: "final_review_rejected", label: "Reject Final Review", icon: "❌" }
                ],
                "BlogFinalReviewer": blog.finalReviewer?._id === userId ? [
                    { status: "final_review_approved", label: "Approve Final Review", icon: "✅" },
                    { status: "final_review_rejected", label: "Reject Final Review", icon: "❌" }
                ] : []
            },
            "final_review_rejected": {
                "Admin": [
                    { status: "content_pending", label: "Revise Content", icon: "📝" }
                ],
                "BlogWriter": blog.writer?._id === userId ? [
                    { status: "content_pending", label: "Revise Content", icon: "📝" }
                ] : []
            },
            "final_review_approved": {
                "Admin": [
                    { status: "ready_to_publish", label: "Ready to Publish", icon: "🚀" }
                ],
                "BlogAssigner": [
                    { status: "ready_to_publish", label: "Ready to Publish", icon: "🚀" }
                ]
            },
            "ready_to_publish": {
                "Admin": [
                    { status: "published", label: "Publish", icon: "📰" }
                ],
                "BlogPublisher": blog.publisher?._id === userId ? [
                    { status: "published", label: "Publish", icon: "📰" }
                ] : []
            },
            "published": {
                "Admin": [
                    { status: "archived", label: "Archive", icon: "📁" }
                ]
            }
        };

        return transitions[currentStatus]?.[role] || [];
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'idea': { bg: 'bg-gray-100 text-gray-800', text: 'Idea' },
            'assigned': { bg: 'bg-blue-100 text-blue-800', text: 'Assigned' },
            'cluster_pending': { bg: 'bg-yellow-100 text-yellow-800', text: 'Cluster Work' },
            'cluster_review_pending': { bg: 'bg-orange-100 text-orange-800', text: 'Cluster Review' },
            'cluster_approved': { bg: 'bg-green-100 text-green-800', text: 'Cluster ✓' },
            'cluster_rejected': { bg: 'bg-red-100 text-red-800', text: 'Cluster ✗' },
            'content_pending': { bg: 'bg-yellow-100 text-yellow-800', text: 'Content Work' },
            'review1_pending': { bg: 'bg-orange-100 text-orange-800', text: 'Review 1' },
            'review1_approved': { bg: 'bg-green-100 text-green-800', text: 'Review 1 ✓' },
            'review1_rejected': { bg: 'bg-red-100 text-red-800', text: 'Review 1 ✗' },
            'review2_pending': { bg: 'bg-orange-100 text-orange-800', text: 'Review 2' },
            'review2_approved': { bg: 'bg-green-100 text-green-800', text: 'Review 2 ✓' },
            'review2_rejected': { bg: 'bg-red-100 text-red-800', text: 'Review 2 ✗' },
            'design_pending': { bg: 'bg-purple-100 text-purple-800', text: 'Design' },
            'design_completed': { bg: 'bg-purple-100 text-purple-800', text: 'Design ✓' },
            'image_review_pending': { bg: 'bg-indigo-100 text-indigo-800', text: 'Image Review' },
            'image_review_approved': { bg: 'bg-green-100 text-green-800', text: 'Images ✓' },
            'image_review_rejected': { bg: 'bg-red-100 text-red-800', text: 'Images ✗' },
            'final_review_pending': { bg: 'bg-cyan-100 text-cyan-800', text: 'Final Review' },
            'final_review_approved': { bg: 'bg-green-100 text-green-800', text: 'Final ✓' },
            'final_review_rejected': { bg: 'bg-red-100 text-red-800', text: 'Final ✗' },
            'ready_to_publish': { bg: 'bg-emerald-100 text-emerald-800', text: 'Ready' },
            'published': { bg: 'bg-green-100 text-green-800', text: 'Published' },
            'archived': { bg: 'bg-gray-100 text-gray-800', text: 'Archived' }
        };

        const config = statusConfig[status] || statusConfig['idea'];
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg}`}>
                {config.text}
            </span>
        );
    };

    const canEditBlog = (blog) => {
        const role = user?.role;
        const userId = user?._id;

        if (role === 'Admin') return true;

        switch (role) {
            case 'BlogWriter':
                return blog.writer?._id === userId && [
                    'assigned', 'cluster_pending', 'cluster_rejected', 
                    'content_pending', 'review1_rejected', 'review2_rejected', 'final_review_rejected'
                ].includes(blog.status);
            case 'BlogClusterReviewer':
                return blog.clusterReviewer?._id === userId && ['cluster_review_pending'].includes(blog.status);
            case 'BlogReviewer1':
                return blog.reviewer1?._id === userId && ['review1_pending'].includes(blog.status);
            case 'BlogReviewer2':
                return blog.reviewer2?._id === userId && ['review2_pending'].includes(blog.status);
            case 'BlogDesigner':
                return blog.designer?._id === userId && ['design_pending', 'image_review_rejected'].includes(blog.status);
            case 'BlogImageReviewer':
                return blog.imageReviewer?._id === userId && ['image_review_pending'].includes(blog.status);
            case 'BlogFinalReviewer':
                return blog.finalReviewer?._id === userId && ['final_review_pending'].includes(blog.status);
            case 'BlogPublisher':
                return blog.publisher?._id === userId && ['ready_to_publish'].includes(blog.status);
            default:
                return false;
        }
    };

    const canUpdateStatus = (blog) => {
        return getAvailableStatusTransitions(blog).length > 0;
    };

    const getActionButtons = (blog) => {
        const actions = [];

        // View button
        actions.push(
            <button
                key="view"
                className="text-blue-600 hover:text-blue-800 p-1"
                title="View Blog"
                onClick={() => {
                    setSelectedBlog(blog);
                    setShowViewModal(true);
                }}
            >
                <IconEye className="h-4 w-4" />
            </button>
        );

        // Edit button
        if (canEditBlog(blog)) {
            actions.push(
                <button
                    key="edit"
                    className="text-green-600 hover:text-green-800 p-1"
                    title="Edit Blog"
                    onClick={() => handleEditBlog(blog)}
                >
                    <IconEdit className="h-4 w-4" />
                </button>
            );
        }

        // Status update button
        if (canUpdateStatus(blog)) {
            actions.push(
                <button
                    key="status"
                    className="text-purple-600 hover:text-purple-800 p-1"
                    title="Update Status"
                    onClick={() => {
                        setSelectedBlog(blog);
                        setShowStatusModal(true);
                    }}
                >
                    <IconArrowRight className="h-4 w-4" />
                </button>
            );
        }

        // Delete button
        if (user?.role === 'Admin') {
            actions.push(
                <button
                    key="delete"
                    className="text-red-600 hover:text-red-800 p-1"
                    title="Archive Blog"
                    onClick={() => handleDeleteBlog(blog)}
                >
                    <IconTrash className="h-4 w-4" />
                </button>
            );
        }

        return actions;
    };

    const handleDeleteBlog = async (blog) => {
        if (window.confirm('Are you sure you want to archive this blog?')) {
            try {
                const response = await apiCall(`http://localhost:3000/api/v1/blogs/${blog._id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    fetchBlogs();
                }
            } catch (error) {
                console.error('Error deleting blog:', error);
            }
        }
    };

    const getCurrentAssignee = (blog) => {
        const statusAssigneeMap = {
            "idea": null,
            "assigned": blog.writer ? { name: blog.writer.name, role: 'Writer' } : null,
            "cluster_pending": blog.writer ? { name: blog.writer.name, role: 'Writer (Cluster)' } : null,
            "cluster_review_pending": blog.clusterReviewer ? { name: blog.clusterReviewer.name, role: 'Cluster Reviewer' } : null,
            "cluster_approved": blog.writer ? { name: blog.writer.name, role: 'Writer' } : null,
            "cluster_rejected": blog.writer ? { name: blog.writer.name, role: 'Writer (Cluster)' } : null,
            "content_pending": blog.writer ? { name: blog.writer.name, role: 'Writer (Content)' } : null,
            "review1_pending": blog.reviewer1 ? { name: blog.reviewer1.name, role: 'Reviewer 1' } : null,
            "review1_approved": blog.assigner ? { name: blog.assigner.name, role: 'Assigner' } : null,
            "review1_rejected": blog.writer ? { name: blog.writer.name, role: 'Writer (Revisions)' } : null,
            "review2_pending": blog.reviewer2 ? { name: blog.reviewer2.name, role: 'Reviewer 2' } : null,
            "review2_approved": blog.assigner ? { name: blog.assigner.name, role: 'Assigner' } : null,
            "review2_rejected": blog.writer ? { name: blog.writer.name, role: 'Writer (Revisions)' } : null,
            "design_pending": blog.designer ? { name: blog.designer.name, role: 'Designer' } : null,
            "design_completed": blog.assigner ? { name: blog.assigner.name, role: 'Assigner' } : null,
            "image_review_pending": blog.imageReviewer ? { name: blog.imageReviewer.name, role: 'Image Reviewer' } : null,
            "image_review_approved": blog.assigner ? { name: blog.assigner.name, role: 'Assigner' } : null,
            "image_review_rejected": blog.designer ? { name: blog.designer.name, role: 'Designer' } : null,
            "final_review_pending": blog.finalReviewer ? { name: blog.finalReviewer.name, role: 'Final Reviewer' } : null,
            "final_review_approved": blog.assigner ? { name: blog.assigner.name, role: 'Assigner' } : null,
            "final_review_rejected": blog.writer ? { name: blog.writer.name, role: 'Writer (Revisions)' } : null,
            "ready_to_publish": blog.publisher ? { name: blog.publisher.name, role: 'Publisher' } : null,
            "published": null,
            "archived": null
        };

        return statusAssigneeMap[blog.status] || null;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Blogs</h1>
                    <p className="text-gray-600 dark:text-gray-300 mt-1">
                        Manage your blog content and workflow
                    </p>
                </div>
                {(user?.role === 'Admin' || user?.role === 'BlogIdeaGiver' || user?.role === 'BlogAssigner') && (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                    >
                        <IconPlus className="h-4 w-4" />
                        <span>New Blog</span>
                    </button>
                )}
            </div>

            {/* Filters and Search */}
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <form onSubmit={handleSearch} className="flex-1">
                        <div className="relative">
                            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search blogs..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                            />
                        </div>
                    </form>

                    <div className="flex items-center space-x-2">
                        <IconFilter className="h-4 w-4 text-gray-400" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                        >
                            <option value="all">All Status</option>
                            <option value="idea">Ideas</option>
                            <option value="assigned">Assigned</option>
                            <option value="cluster_pending">Cluster Work</option>
                            <option value="cluster_review_pending">Cluster Review</option>
                            <option value="cluster_approved">Cluster Approved</option>
                            <option value="cluster_rejected">Cluster Rejected</option>
                            <option value="content_pending">Content Work</option>
                            <option value="review1_pending">Review 1 Pending</option>
                            <option value="review2_pending">Review 2 Pending</option>
                            <option value="design_pending">Design Pending</option>
                            <option value="image_review_pending">Image Review</option>
                            <option value="final_review_pending">Final Review</option>
                            <option value="ready_to_publish">Ready to Publish</option>
                            <option value="published">Published</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Blogs Table */}
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 overflow-hidden">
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
                                            Title
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Current Assignee
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Updated
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-700">
                                    {blogs.length > 0 ? (
                                        blogs.map((blog) => {
                                            const currentAssignee = getCurrentAssignee(blog);
                                            return (
                                                <tr key={blog._id} className="hover:bg-neutral-50 dark:hover:bg-neutral-700">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div>
                                                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                                    {blog.title}
                                                                </div>
                                                                {blog.excerpt && (
                                                                    <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                                                                        {blog.excerpt}
                                                                    </div>
                                                                )}
                                                                {blog.isUrgent && (
                                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 mt-1">
                                                                        Urgent
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {getStatusBadge(blog.status)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900 dark:text-white">
                                                            {currentAssignee ? (
                                                                <div>
                                                                    <div className="font-medium">{currentAssignee.name}</div>
                                                                    <div className="text-xs text-gray-500 dark:text-gray-400">{currentAssignee.role}</div>
                                                                </div>
                                                            ) : (
                                                                <span className="text-gray-500 dark:text-gray-400">Unassigned</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                        {new Date(blog.updatedAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        <div className="flex space-x-2">
                                                            {getActionButtons(blog)}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                                No blogs found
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

            {/* Create/Edit Blog Modal */}
            {(showCreateModal || showEditModal) && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {showCreateModal ? 'Create New Blog' : 'Edit Blog'}
                                </h3>
                                <button
                                    onClick={() => {
                                        setShowCreateModal(false);
                                        setShowEditModal(false);
                                        setSelectedBlog(null);
                                        resetForm();
                                    }}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <IconX className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={showCreateModal ? handleCreateBlog : handleUpdateBlog} className="px-6 py-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Excerpt
                                </label>
                                <textarea
                                    value={formData.excerpt}
                                    onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                    rows="3"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Cluster Sheet Link (Google Sheets)
                                </label>
                                <input
                                    type="url"
                                    value={formData.clusterSheet}
                                    onChange={(e) => setFormData({ ...formData, clusterSheet: e.target.value })}
                                    placeholder="https://docs.google.com/spreadsheets/d/..."
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Content Link (Google Docs)
                                </label>
                                <input
                                    type="url"
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    placeholder="https://docs.google.com/document/d/..."
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Cluster Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.cluster.name}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            cluster: { ...formData.cluster, name: e.target.value }
                                        })}
                                        className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Expected Deadline
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.expectedDeadline}
                                        onChange={(e) => setFormData({ ...formData, expectedDeadline: e.target.value })}
                                        className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Cluster Description
                                </label>
                                <textarea
                                    value={formData.cluster.description}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        cluster: { ...formData.cluster, description: e.target.value }
                                    })}
                                    className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                    rows="2"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Tags (comma separated)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.tags}
                                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                        placeholder="react, javascript, tutorial"
                                        className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Categories (comma separated)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.categories}
                                        onChange={(e) => setFormData({ ...formData, categories: e.target.value })}
                                        placeholder="Web Development, Tutorial"
                                        className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                <input
                                    type="checkbox"
                                    id="isUrgent"
                                    checked={formData.isUrgent}
                                    onChange={(e) => setFormData({ ...formData, isUrgent: e.target.checked })}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label htmlFor="isUrgent" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Mark as Urgent
                                </label>
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreateModal(false);
                                        setShowEditModal(false);
                                        setSelectedBlog(null);
                                        resetForm();
                                    }}
                                    className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                                >
                                    {showCreateModal ? 'Create Blog' : 'Update Blog'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Status Update Modal */}
            {showStatusModal && selectedBlog && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Update Status</h3>
                                <button
                                    onClick={() => setShowStatusModal(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <IconX className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <div className="px-6 py-4">
                            <div className="mb-4">
                                <h4 className="font-medium text-gray-900 dark:text-white mb-2">{selectedBlog.title}</h4>
                                <div className="flex items-center space-x-2">
                                    <span className="text-sm text-gray-500 dark:text-gray-400">Current status:</span>
                                    {getStatusBadge(selectedBlog.status)}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">Available actions:</h5>
                                {getAvailableStatusTransitions(selectedBlog).map((transition, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleStatusUpdate(transition.status)}
                                        className="w-full text-left p-3 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-gray-50 dark:hover:bg-neutral-700 transition-colors"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <span className="text-lg">{transition.icon}</span>
                                                <span className="text-sm font-medium">{transition.label}</span>
                                            </div>
                                            <IconArrowRight className="h-4 w-4 text-gray-400" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* View Modal */}
            {showViewModal && selectedBlog && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Blog Details</h3>
                                <button
                                    onClick={() => setShowViewModal(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <IconX className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <div className="px-6 py-4 space-y-4">
                            <div>
                                <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                    {selectedBlog.title}
                                </h4>
                                <div className="flex items-center space-x-2 mb-4">
                                    {getStatusBadge(selectedBlog.status)}
                                    {selectedBlog.isUrgent && (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                            Urgent
                                        </span>
                                    )}
                                </div>
                                {selectedBlog.excerpt && (
                                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                                        {selectedBlog.excerpt}
                                    </p>
                                )}
                            </div>

                            {/* Links */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {selectedBlog.clusterSheet && (
                                    <div>
                                        <h5 className="font-medium text-gray-900 dark:text-white mb-2">Cluster Sheet</h5>
                                        <a
                                            href={selectedBlog.clusterSheet}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:text-blue-800 underline text-sm break-all"
                                        >
                                            Open Cluster Sheet
                                        </a>
                                    </div>
                                )}
                                {selectedBlog.content && (
                                    <div>
                                        <h5 className="font-medium text-gray-900 dark:text-white mb-2">Content Document</h5>
                                        <a
                                            href={selectedBlog.content}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:text-blue-800 underline text-sm break-all"
                                        >
                                            Open Content Document
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Tags and Categories */}
                            {((selectedBlog.tags && selectedBlog.tags.length > 0) || (selectedBlog.categories && selectedBlog.categories.length > 0)) && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {selectedBlog.tags && selectedBlog.tags.length > 0 && (
                                        <div>
                                            <h5 className="font-medium text-gray-900 dark:text-white mb-2">Tags</h5>
                                            <div className="flex flex-wrap gap-1">
                                                {selectedBlog.tags.map((tag, index) => (
                                                    <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {selectedBlog.categories && selectedBlog.categories.length > 0 && (
                                        <div>
                                            <h5 className="font-medium text-gray-900 dark:text-white mb-2">Categories</h5>
                                            <div className="flex flex-wrap gap-1">
                                                {selectedBlog.categories.map((category, index) => (
                                                    <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                                                        {category}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BlogsPage;