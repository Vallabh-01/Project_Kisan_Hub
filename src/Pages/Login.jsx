import { useEffect, useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase/firebase";
import { AuthForm, AuthField } from "../Components/AuthForm";

const loginErrors = {
  "auth/network-request-failed": "Check your internet connection and try again.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
  "auth/invalid-credential": "Check your mobile number and password and try again.",
  "auth/wrong-password": "Check your mobile number and password and try again.",
  "auth/user-not-found": "Check your mobile number and password and try again.",
};

const Login = () => {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => navigate("/dashboard", { replace: true }), 2000);
    return () => clearTimeout(timer);
  }, [success, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (pending || success) return;

    // Keep older accounts accessible, even if the original signup allowed longer numbers.
    if (!phone.trim() || !password) {
      const field = !phone.trim() ? "phone" : "password";
      setError({ field, message: field === "phone" ? "Enter your mobile number." : "Enter your password." });
      e.currentTarget.elements.namedItem(field).focus();
      return;
    }

    setPending(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, `${phone.trim()}@kisanhub.com`, password);
      setSuccess(true);
    } catch (err) {
      setError({ message: loginErrors[err.code] || "Unable to log in. Please try again." });
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthForm
      onSubmit={handleLogin}
      pending={pending}
      success={success}
      error={!error?.field && error?.message}
    >
      <AuthField
        name="phone"
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="username"
        placeholder="Your mobile number"
        value={phone}
        disabled={pending || success}
        error={error?.field === "phone" && error.message}
        onChange={(e) => { setPhone(e.target.value); setError(null); }}
      />
      <AuthField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={password}
        disabled={pending || success}
        error={error?.field === "password" && error.message}
        onChange={(e) => { setPassword(e.target.value); setError(null); }}
      />
    </AuthForm>
  );
};

export default Login;
