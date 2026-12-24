import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowLeft, FiArrowRight, FiCheckCircle, FiEye, FiEyeOff,
  FiAlertCircle, FiLock, FiSmartphone, FiUser,
} from "react-icons/fi";
import landscape from "../assets/sahyadri.webp";
import "./AuthForm.css";

function Brand() {
  return (
    <Link className="auth-brand" to="/">
      <svg viewBox="0 0 42 46" fill="none" aria-hidden="true">
        <path d="M8 32C1 12 26 13 36 4c6 22-6 39-22 33M5 42l13-17 5 5 8-12" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" />
        <path d="m26 18 8-4-1 9Z" fill="currentColor" />
        <circle cx="5" cy="41" r="4" fill="#e8a51e" />
      </svg>
      Digital Kisan Hub
    </Link>
  );
}

export function AuthField({ name, label, type = "text", error, ...props }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const isPhone = type === "tel";
  const Icon = isPassword ? FiLock : isPhone ? FiSmartphone : FiUser;
  const id = `auth-${name}`;

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input">
        <Icon aria-hidden="true" />
        {isPhone && <span className="auth-prefix">+91</span>}
        <input
          {...props}
          name={name}
          id={id}
          type={isPassword && visible ? "text" : type}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {isPassword && (
          <button
            className="auth-reveal"
            type="button"
            disabled={props.disabled}
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
          </button>
        )}
      </div>
      {error && <p className="auth-error" role="alert" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export function AuthForm({ signup, onSubmit, pending, success, error, retry, children }) {
  const action = signup ? "Create account" : "Log in";

  return (
    <main className="auth-page">
      <div className="auth-landscape">
        <img src={landscape} alt="" fetchPriority="high" />
        <Brand />
        <div className="auth-caption">
          <p>Track. Plan. <em>Grow.</em></p>
          <span>Local mandi prices, weather forecasts and government schemes in one place.</span>
        </div>
      </div>

      <section className="auth-panel" aria-labelledby="auth-title">
        <Link className="auth-back" to="/"><FiArrowLeft aria-hidden="true" /> Back to home</Link>
        <div className="auth-content">
          <h1 id="auth-title">{signup ? "Create your account" : "Welcome back"}</h1>
          <p className="auth-intro">
            {signup ? "Sign up with your mobile number to get started." : "Log in to your Digital Kisan Hub dashboard."}
          </p>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            {children}
            {error && (
              <p className="auth-error auth-notice" role="alert">
                <FiAlertCircle aria-hidden="true" />{error}
              </p>
            )}
            {success ? (
              <p className="auth-success auth-notice" role="status">
                <FiCheckCircle aria-hidden="true" />
                {signup ? "Account created!" : "Logged in!"} Opening your dashboard…
              </p>
            ) : (
              <button type="submit" className="auth-submit" disabled={pending}>
                {pending ? (signup ? "Saving…" : "Logging in…") : retry ? "Retry saving profile" : action}
                {!pending && <FiArrowRight aria-hidden="true" />}
              </button>
            )}
          </form>

          {!pending && !success && (
            <p className="auth-switch">
              {signup ? "Already have an account?" : "New to Digital Kisan Hub?"}{" "}
              <Link to={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Create an account"}</Link>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
