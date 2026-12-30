import { useEffect, useState } from "react";
import "./App.css";
import { supabaseKey, supabaseUrl } from "../shared/supabase";

export default function App() {
  const [status, setStatus] = useState("Checking connection...");

  useEffect(() => {
    fetch(`${supabaseUrl}/auth/v1/health`, { headers: { apikey: supabaseKey! } })
      .then((res) => setStatus(res.ok ? "Supabase connected ✅" : `Supabase error ${res.status}`))
      .catch(() => setStatus("Cannot reach Supabase"));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>OCEANIX Admin</h1>
      <p>{status}</p>
    </div>
  );
}
