import { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { useResource } from "../utils/useResource";
import Navbar from "./Navbar";

export default function HubLayout() {
  const { pathname } = useLocation();
  const markets = useResource("/data/maharashtra-mandi-full.json");
  const districts = useMemo(() => [...new Set(markets.data?.map(row => row.District))].sort(), [markets.data]);
  const [account, setAccount] = useState({ loading: true });

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async user => {
      if (!user) return setAccount({});
      setAccount({ loading: true });
      try {
        const snapshot = await getDoc(doc(db, "users", user.uid));
        if (active && auth.currentUser?.uid === user.uid) {
          setAccount({ uid: user.uid, profile: snapshot.data() || {} });
        }
      } catch {
        if (active && auth.currentUser?.uid === user.uid) setAccount({ failed: true });
      }
    });
    return () => { active = false; unsubscribe(); };
  }, []);

  return (
    <div className="hub">
      <Navbar districts={districts} profile={account.profile} />
      <main className="hub-width hub-main">
        <Outlet context={{ markets, districts, account, setAccount }} />
      </main>
    </div>
  );
}
