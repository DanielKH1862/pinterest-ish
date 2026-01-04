import Head from "next/head";
import styles from "../styles/Home.module.css";
import { useState, useEffect } from "react";
import laravelService from "../lib/laravelService";

export default function Home() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch users from Laravel API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await laravelService.getUsers();
      setUsers(data);
    } catch (err) {
      setError("Failed to fetch users");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Load users when component mounts
  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className={styles.container}>
      <Head>
        <title>Next.js with Laravel API</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>
          Next.js connected to Laravel API
        </h1>

        <p className={styles.description}>
          Demonstrating connection to Laravel Docker container
        </p>

        <div className={styles.grid}>
          <div className={styles.card}>
            <h3>Users from Laravel API</h3>
            {loading && <p>Loading users...</p>}
            {error && <p className={styles.error}>{error}</p>}
            {!loading && !error && (
              <ul>
                {users.length > 0 ? (
                  users.map((user) => (
                    <li key={user.id}>
                      {user.name} - {user.email}
                    </li>
                  ))
                ) : (
                  <li>No users found</li>
                )}
              </ul>
            )}
            <button onClick={fetchUsers} disabled={loading}>
              Refresh Users
            </button>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>Connected to Laravel API running in Docker</p>
      </footer>
    </div>
  );
}