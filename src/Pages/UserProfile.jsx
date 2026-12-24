import { useEffect, useState } from "react";
import { auth, db } from "../firebase/firebase";
import { doc, setDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { FiCamera, FiSave, FiLogOut, FiUser } from "react-icons/fi";
import axios from "axios";
import { Panel } from "../Components/Panel";

export default function UserProfile() {
  const { account } = useOutletContext();
  if (account.loading) return <p role="status">Loading your profile…</p>;
  if (account.failed) return <p role="alert">Unable to load your profile. Please reload the page.</p>;
  if (!account.uid) return <Link className="hub-button" to="/login">Log in to view your profile</Link>;
  return <ProfileEditor key={account.uid} />;
}

function ProfileEditor() {
  const { account, setAccount, districts } = useOutletContext();
  const [details, setDetails] = useState(() => ({
    firstName: "", lastName: "", phone: "", email: "", district: "", profileImage: "",
    ...account.profile, dob: (account.profile.dob || "").slice(0, 10),
  }));
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const field = name => ({
    value: details[name],
    name,
    onChange: e => {
      setMessage("");
      setDetails({ ...details, [name]: e.target.value });
    },
  });

  const save = async e => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setMessage("");
    try {
      let profileImage = details.profileImage;
      if (photo) {
        const form = new FormData();
        form.append("file", photo);
        form.append("upload_preset", "kisan_unsigned");
        form.append("cloud_name", "dgve1t8bu");
        const result = await axios.post("https://api.cloudinary.com/v1_1/dgve1t8bu/image/upload", form);
        profileImage = result.data.secure_url;
      }
      const update = { ...details, profileImage };
      if (update.dob === account.profile.dob?.slice(0, 10)) update.dob = account.profile.dob;
      if (auth.currentUser?.uid !== account.uid) throw new Error("Session changed");
      await setDoc(doc(db, "users", account.uid), update, { merge: true });
      setAccount(previous => previous.uid === account.uid ? { ...previous, profile: update } : previous);
      setDetails({ ...details, profileImage });
      setPhoto(null);
      setMessage("Changes saved.");
    } catch {
      setMessage("Your changes could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch {
      setMessage("Unable to log out. Please try again.");
    }
  };

  const image = photo ? preview : details.profileImage;
  return (
    <div className="profile-page">
      <h1>My profile</h1>
      <form onSubmit={save}>
        <fieldset className="profile-layout" disabled={saving}>
          <div className="profile-card hub-panel">
            <div className="profile-photo">{image ? <img src={image} alt="Profile" /> : <FiUser />}</div>
            <h2>{details.firstName} {details.lastName}</h2>
            <label className="text-link"><FiCamera />Change photo
              <input type="file" accept="image/*" onChange={e => {
                if (e.target.files[0]) { setPhoto(e.target.files[0]); setMessage(""); }
              }} />
            </label>
            <button type="button" onClick={logout}><FiLogOut />Log out</button>
          </div>
          <Panel title="Personal details" icon={FiUser}>
            <div className="details-grid">
              <label>First name<input {...field("firstName")} autoComplete="given-name" /></label>
              <label>Last name<input {...field("lastName")} autoComplete="family-name" /></label>
              <label>Date of birth<input {...field("dob")} type="date" /></label>
              <label>District<select {...field("district")}>
                <option value="">Select a district</option>
                {districts.map(d => <option key={d}>{d}</option>)}
              </select></label>
              <label>Contact number<input {...field("phone")} type="tel" pattern="[0-9]{10}" /></label>
              <label>Email address<input {...field("email")} type="email" /></label>
            </div>
            <p className="market-note">Editing your contact details won’t change your login number.</p>
            <div className="profile-actions">
              <span role="status">{message}</span>
              <button className="hub-button" type="submit"><FiSave />{saving ? "Saving…" : "Save changes"}</button>
            </div>
          </Panel>
        </fieldset>
      </form>
    </div>
  );
}
