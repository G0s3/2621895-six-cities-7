import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PrivateRoute } from './private-route';

const renderPrivateRoute = (authorizationStatus: boolean) =>
  render(
    <MemoryRouter initialEntries={['/favorites']}>
      <Routes>
        <Route
          path="/favorites"
          element={
            <PrivateRoute authorizationStatus={authorizationStatus}>
              <div>Protected Content</div>
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<div>Login Page</div>} />
      </Routes>
    </MemoryRouter>,
  );

describe('PrivateRoute', () => {
  it('renders children when user is authorized', () => {
    renderPrivateRoute(true);
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });

  it('redirects to "/login" when user is not authorized', () => {
    renderPrivateRoute(false);
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });
});
