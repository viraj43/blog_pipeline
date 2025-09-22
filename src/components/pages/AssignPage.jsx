import React, { useState, useEffect } from 'react';
import { IconClipboardList, IconUser, IconCalendar, IconAlertCircle } from '@tabler/icons-react';

const AssignPage = ({ user }) => {
  const [blogs, setBlogs] = useState([]);
  const [usersByRole, setUsersByRole] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignmentData, setAssignmentData] = useState({
    assignTo: '',
    role: '',
    deadline: '',
    comments: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      console.log("this is assign")
      // Fetch blogs that need assignment
      const blogsResponse = await fetch('http://localhost:3000/api/v1/blogs', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      console.log("this is resp", blogsResponse.data)

      // Fetch users grouped by role for assignment
      const usersResponse = await fetch('http://localhost:3000/api/v1/assignment/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (blogsResponse.ok) {
        const blogsData = await blogsResponse.json();
        setBlogs(blogsData.data?.blogs || []);
      }

      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        setUsersByRole(usersData.data?.usersByRole || {});
      }

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNextAssignmentRole = (status) => {
    const statusToRole = {
      'idea': 'writer',
      'assigned': 'clusterReviewer',
      'cluster_approved': 'reviewer1',  // Changed from 'cluster_review_approved'
      'review1_approved': 'reviewer2',
      'review2_approved': 'designer',
      'design_completed': 'imageReviewer',
      'image_review_approved': 'finalReviewer',
      'final_review_approved': 'publisher'
    };
    return statusToRole[status] || 'writer';
  };

  const getAvailableUsers = (role) => {
    const roleMapping = {
      'writer': 'BlogWriter',
      'clusterReviewer': 'BlogClusterReviewer',
      'reviewer1': 'BlogReviewer1',
      'reviewer2': 'BlogReviewer2',
      'designer': 'BlogDesigner',
      'imageReviewer': 'BlogImageReviewer',
      'finalReviewer': 'BlogFinalReviewer',
      'publisher': 'BlogPublisher'
    };

    const targetRole = roleMapping[role];
    return usersByRole[targetRole] || [];
  };

  const handleAssignClick = (blog) => {
    setSelectedBlog(blog);
    // Initialize all roles to empty
    setAssignmentData({
      writer: '',
      clusterReviewer: '',
      reviewer1: '',
      reviewer2: '',
      designer: '',
      imageReviewer: '',
      finalReviewer: '',
      publisher: '',
      deadline: '',
      comments: ''
    });
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('accessToken');

      // Create assignments object with all roles
      const assignments = {
        writer: assignmentData.writer,
        clusterReviewer: assignmentData.clusterReviewer,
        reviewer1: assignmentData.reviewer1,
        reviewer2: assignmentData.reviewer2,
        designer: assignmentData.designer,
        imageReviewer: assignmentData.imageReviewer,
        finalReviewer: assignmentData.finalReviewer,
        publisher: assignmentData.publisher
      };

      console.log('Sending bulk assignment:', assignments);

      const response = await fetch(`http://localhost:3000/api/v1/assignment/${selectedBlog._id}/bulk-assign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          assignments: assignments,
          deadline: assignmentData.deadline,
          comments: assignmentData.comments,
          changeStatus: true
        })
      });

      if (response.ok) {
        setShowAssignModal(false);
        fetchData();
        setSelectedBlog(null);
        setAssignmentData({
          writer: '', clusterReviewer: '', reviewer1: '', reviewer2: '',
          designer: '', imageReviewer: '', finalReviewer: '', publisher: '',
          deadline: '', comments: ''
        });
      } else {
        const errorData = await response.json();
        console.error('Assignment failed:', errorData);
        // You can add error handling UI here
      }
    } catch (error) {
      console.error('Error assigning blog:', error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'idea': { bg: 'bg-gray-100 text-gray-800', text: 'New Idea' },
      'assigned': { bg: 'bg-blue-100 text-blue-800', text: 'Writing' },
      'cluster_review_approved': { bg: 'bg-green-100 text-green-800', text: 'Ready for Review 1' },
      'review1_approved': { bg: 'bg-green-100 text-green-800', text: 'Ready for Review 2' },
      'review2_approved': { bg: 'bg-green-100 text-green-800', text: 'Ready for Design' },
      'design_completed': { bg: 'bg-purple-100 text-purple-800', text: 'Ready for Image Review' },
      'image_review_approved': { bg: 'bg-yellow-100 text-yellow-800', text: 'Ready for Final Review' },
      'final_review_approved': { bg: 'bg-indigo-100 text-indigo-800', text: 'Ready for Publishing' }
    };

    const config = statusConfig[status] || statusConfig['idea'];
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg}`}>
        {config.text}
      </span>
    );
  };

  const getNextActionText = (status) => {
    const actions = {
      'idea': 'Assign Writer',
      'assigned': 'Assign Cluster Reviewer',
      'cluster_approved': 'Assign Reviewer 1', // Changed
      'review1_approved': 'Assign Reviewer 2',
      'review2_approved': 'Assign Designer',
      'design_completed': 'Assign Image Reviewer',
      'image_review_approved': 'Assign Final Reviewer',
      'final_review_approved': 'Assign Publisher'
    };
    return actions[status] || 'Assign';
  };

  const getPriorityColor = (blog) => {
    const now = new Date();
    const deadline = new Date(blog.expectedDeadline || blog.finalDeadline);
    const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));

    if (blog.isUrgent || daysLeft < 2) return 'text-red-600';
    if (daysLeft < 7) return 'text-yellow-600';
    return 'text-green-600';
  };

  const formatRoleName = (role) => {
    return role.replace(/([A-Z])/g, ' $1').trim();
  };

  // Calculate total available users
  const totalAvailableUsers = Object.values(usersByRole).reduce((total, users) => total + users.length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Assignment Center</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Assign blogs to team members based on workflow stage
          </p>
        </div>
        <div className="flex space-x-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-300">
              <IconClipboardList className="h-5 w-5" />
              <span className="font-medium">{blogs.length} blogs awaiting assignment</span>
            </div>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-green-700 dark:text-green-300">
              <IconUser className="h-5 w-5" />
              <span className="font-medium">{totalAvailableUsers} team members available</span>
            </div>
          </div>
        </div>
      </div>

      {/* Assignment Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {blogs.length > 0 ? (
            blogs.map((blog) => {
              const nextRole = getNextAssignmentRole(blog.status);
              const availableUsers = getAvailableUsers(nextRole);

              return (
                <div key={blog._id} className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {blog.title}
                      </h3>
                      {blog.excerpt && (
                        <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                          {blog.excerpt}
                        </p>
                      )}
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-1">
                          <IconUser className="h-4 w-4" />
                          <span>Created by {blog.createdBy?.name}</span>
                        </div>
                        {(blog.expectedDeadline || blog.finalDeadline) && (
                          <div className="flex items-center space-x-1">
                            <IconCalendar className="h-4 w-4" />
                            <span className={getPriorityColor(blog)}>
                              Due: {new Date(blog.expectedDeadline || blog.finalDeadline).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    {blog.isUrgent && (
                      <div className="flex-shrink-0 ml-4">
                        <div className="flex items-center space-x-1 bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium">
                          <IconAlertCircle className="h-3 w-3" />
                          <span>Urgent</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getStatusBadge(blog.status)}
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        → Next: <span className="font-medium">{formatRoleName(nextRole)}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {availableUsers.length} available
                      </span>
                      <button
                        onClick={() => handleAssignClick(blog)}
                        disabled={availableUsers.length === 0}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                      >
                        {getNextActionText(blog.status)}
                      </button>
                    </div>
                  </div>

                  {/* Show current assignments */}
                  {(blog.writer || blog.clusterReviewer || blog.reviewer1 || blog.reviewer2 || blog.designer || blog.imageReviewer || blog.finalReviewer || blog.publisher) && (
                    <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Assignments:</h4>
                      <div className="flex flex-wrap gap-2">
                        {blog.writer && (
                          <div className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 px-2 py-1 rounded text-xs">
                            Writer: {blog.writer.name}
                            {blog.writer.currentWorkload !== undefined && (
                              <span className="ml-1 text-green-600">({blog.writer.currentWorkload} active)</span>
                            )}
                          </div>
                        )}
                        {blog.clusterReviewer && (
                          <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 px-2 py-1 rounded text-xs">
                            Cluster Reviewer: {blog.clusterReviewer.name}
                            {blog.clusterReviewer.currentWorkload !== undefined && (
                              <span className="ml-1 text-blue-600">({blog.clusterReviewer.currentWorkload} active)</span>
                            )}
                          </div>
                        )}
                        {blog.reviewer1 && (
                          <div className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 px-2 py-1 rounded text-xs">
                            Reviewer 1: {blog.reviewer1.name}
                            {blog.reviewer1.currentWorkload !== undefined && (
                              <span className="ml-1 text-yellow-600">({blog.reviewer1.currentWorkload} active)</span>
                            )}
                          </div>
                        )}
                        {blog.reviewer2 && (
                          <div className="bg-orange-50 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300 px-2 py-1 rounded text-xs">
                            Reviewer 2: {blog.reviewer2.name}
                            {blog.reviewer2.currentWorkload !== undefined && (
                              <span className="ml-1 text-orange-600">({blog.reviewer2.currentWorkload} active)</span>
                            )}
                          </div>
                        )}
                        {blog.designer && (
                          <div className="bg-purple-50 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300 px-2 py-1 rounded text-xs">
                            Designer: {blog.designer.name}
                            {blog.designer.currentWorkload !== undefined && (
                              <span className="ml-1 text-purple-600">({blog.designer.currentWorkload} active)</span>
                            )}
                          </div>
                        )}
                        {blog.imageReviewer && (
                          <div className="bg-pink-50 dark:bg-pink-900/20 text-pink-800 dark:text-pink-300 px-2 py-1 rounded text-xs">
                            Image Reviewer: {blog.imageReviewer.name}
                            {blog.imageReviewer.currentWorkload !== undefined && (
                              <span className="ml-1 text-pink-600">({blog.imageReviewer.currentWorkload} active)</span>
                            )}
                          </div>
                        )}
                        {blog.finalReviewer && (
                          <div className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-800 dark:text-indigo-300 px-2 py-1 rounded text-xs">
                            Final Reviewer: {blog.finalReviewer.name}
                            {blog.finalReviewer.currentWorkload !== undefined && (
                              <span className="ml-1 text-indigo-600">({blog.finalReviewer.currentWorkload} active)</span>
                            )}
                          </div>
                        )}
                        {blog.publisher && (
                          <div className="bg-gray-50 dark:bg-gray-900/20 text-gray-800 dark:text-gray-300 px-2 py-1 rounded text-xs">
                            Publisher: {blog.publisher.name}
                            {blog.publisher.currentWorkload !== undefined && (
                              <span className="ml-1 text-gray-600">({blog.publisher.currentWorkload} active)</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="col-span-2 text-center py-12">
              <IconClipboardList className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No assignments pending
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                All blogs are currently assigned to the appropriate team members.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Assignment Modal */}
      {showAssignModal && selectedBlog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Assign All Team Members
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {selectedBlog.title}
              </p>
            </div>

            <div className="px-6 py-4 space-y-4">
              {/* Writer Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Writer: <span className="text-red-500">*</span>
                </label>
                <select
                  value={assignmentData.writer}
                  onChange={(e) => setAssignmentData({ ...assignmentData, writer: e.target.value })}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                  required
                >
                  <option value="">Select writer...</option>
                  {getAvailableUsers('writer').map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Cluster Reviewer Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cluster Reviewer: <span className="text-red-500">*</span>
                </label>
                <select
                  value={assignmentData.clusterReviewer}
                  onChange={(e) => setAssignmentData({ ...assignmentData, clusterReviewer: e.target.value })}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                  required
                >
                  <option value="">Select cluster reviewer...</option>
                  {getAvailableUsers('clusterReviewer').map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Reviewer 1 Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Reviewer 1: <span className="text-red-500">*</span>
                </label>
                <select
                  value={assignmentData.reviewer1}
                  onChange={(e) => setAssignmentData({ ...assignmentData, reviewer1: e.target.value })}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                  required
                >
                  <option value="">Select reviewer 1...</option>
                  {getAvailableUsers('reviewer1').map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Reviewer 2 Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Reviewer 2: <span className="text-red-500">*</span>
                </label>
                <select
                  value={assignmentData.reviewer2}
                  onChange={(e) => setAssignmentData({ ...assignmentData, reviewer2: e.target.value })}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                  required
                >
                  <option value="">Select reviewer 2...</option>
                  {getAvailableUsers('reviewer2').map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Designer Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Designer: <span className="text-red-500">*</span>
                </label>
                <select
                  value={assignmentData.designer}
                  onChange={(e) => setAssignmentData({ ...assignmentData, designer: e.target.value })}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                  required
                >
                  <option value="">Select designer...</option>
                  {getAvailableUsers('designer').map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Image Reviewer Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Image Reviewer: <span className="text-red-500">*</span>
                </label>
                <select
                  value={assignmentData.imageReviewer}
                  onChange={(e) => setAssignmentData({ ...assignmentData, imageReviewer: e.target.value })}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                  required
                >
                  <option value="">Select image reviewer...</option>
                  {getAvailableUsers('imageReviewer').map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Final Reviewer Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Final Reviewer: <span className="text-red-500">*</span>
                </label>
                <select
                  value={assignmentData.finalReviewer}
                  onChange={(e) => setAssignmentData({ ...assignmentData, finalReviewer: e.target.value })}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                  required
                >
                  <option value="">Select final reviewer...</option>
                  {getAvailableUsers('finalReviewer').map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Publisher Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Publisher: <span className="text-red-500">*</span>
                </label>
                <select
                  value={assignmentData.publisher}
                  onChange={(e) => setAssignmentData({ ...assignmentData, publisher: e.target.value })}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                  required
                >
                  <option value="">Select publisher...</option>
                  {getAvailableUsers('publisher').map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Deadline */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Deadline (optional):
                </label>
                <input
                  type="date"
                  value={assignmentData.deadline}
                  onChange={(e) => setAssignmentData({ ...assignmentData, deadline: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                />
              </div>

              {/* Comments */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Comments (optional):
                </label>
                <textarea
                  value={assignmentData.comments}
                  onChange={(e) => setAssignmentData({ ...assignmentData, comments: e.target.value })}
                  className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-neutral-700 dark:text-white"
                  rows="3"
                  placeholder="Add any specific instructions..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAssignSubmit}
                  disabled={!assignmentData.writer || !assignmentData.clusterReviewer || !assignmentData.reviewer1 ||
                    !assignmentData.reviewer2 || !assignmentData.designer || !assignmentData.imageReviewer ||
                    !assignmentData.finalReviewer || !assignmentData.publisher}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Assign All Team Members
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignPage;