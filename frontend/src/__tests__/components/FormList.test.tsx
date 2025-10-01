/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { FormList } from '@/components/client/FormList';
import { FormTemplate } from '@/types';

// Mock the API
jest.mock('@/services/api', () => ({
  publicFormsApi: {
    getForms: jest.fn(),
    submit: jest.fn(),
  },
}));

const mockForms: FormTemplate[] = [
  {
    id: 1,
    name: 'Test Form',
    description: 'Test Description',
    is_active: true,
    fields: [
      {
        id: 1,
        field_name: 'full_name',
        field_type: 'text',
        label: 'Full Name',
        placeholder: 'Enter your name',
        help_text: 'Please enter your full name',
        is_required: true,
        is_visible: true,
        order: 0,
        configuration: {},
        conditional_logic: {},
      },
    ],
    submission_count: 5,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    created_by: 1,
    created_by_name: 'admin',
  },
];

describe('FormList', () => {
  const mockOnSelectForm = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders form list correctly', () => {
    render(
      <FormList 
        forms={mockForms} 
        onSelectForm={mockOnSelectForm} 
      />
    );
    
    expect(screen.getByText('Test Form')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('5 submissions')).toBeInTheDocument();
  });
  
  it('calls onSelectForm when form is clicked', () => {
    render(
      <FormList 
        forms={mockForms} 
        onSelectForm={mockOnSelectForm} 
      />
    );
    
    fireEvent.click(screen.getByText('Test Form'));
    expect(mockOnSelectForm).toHaveBeenCalledWith(mockForms[0]);
  });
  
  it('shows loading state', () => {
    render(<FormList forms={[]} onSelectForm={mockOnSelectForm} isLoading={true} />);
    
    // Check for loading skeleton elements
    const loadingElements = screen.getAllByTestId('loading-skeleton');
    expect(loadingElements.length).toBeGreaterThan(0);
  });
  
  it('shows empty state when no forms', () => {
    render(<FormList forms={[]} onSelectForm={mockOnSelectForm} />);
    
    expect(screen.getByText('No forms available')).toBeInTheDocument();
  });

  it('displays search and filter controls when there are many forms', () => {
    const manyForms = Array.from({ length: 10 }, (_, i) => ({
      ...mockForms[0],
      id: i + 1,
      name: `Form ${i + 1}`,
    }));

    render(
      <FormList 
        forms={manyForms} 
        onSelectForm={mockOnSelectForm} 
      />
    );
    
    expect(screen.getByPlaceholderText('Search forms...')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Sort by Name')).toBeInTheDocument();
  });

  it('filters forms based on search term', () => {
    const multipleForms = [
      mockForms[0],
      {
        ...mockForms[0],
        id: 2,
        name: 'Another Form',
        description: 'Different description',
      },
    ];

    render(
      <FormList 
        forms={multipleForms} 
        onSelectForm={mockOnSelectForm} 
      />
    );
    
    const searchInput = screen.getByPlaceholderText('Search forms...');
    fireEvent.change(searchInput, { target: { value: 'Test' } });
    
    expect(screen.getByText('Test Form')).toBeInTheDocument();
    expect(screen.queryByText('Another Form')).not.toBeInTheDocument();
  });

  it('sorts forms correctly', () => {
    const multipleForms = [
      { ...mockForms[0], id: 1, name: 'Z Form', submission_count: 1 },
      { ...mockForms[0], id: 2, name: 'A Form', submission_count: 5 },
    ];

    render(
      <FormList 
        forms={multipleForms} 
        onSelectForm={mockOnSelectForm} 
      />
    );
    
    const sortSelect = screen.getByDisplayValue('Sort by Name');
    fireEvent.change(sortSelect, { target: { value: 'name' } });
    
    const formCards = screen.getAllByTestId('form-card');
    expect(formCards[0]).toHaveTextContent('A Form');
    expect(formCards[1]).toHaveTextContent('Z Form');
  });
});
