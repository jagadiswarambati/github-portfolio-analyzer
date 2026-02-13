import { useState } from 'react';
import Head from 'next/head';

export default function Home() {
  const [url, setUrl] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const analyzeProfile = async () => {
    if (!url) return alert("Please enter a URL");
    setLoading(true);
    const username = url.split('/').filter(Boolean).pop();
    
    try {
      const userRes = await fetch(`https://api.github.com/users/${username}`);
      const repoRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
      
      const profile = await userRes.json();
      const repos = await repoRes.json();

      // Mission Logic: Objective GitHub Portfolio Score 
      let score = 0;
      if (profile.bio) score += 15; 
      if (repos.length > 0) {
        const hasReadmes = repos.filter((r: any) => r.description || r.has_issues).length;
        score += Math.min(35, (hasReadmes / repos.length) * 35);
      }
      if (profile.public_repos > 5) score += 20;
      if (profile.followers > 0) score += 30;

      setData({ profile, repos, score: Math.round(score) });
    } catch (err) {
      alert("Error fetching profile. Check the username.");
    }
    setLoading(false);
  };

  return (
    <div style={{ backgroundColor: '#0f172a', color: 'white', minHeight: '100vh', padding: '40px', fontFamily: 'sans-serif' }}>
      <Head><title>GitHub Portfolio Analyzer</title></Head>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ color: '#60a5fa', textAlign: 'center' }}>GitHub Portfolio Analyzer</h1>
        <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '30px' }}>Turn Repositories into Recruiter-Ready Proof [cite: 5]</p>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input 
            style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#1e293b', color: 'white' }}
            placeholder="Enter GitHub URL (e.g. https://github.com/user)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button 
            onClick={analyzeProfile}
            style={{ padding: '12px 24px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {loading ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>

        {data && (
          <div style={{ backgroundColor: '#1e293b', padding: '30px', borderRadius: '16px', border: '1px solid #334155' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>Portfolio Score [cite: 23]</h2>
              <h2 style={{ color: '#4ade80' }}>{data.score}/100</h2>
            </div>

            <h3 style={{ color: '#60a5fa', marginTop: '20px' }}>Actionable Suggestions [cite: 25, 47]</h3>
            <ul style={{ lineHeight: '1.8' }}>
              <li>🚩 {data.score < 70 ? "Improve READMEs to signal skills clearly." : "Ensure projects highlight business impact."} [cite: 14, 18, 25]</li>
              {!data.profile.bio && <li>🚩 Add a bio to help recruiters evaluate your story. [cite: 12, 25]</li>}
              <li>💡 Use "Pinned Repositories" to highlight technical depth. [cite: 35, 63]</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}