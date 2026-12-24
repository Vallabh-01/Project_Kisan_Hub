import { useEffect, useState } from "react";
import "./Signup.css";
import logo from "../assets/logo_only.png";
import bgImage from "../assets/floral.jpg";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { validateSignup } from "../utils/validateSignup";

const authErrors = {
  "auth/email-already-in-use": "This mobile number is already registered. Please log in.",
  "auth/network-request-failed": "Check your internet connection and try again.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/password-does-not-meet-requirements": "Please choose a stronger password.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
};

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", phone: "", password: "",
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingUid, setPendingUid] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => navigate("/dashboard", { replace: true }), 2000);
    return () => clearTimeout(timer);
  }, [success, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (!error?.field || error.field === name) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || success) return;

    const invalid = validateSignup(formData);
    if (invalid) {
      setError(invalid);
      e.currentTarget.elements.namedItem(invalid.field).focus();
      return;
    }

    setError(null);
    setSubmitting(true);
    const { phone, password, firstName, lastName } = formData;
    const email = `${phone}@kisanhub.com`;

    // Auth signs the new user in before Firestore saves their profile.
    // On a failed write, retry only that write for the same user.
    let uid = pendingUid;
    if (!uid) {
      try {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        uid = user.uid;
        setPendingUid(uid);
      } catch (err) {
        setError({ message: authErrors[err.code] || "Could not create your account. Please try again." });
        setSubmitting(false);
        return;
      }
    }

    try {
      if (auth.currentUser?.uid !== uid) {
        setError({ message: "Your session changed. Please log in again." });
        return;
      }
      await setDoc(doc(db, "users", uid), {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone,
        email,
      });
      setSuccess(true);
    } catch {
      setError({ message: "Account created, but your profile was not saved. Please retry." });
    } finally {
      setSubmitting(false);
    }
  };

  const locked = submitting || success || Boolean(pendingUid);
  const fieldProps = (name) => ({
    name,
    value: formData[name],
    onChange: handleChange,
    disabled: locked,
    required: true,
    "aria-invalid": error?.field === name,
    "aria-describedby": error?.field === name ? "signup-error" : undefined,
  });

  return (
    <div className="signup-page" style={{ backgroundImage: `url(${bgImage})` }}>
      <div className="signup-form-container">
        <img src={logo} alt="Logo" className="signup-logo" />
        <h2>🌾 <span>Create Your Account</span></h2>

        <form className="signup-form" onSubmit={handleSubmit} noValidate>
          <input
            {...fieldProps("firstName")}
            type="text"
            placeholder="First Name"
            autoComplete="given-name"
          />
          <input
            {...fieldProps("lastName")}
            type="text"
            placeholder="Last Name"
            autoComplete="family-name"
          />
          <input
            {...fieldProps("phone")}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="Mobile Number (10 digits)"
          />
          <input
            {...fieldProps("password")}
            type="password"
            autoComplete="new-password"
            placeholder="Password (6+ characters)"
          />

          {error && <p id="signup-error" className="error-msg" role="alert">{error.message}</p>}
          {success ? (
            <p className="success-msg" role="status">Account created successfully! Opening your dashboard…</p>
          ) : (
            <button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : pendingUid ? "Retry saving profile" : "Create My Account"}
            </button>
          )}
          {!submitting && !success && (
            <p className="login-link">Already registered? <a href="/login">Login here</a></p>
          )}
        </form>
      </div>
    </div>
  );
};

export default Signup;
