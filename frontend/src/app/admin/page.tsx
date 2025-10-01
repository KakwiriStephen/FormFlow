'use client';

import React, { useState, useEffect } from 'react';
import { FormTemplate, FormSubmission } from '@/types';
import { formTemplatesApi, formSubmissionsApi, publicFormsApi } from '@/services/api';
import FormList from '@/components/admin/FormList';
import FormBuilder from '@/components/admin/FormBuilder';
import SubmissionList from '@/components/admin/SubmissionList';
import SubmissionModal from '@/components/admin/SubmissionModal';
import LoginForm from '@/components/auth/LoginForm';
import { useAuth } from '@/hooks/useAuth';
import { Plus, FileText, Users, BarChart3, LogOut } from 'lucide-react';

type ViewMode = 'forms' | 'submissions' | 'create' | 'edit';

export default function AdminPage() {
  const { user, isLoading: authLoading, login, logout, isAuthenticated } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>('forms');
  const [forms, setForms] = useState<FormTemplate[]>([]);
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [selectedForm, setSelectedForm] = useState<FormTemplate | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<FormSubmission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string>('');

  useEffect(() => {
    console.log('Auth state changed:', { isAuthenticated, authLoading, user });
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const handleLogin = async (credentials: { username: string; password: string }) => {
    setLoginError('');
    const success = await login(credentials);
    if (!success) {
      setLoginError('Invalid username or password');
    }
  };

  const loadData = async () => {
    try {
      setIsLoading(true);
      console.log('Loading data...');
      // Now use the authenticated endpoints for full functionality
      const [formsData, submissionsData] = await Promise.all([
        formTemplatesApi.getAll(),
        formSubmissionsApi.getAll()
      ]);
      console.log('Data loaded:', { forms: formsData.length, submissions: submissionsData.length });
      setForms(formsData);
      setSubmissions(submissionsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateForm = async (data: any) => {
    try {
      setIsSubmitting(true);
      const newForm = await formTemplatesApi.create(data);
      setForms(prev => [newForm, ...prev]);
      setViewMode('forms');
    } catch (error) {
      console.error('Error creating form:', error);
      alert('Error creating form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateForm = async (data: any) => {
    if (!selectedForm) return;
    
    try {
      setIsSubmitting(true);
      const updatedForm = await formTemplatesApi.update(selectedForm.id, data);
      setForms(prev => prev.map(form => form.id === selectedForm.id ? updatedForm : form));
      setViewMode('forms');
      setSelectedForm(null);
    } catch (error) {
      console.error('Error updating form:', error);
      alert('Error updating form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteForm = async (formId: number) => {
    if (!confirm('Are you sure you want to delete this form? This action cannot be undone.')) {
      return;
    }
    
    try {
      await formTemplatesApi.delete(formId);
      setForms(prev => prev.filter(form => form.id !== formId));
    } catch (error) {
      console.error('Error deleting form:', error);
      alert('Error deleting form. Please try again.');
    }
  };

  const handleEditForm = (form: FormTemplate) => {
    setSelectedForm(form);
    setViewMode('edit');
  };

  const handleViewSubmissions = async (formId: number) => {
    try {
      setIsLoading(true);
      const formSubmissions = await formSubmissionsApi.getByForm(formId);
      setSubmissions(formSubmissions);
      setViewMode('submissions');
    } catch (error) {
      console.error('Error loading submissions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewSubmissionDetails = (submission: FormSubmission) => {
    setSelectedSubmission(submission);
  };

  const handleMarkProcessed = async (submissionId: number) => {
    try {
      await formSubmissionsApi.markProcessed(submissionId);
      setSubmissions(prev => prev.map(sub => 
        sub.id === submissionId ? { 
          ...sub, 
          is_processed: true, 
          processed_at: new Date().toISOString() 
        } : sub
      ));
    } catch (error) {
      console.error('Error marking submission as processed:', error);
      alert('Error updating submission. Please try again.');
    }
  };

  const getStats = () => {
    const totalForms = forms.length;
    const activeForms = forms.filter(form => form.is_active).length;
    const totalSubmissions = submissions.length;
    const pendingSubmissions = submissions.filter(sub => !sub.is_processed).length;
    
    return { totalForms, activeForms, totalSubmissions, pendingSubmissions };
  };

  const stats = getStats();

  // Show loading spinner while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8 text-white animate-pulse" />
          </div>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return <LoginForm onLogin={handleLogin} error={loginError} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Navigation Header */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  FormFlow Admin
                </span>
                <p className="text-xs text-gray-500 -mt-1">Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Welcome back,</p>
                <p className="text-sm text-gray-600">{user?.username}</p>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-medium rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden mb-12">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-indigo-600/5 to-purple-600/10"></div>
          <div className="relative">
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                  Admin Dashboard
                </span>
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Manage your onboarding forms, track submissions, and monitor performance
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-200/50 hover:border-blue-300/50 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Forms</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalForms}</p>
                <p className="text-xs text-gray-500 mt-1">All forms created</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <FileText className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
          
          <div className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-200/50 hover:border-green-300/50 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Active Forms</p>
                <p className="text-3xl font-bold text-gray-900">{stats.activeForms}</p>
                <p className="text-xs text-gray-500 mt-1">Currently live</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
          
          <div className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-200/50 hover:border-purple-300/50 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Submissions</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalSubmissions}</p>
                <p className="text-xs text-gray-500 mt-1">All time</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
          
          <div className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-200/50 hover:border-yellow-300/50 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pendingSubmissions}</p>
                <p className="text-xs text-gray-500 mt-1">Awaiting review</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-2 border border-gray-200/50 shadow-lg">
            <nav className="flex space-x-2">
              {[
                { key: 'forms', label: 'Forms', icon: FileText, color: 'blue' },
                { key: 'submissions', label: 'Submissions', icon: Users, color: 'purple' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setViewMode(tab.key as ViewMode)}
                  className={`flex-1 py-3 px-6 rounded-xl font-semibold text-sm flex items-center justify-center transition-all duration-200 ${
                    viewMode === tab.key
                      ? `bg-gradient-to-r from-${tab.color}-500 to-${tab.color}-600 text-white shadow-lg transform scale-105`
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  }`}
                >
                  <tab.icon className="h-5 w-5 mr-2" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white/50 backdrop-blur-sm rounded-3xl shadow-xl border border-gray-200/50 p-8">
          {viewMode === 'forms' && (
            <div>
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Forms Management</h2>
                  <p className="text-gray-600">Create, edit, and manage your onboarding forms</p>
                </div>
                <button
                  onClick={() => setViewMode('create')}
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Create New Form
                </button>
              </div>
              <FormList
                forms={forms}
                onEdit={handleEditForm}
                onDelete={handleDeleteForm}
                onViewSubmissions={handleViewSubmissions}
                isLoading={isLoading}
              />
            </div>
          )}

          {viewMode === 'submissions' && (
            <div>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Submissions</h2>
                <p className="text-gray-600">Review and manage form submissions from users</p>
              </div>
              <SubmissionList
                submissions={submissions}
                onViewDetails={handleViewSubmissionDetails}
                onMarkProcessed={handleMarkProcessed}
                isLoading={isLoading}
              />
            </div>
          )}

          {viewMode === 'create' && (
            <div>
              <div className="flex items-center mb-8">
                <button
                  onClick={() => setViewMode('forms')}
                  className="mr-6 inline-flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Forms
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Create New Form</h2>
                  <p className="text-gray-600">Design a new onboarding form for your users</p>
                </div>
              </div>
              <FormBuilder
                onSubmit={handleCreateForm}
                isLoading={isSubmitting}
              />
            </div>
          )}

          {viewMode === 'edit' && selectedForm && (
            <div>
              <div className="flex items-center mb-8">
                <button
                  onClick={() => setViewMode('forms')}
                  className="mr-6 inline-flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Forms
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Edit Form: {selectedForm.name}</h2>
                  <p className="text-gray-600">Modify your form configuration and fields</p>
                </div>
              </div>
              <FormBuilder
                initialData={selectedForm}
                onSubmit={handleUpdateForm}
                isLoading={isSubmitting}
              />
            </div>
          )}
        </div>
      </div>

      {/* Submission Modal */}
      <SubmissionModal
        submission={selectedSubmission}
        isOpen={!!selectedSubmission}
        onClose={() => setSelectedSubmission(null)}
      />
    </div>
  );
}
