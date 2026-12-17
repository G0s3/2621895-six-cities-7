import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import LoginPage from './login-page';
import { rootReducer } from '../../store/reducers/root-reducer';

vi.mock('../../store/api-actions', async () => {
  const actual = await vi.importActual<typeof import('../../store/api-actions')>('../../store/api-actions');
  return {
    ...actual,
    loginAction: vi.fn(() => ({
      type: 'user/login/fulfilled',
      unwrap: () => Promise.resolve(),
    })),
  };
});

const renderLoginPage = () => {
  const store = configureStore({ reducer: rootReducer });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </Provider>,
  );
};

describe('LoginPage', () => {
  beforeEach(async () => {
    const { loginAction } = await import('../../store/api-actions');
    vi.mocked(loginAction).mockClear();
    vi.mocked(loginAction).mockReturnValue({
      type: 'user/login/fulfilled',
      unwrap: () => Promise.resolve(),
    } as ReturnType<ReturnType<typeof loginAction>>);
  });

  it('renders sign-in heading', () => {
    renderLoginPage();
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('renders email and password inputs', () => {
    renderLoginPage();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
  });

  it('renders submit button', () => {
    renderLoginPage();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('dispatches loginAction with credentials on form submit', async () => {
    const { loginAction } = await import('../../store/api-actions');
    renderLoginPage();
    await userEvent.type(screen.getByPlaceholderText('Email'), 'user@test.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(vi.mocked(loginAction)).toHaveBeenCalledWith({
      email: 'user@test.com',
      password: 'password123',
    });
  });

  it('shows error message when login fails', async () => {
    const { loginAction } = await import('../../store/api-actions');
    vi.mocked(loginAction).mockReturnValue({
      type: 'user/login/rejected',
      unwrap: () => Promise.reject(new Error('Invalid credentials')),
    } as ReturnType<ReturnType<typeof loginAction>>);

    renderLoginPage();
    await userEvent.type(screen.getByPlaceholderText('Email'), 'bad@test.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'wrongpass');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
  });
});
