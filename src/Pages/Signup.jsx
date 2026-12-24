import { useEffect, useState } from "react";
import { AuthForm, AuthField } from "../Components/AuthForm";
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
    error: error?.field === name ? error.message : undefined,
  });

  return (
    <AuthForm
      signup
      onSubmit={handleSubmit}
      pending={submitting}
      success={success}
      retry={Boolean(pendingUid)}
      error={!error?.field && error?.message}
    >
      <div className="auth-names">
        <AuthField {...fieldProps("firstName")} label="First name" placeholder="First name" autoComplete="given-name" />
        <AuthField {...fieldProps("lastName")} label="Last name" placeholder="Last name" autoComplete="family-name" />
      </div>
      <AuthField
        {...fieldProps("phone")}
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="10-digit mobile number"
      />
      <AuthField
        {...fieldProps("password")}
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 6 characters"
      />
    </AuthForm>
  );
};

export default Signup;
