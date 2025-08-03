import React, { useState, useEffect } from 'react';
import { 
  MagnifyingGlassIcon,
  XMarkIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  BuildingOfficeIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

const AdminApprovals = () => {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [notes, setNotes] = useState('');
  
  const { showSuccessToast } = useAuth();

  const statuses = ['pending', 'approved', 'rejected', 'revoked'];

  useEffect(() => {
    fetchApprovals();
  }, []);

  const fetchApprovals = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/approvals', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch approval requests');
      }

      const data = await response.json();
      setApprovals(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveDealer = async (approvalId) => {
    try {
      const response = await fetch(`/api/admin/approve-dealer/${approvalId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notes })
      });

      if (!response.ok) {
        throw new Error('Failed to approve dealer');
      }

      setShowViewModal(false);
      setNotes('');
      showSuccessToast('Dealer approved successfully!');
      fetchApprovals();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRejectDealer = async (approvalId) => {
    try {
      const response = await fetch(`/api/admin/reject-dealer/${approvalId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notes })
      });

      if (!response.ok) {
        throw new Error('Failed to reject dealer');
      }

      setShowViewModal(false);
      setNotes('');
      showSuccessToast('Dealer rejected successfully!');
      fetchApprovals();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRevokeDealer = async (approvalId) => {
    try {
      const response = await fetch(`/api/admin/revoke-approval-request/${approvalId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notes })
      });

      if (!response.ok) {
        throw new Error('Failed to revoke dealer approval');
      }

      setShowViewModal(false);
      setNotes('');
      showSuccessToast('Dealer approval revoked successfully!');
      fetchApprovals();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRestoreAccess = async (approvalId) => {
    try {
      const response = await fetch(`/api/admin/restore-access/${approvalId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notes })
      });

      if (!response.ok) {
        throw new Error('Failed to restore access');
      }

      setShowViewModal(false);
      setNotes('');
      showSuccessToast('Access restored successfully!');
      fetchApprovals();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'revoked':
        return 'bg-orange-100 text-orange-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircleIcon className="h-4 w-4" />;
      case 'rejected':
        return <XCircleIcon className="h-4 w-4" />;
      case 'revoked':
        return <XCircleIcon className="h-4 w-4" />;
      case 'pending':
        return <ClockIcon className="h-4 w-4" />;
      default:
        return <ClockIcon className="h-4 w-4" />;
    }
  };

  const filteredApprovals = approvals.filter(approval => {
    const matchesSearch = approval.dealerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         approval.dealerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         approval.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !selectedStatus || approval.status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Review Approvals</h1>
              <p className="text-gray-600 mt-2">Review and manage dealer approval requests</p>
            </div>
                          <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <ClockIcon className="h-5 w-5 text-yellow-600" />
                  <span className="text-sm text-gray-600">
                    Pending: {approvals.filter(a => a.status === 'pending').length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                  <span className="text-sm text-gray-600">
                    Approved: {approvals.filter(a => a.status === 'approved').length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircleIcon className="h-5 w-5 text-orange-600" />
                  <span className="text-sm text-gray-600">
                    Revoked: {approvals.filter(a => a.status === 'revoked').length}
                  </span>
                </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Status</option>
              {statuses.map(status => (
                <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
              ))}
            </select>

            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedStatus('');
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 flex items-center justify-center"
            >
              <XMarkIcon className="h-4 w-4 mr-1" />
              Clear
            </button>
          </div>
        </div>

        {/* Approvals Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dealer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Business Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Request Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredApprovals.map((approval) => (
                  <tr key={approval._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{approval.dealerName}</div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <EnvelopeIcon className="h-3 w-3 mr-1" />
                          {approval.dealerEmail}
                        </div>
                        {approval.phone && (
                          <div className="text-sm text-gray-500 flex items-center">
                            <PhoneIcon className="h-3 w-3 mr-1" />
                            {approval.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <BuildingOfficeIcon className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">{approval.company}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {approval.businessType || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(approval.status)}`}>
                        {getStatusIcon(approval.status)}
                        <span className="ml-1">
                          {approval.status === 'revoked' ? 'Revoked' : approval.status}
                        </span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(approval.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedApproval(approval);
                            setShowViewModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 flex items-center"
                        >
                          <EyeIcon className="h-4 w-4 mr-1" />
                          View
                        </button>
                        {approval.status === 'pending' && (
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                setSelectedApproval(approval);
                                setShowViewModal(true);
                              }}
                              className="text-green-600 hover:text-green-900 flex items-center"
                            >
                              <CheckCircleIcon className="h-3 w-3 mr-1" />
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                setSelectedApproval(approval);
                                setShowViewModal(true);
                              }}
                              className="text-red-600 hover:text-red-900 flex items-center"
                            >
                              <XCircleIcon className="h-3 w-3 mr-1" />
                              Reject
                            </button>
                          </div>
                        )}
                        {approval.status === 'approved' && (
                          <button
                            onClick={() => {
                              setSelectedApproval(approval);
                              setShowViewModal(true);
                            }}
                            className="text-orange-600 hover:text-orange-900 flex items-center"
                          >
                            <XCircleIcon className="h-3 w-3 mr-1" />
                            Revoke
                          </button>
                        )}
                        {approval.status === 'revoked' && (
                          <button
                            onClick={() => {
                              setSelectedApproval(approval);
                              setShowViewModal(true);
                            }}
                            className="text-green-600 hover:text-green-900 flex items-center"
                          >
                            <CheckCircleIcon className="h-3 w-3 mr-1" />
                            Restore
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {filteredApprovals.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-600">No approval requests found</p>
          </div>
        )}

        {/* View Approval Modal */}
        {showViewModal && selectedApproval && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Approval Request Details</h2>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-6">
                {/* Dealer Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-3">Dealer Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium">{selectedApproval.dealerName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium flex items-center">
                        <EnvelopeIcon className="h-4 w-4 mr-1" />
                        {selectedApproval.dealerEmail}
                      </p>
                    </div>
                    {selectedApproval.phone && (
                      <div>
                        <p className="text-sm text-gray-600">Phone</p>
                        <p className="font-medium flex items-center">
                          <PhoneIcon className="h-4 w-4 mr-1" />
                          {selectedApproval.phone}
                        </p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedApproval.status)}`}>
                        {getStatusIcon(selectedApproval.status)}
                        <span className="ml-1">{selectedApproval.status}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Company Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-3">Company Information</h3>
                  <div className="space-y-2">
                    <p><span className="font-medium">Company:</span> {selectedApproval.company}</p>
                    {selectedApproval.businessType && (
                      <p><span className="font-medium">Business Type:</span> {selectedApproval.businessType}</p>
                    )}
                    {selectedApproval.gstNumber && (
                      <p><span className="font-medium">GST Number:</span> {selectedApproval.gstNumber}</p>
                    )}
                  </div>
                </div>

                {/* Address Information */}
                {selectedApproval.address && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Address Information</h3>
                    <div className="space-y-1">
                      <p className="flex items-start">
                        <MapPinIcon className="h-4 w-4 mr-1 mt-0.5" />
                        <span>
                          {selectedApproval.address.street && `${selectedApproval.address.street}, `}
                          {selectedApproval.address.city && `${selectedApproval.address.city}, `}
                          {selectedApproval.address.state && `${selectedApproval.address.state} `}
                          {selectedApproval.address.zipCode && `${selectedApproval.address.zipCode}`}
                          {selectedApproval.address.country && `, ${selectedApproval.address.country}`}
                        </span>
                      </p>
                    </div>
                  </div>
                )}

                {/* Request Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-3">Request Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Request Date</p>
                      <p className="font-medium">{formatDate(selectedApproval.createdAt)}</p>
                    </div>
                    {selectedApproval.reviewedAt && (
                      <div>
                        <p className="text-sm text-gray-600">Reviewed Date</p>
                        <p className="font-medium">{formatDate(selectedApproval.reviewedAt)}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Notes */}
                {selectedApproval.notes && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-2">Review Notes</h3>
                    <p className="text-gray-600">{selectedApproval.notes}</p>
                  </div>
                )}

                {/* Action Buttons for Pending Requests */}
                {selectedApproval.status === 'pending' && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Review Actions</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Review Notes (Optional)
                        </label>
                        <textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows="3"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Add any notes about this approval decision..."
                        />
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleApproveDealer(selectedApproval._id)}
                          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 flex items-center justify-center"
                        >
                          <CheckCircleIcon className="h-4 w-4 mr-2" />
                          Approve Dealer
                        </button>
                        <button
                          onClick={() => handleRejectDealer(selectedApproval._id)}
                          className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 flex items-center justify-center"
                        >
                          <XCircleIcon className="h-4 w-4 mr-2" />
                          Reject Dealer
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons for Approved Requests */}
                {selectedApproval.status === 'approved' && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Review Actions</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Review Notes (Optional)
                        </label>
                        <textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows="3"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Add any notes about this approval decision..."
                        />
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleRevokeDealer(selectedApproval._id)}
                          className="flex-1 bg-orange-600 text-white py-2 px-4 rounded-lg hover:bg-orange-700 flex items-center justify-center"
                        >
                          <XCircleIcon className="h-4 w-4 mr-2" />
                          Revoke Approval
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons for Revoked Requests */}
                {selectedApproval.status === 'revoked' && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Restore Access</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Restoration Notes (Optional)
                        </label>
                        <textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows="3"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Add any notes about restoring access..."
                        />
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleRestoreAccess(selectedApproval._id)}
                          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 flex items-center justify-center"
                        >
                          <CheckCircleIcon className="h-4 w-4 mr-2" />
                          Restore Access
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  onClick={() => setShowViewModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="fixed top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50">
            <div className="flex">
              <XMarkIcon className="h-5 w-5 mr-2" />
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-4 text-red-700 hover:text-red-900"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminApprovals; 