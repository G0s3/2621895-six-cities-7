import { FormEvent, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../store/hooks';
import { loginAction } from '../../store/api-actions';
import { CITIES } from '../../constants/constants';
import { cityChangeAction } from '../../store/actions/action';

const isValidPassword = (password: string): boolean =>
  /[a-zA-Z]/.test(password) && /[0-9]/.test(password);

const LoginPage = () => {
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [hasError, setHasError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const randomCity = useMemo(
    () => CITIES[Math.floor(Math.random() * CITIES.length)],
    [],
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHasError(false);
    setPasswordError(false);

    const password = passwordRef.current?.value ?? '';
    if (!isValidPassword(password)) {
      setPasswordError(true);
      return;
    }

    try {
      await dispatch(
        loginAction({
          email: emailRef.current?.value ?? '',
          password,
        }),
      ).unwrap();
      navigate('/');
    } catch {
      setHasError(true);
    }
  };

  const handleCityClick = () => {
    dispatch(cityChangeAction(randomCity));
    navigate('/');
  };

  return (
    <div className="page page--gray page--login">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
                <img
                  className="header__logo"
                  src="img/logo.svg"
                  alt="6 cities logo"
                  width="81"
                  height="41"
                />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form
              className="login__form form"
              action="#"
              method="post"
              onSubmit={(e) => void handleSubmit(e)}
            >
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">E-mail</label>
                <input
                  ref={emailRef}
                  className="login__input form__input"
                  type="email"
                  name="email"
                  placeholder="Email"
                  required
                />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">Password</label>
                <input
                  ref={passwordRef}
                  className="login__input form__input"
                  type="password"
                  name="password"
                  placeholder="Password"
                  required
                />
              </div>
              <button
                className="login__submit form__submit button"
                type="submit"
              >
                Sign in
              </button>
              {passwordError && (
                <p style={{ color: 'red', marginTop: '10px' }}>
                  Password must contain at least one letter and one digit.
                </p>
              )}
              {hasError && (
                <p style={{ color: 'red', marginTop: '10px' }}>
                  Invalid email or password. Please try again.
                </p>
              )}
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <a
                className="locations__item-link"
                href="#"
                data-testid="city-quick-link"
                onClick={(e) => {
                  e.preventDefault();
                  handleCityClick();
                }}
              >
                <span>{randomCity}</span>
              </a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
