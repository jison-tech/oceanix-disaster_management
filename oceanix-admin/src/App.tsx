import "./App.css";
import firebaseApp from "./services/firebase";

export default function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>OCEANIX Admin</h1>
      <p>Firebase connected ✅</p>
      <p>
        Project ID: <b>{firebaseApp.options.projectId}</b>
      </p>
    </div>
  );
}