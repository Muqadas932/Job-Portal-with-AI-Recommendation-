import { useEffect, useState } from "react";
import api from "../api/client";
import Input from "../components/Input";
import Textarea from "../components/Textarea";
import Button from "../components/Button";

const splitTags = (s) => s.split(",").map(x => x.trim()).filter(Boolean);

export default function Profile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [skillsText, setSkillsText] = useState("react, node, mongodb, tailwind");
  const [hourlyRate, setHourlyRate] = useState(15);
  const [location, setLocation] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get("/profile/me")
      .then((res) => {
        const p = res.data.profile || {};
        setTitle(p.title || "");
        setBio(p.bio || "");
        setSkillsText((p.skills || []).join(", "));
        setHourlyRate(p.hourlyRate || 15);
        setLocation(p.location || "");
      })
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    setMsg("");
    await api.put("/profile/me", {
      title,
      bio,
      skills: splitTags(skillsText.toLowerCase()),
      hourlyRate: Number(hourlyRate),
      location,
    });
    setSaving(false);
    setMsg("Profile saved. Best Matches will update automatically.");
  };

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-600">Improve your skills to get better AI matches.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} />
        <Input label="Skills (comma separated)" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Input label="Hourly rate" type="number" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} />
          <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>

        {msg ? <div className="rounded-xl bg-brand-50 p-3 text-sm text-brand-800">{msg}</div> : null}

        <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save Profile"}</Button>
      </div>
    </div>
  );
}
