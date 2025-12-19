import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Admin from '../Admin';

// Mock the usePuterAuth hook
jest.mock('../../lib/puterAuth', () => ({
  usePuterAuth: () => ({
    user: {
      id: 'admin-user-id',
      username: 'Admin User',
      email: 'admin@test.com',
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
    loading: false,
  }),
}));

// Mock the puter functions
jest.mock('../../lib/puter', () => ({
  getPendingHotels: jest.fn().mockResolvedValue([]),
  updateHotelStatus: jest.fn().mockResolvedValue({ success: true }),
  getAllHotels: jest.fn().mockResolvedValue([]),
  getHotel: jest.fn().mockResolvedValue(null),
  getAllUsers: jest.fn().mockResolvedValue([]),
  getPendingTourGuides: jest.fn().mockResolvedValue([]),
  updateTourGuideVerificationStatus: jest.fn().mockResolvedValue({ success: true }),
  getTourGuide: jest.fn().mockResolvedValue(null),
}));

// Mock the email service
jest.mock('../../lib/emailService', () => ({
  emailService: {
    sendHotelApprovalNotification: jest.fn().mockResolvedValue(true),
    sendEmail: jest.fn().mockResolvedValue(true),
  },
}));

describe('Admin', () => {
  const renderWithRouter = (component: React.ReactNode) => {
    return render(<MemoryRouter>{component}</MemoryRouter>);
  };

  test('renders admin dashboard for admin user', () => {
    renderWithRouter(<Admin />);
    
    // Check if the admin dashboard header is rendered
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });

  test('shows admin badge for admin user', () => {
    renderWithRouter(<Admin />);
    
    expect(screen.getByText('Administrator')).toBeInTheDocument();
  });
});