import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAppSelector } from './store/hooks';
import { PrivateRoute } from './components/private-route.tsx/private-route';
import MainPage from './pages/main-page/main-page';
import LoginPage from './pages/login-page/login-page';
import FavoritesPage from './pages/favorites-page/favorites-page';
import { NotFoundPage } from './pages/not-found-page/not-found-page';
import OfferPage from './pages/offer-page/offer-page';
import { ErrorMessage } from './components/error-message/error-message';
import { Spinner } from './components/spinner/spinner';
import { AuthorizationStatus } from './types';
import {
  selectHasError,
  selectIsLoading,
  selectAuthorizationStatus,
} from './store/selectors';

export const App = () => {
  const hasError = useAppSelector(selectHasError);
  const isLoading = useAppSelector(selectIsLoading);
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);

  if (hasError) {
    return <ErrorMessage />;
  }

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route
          path="/login"
          element={
            authorizationStatus === AuthorizationStatus.Auth
              ? <Navigate to="/" replace />
              : <LoginPage />
          }
        />
        <Route
          path="/favorites"
          element={
            <PrivateRoute
              authorizationStatus={
                authorizationStatus === AuthorizationStatus.Auth
              }
            >
              <FavoritesPage />
            </PrivateRoute>
          }
        />
        <Route path="/offer/:id" element={<OfferPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};
