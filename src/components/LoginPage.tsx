import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';

const roleSecrets: Record<string, string> = {
  admin: 'Admin123',
  committee: 'Curcom123',
  chair: 'Deptchar123',
  registrar: 'Regis123',
};

export default function LoginPage() {
  const [name, setName] = useState('');
  const [role, setRole] = useState('admin');
  const [secret, setSecret] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (roleSecrets[role] === secret) {
      login(name, role);
    } else {
      setError('Invalid secret code for this role.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary p-4">
      <form onSubmit={handleSubmit} className="bg-[#0f2a96] p-12 rounded-3xl w-full max-w-md space-y-6">
        <h2 className="text-3xl font-bold text-white text-center">Login / Sign Up</h2>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <input 
          type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)}
          className="w-full p-4 rounded-lg bg-white/10 text-white placeholder-white/50 border border-white/20" required
        />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full p-4 rounded-lg bg-[#0f2a96] text-white border border-white/20">
          <option value="admin" className="text-primary">System Admin</option>
          <option value="committee" className="text-primary">Curriculum Committee</option>
          <option value="chair" className="text-primary">Department Chair</option>
          <option value="registrar" className="text-primary">Registrar</option>
        </select>
        <div className="relative">
          <input 
            type={showSecret ? "text" : "password"} placeholder="Secret Code" value={secret} onChange={(e) => setSecret(e.target.value)}
            className="w-full p-4 rounded-lg bg-white/10 text-white placeholder-white/50 border border-white/20 pr-12" required
          />
          <button type="button" onClick={() => setShowSecret(!showSecret)} className="absolute right-4 top-4 text-white/50">
            {showSecret ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        <button type="submit" className="w-full bg-accent text-primary font-bold p-4 rounded-lg uppercase transition-transform hover:scale-105">
          Access System
        </button>
      </form>
    </div>
  );
}
