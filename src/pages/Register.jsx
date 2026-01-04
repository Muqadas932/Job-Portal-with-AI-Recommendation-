import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "../components/Input";
import Button from "../components/Button";

export default function Register({ auth }) {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("freelancer");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const r = await auth.register(name, email, password, role);
      if (r.ok) nav("/");
      else setError("Register failed");
    } catch (err) {
      setError(err?.response?.data?.message || "Register failed");
    }
  };

  return (
    <div className="app-shell grid place-items-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-slate-900">Create account</h1>
          <p className="mt-1 text-sm text-slate-600">Choose Freelancer or Client.</p>
        </div>

        {error ? <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

        <form onSubmit={onSubmit} className="space-y-3">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="block">
            <span className="mb-1 block text-sm text-slate-600">Role</span>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="freelancer">Freelancer</option>
              <option value="client">Client</option>
            </select>
          </label>
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button className="w-full">Create</Button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          Already have an account? <Link className="text-brand-700 hover:underline" to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
