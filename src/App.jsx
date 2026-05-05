import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [userName, setUserName] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function getUser() {
      try {
        const params = new URLSearchParams(window.location.search);
        const initData = params.toString();

        if (!initData) {
          setUserName('Guest');
          setLoading(false);
          return;
        }

        const response = await fetch(`/api/user?${initData}`);
        
        if (!response.ok) {
          throw new Error('Auth failed');
        }

        const data = await response.json();
        setUserName(data.first_name || `User ${data.id}`);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getUser();
  }, []);

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <h1>Loading...</h1>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="container">
          <h1>Hello World</h1>
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <h1>Hello World</h1>
        <p>Welcome, {userName}!</p>
      </div>
    </div>
  )
}

export default App
