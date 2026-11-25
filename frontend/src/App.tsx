import styles from "./App.module.css";
import { useBackendHealth } from "./useBackendHealth";

function App() {
  const health = useBackendHealth();

  return (
    <>
      <h1>CRUD</h1>
      <p className={`${styles.status} ${styles[health.state]}`} role="status">
        {health.state === "loading" && "Checking backend…"}
        {health.state === "ok" && `Backend status: ${health.data.status}`}
        {health.state === "error" && `Backend unreachable: ${health.message}`}
      </p>
    </>
  );
}

export default App;
