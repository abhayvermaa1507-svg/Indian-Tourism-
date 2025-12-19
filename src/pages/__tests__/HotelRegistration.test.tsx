import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HotelRegistration from '../HotelRegistration';

// Mock the usePuterAuth hook
jest.mock('../../lib/puterAuth', () => ({
  usePuterAuth: () => ({
    user: {
      id: 'test-user-id',
      username: 'Test Hotel Manager',
      email: 'manager@test.com',
      role: 'tourist',
      createdAt: new Date().toISOString(),
    },
    loading: false,
  }),
}));

// Mock the puter functions
jest.mock('../../lib/puter', () => ({
  puterUploadFile: jest.fn().mockResolvedValue({ success: true, path: 'test-path' }),
  generateId: jest.fn().mockReturnValue('test-id'),
  saveHotel: jest.fn().mockResolvedValue({ success: true }),
  emailService: {
    sendHotelRegistrationConfirmation: jest.fn().mockResolvedValue(true),
  },
}));

describe('HotelRegistration', () => {
  const renderWithRouter = (component: React.ReactNode) => {
    return render(<MemoryRouter>{component}</MemoryRouter>);
  };

  test('renders hotel registration form', () => {
    renderWithRouter(<HotelRegistration />);
    
    // Check if the form title is rendered
    expect(screen.getByText('Hotel Registration')).toBeInTheDocument();
  });
});