import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "../components/Input";
import Button from "../components/Button";

export default function Login({ auth }) {
  const nav = useNavigate();
  const [email, setEmail] = useState("freelancer@demo.com");
  const [password, setPassword] = useState("12345678");
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const r = await auth.login(email, password);
      if (r.ok) nav("/");
      else setError("Invalid login");
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="app-shell grid place-items-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-slate-900">Login</h1>
          {/* <p className="mt-1 text-sm text-slate-600"> Create your own.</p> */}
          <div className="mt-3 rounded-2xl bg-brand-50 p-3 text-s text-brand-800">
             Create your own.
          </div>
        </div>

        {error ? <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

        <form onSubmit={onSubmit} className="space-y-3">
          <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button className="w-full">Login</Button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          New here? <Link className="text-brand-700 hover:underline" to="/register">Create account</Link>
        </p>
      </div>
    </div>
  );
}
