import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
export default function Password({ create = false }: { create?: boolean }) {
  const [visible, set] = useState(false);
  return (
    <div className="field">
      <label htmlFor="pwd">{create ? "Choose a password" : "Password"}</label>
      <div className="secret">
        <input
          type={visible ? "text" : "password"}
          name="password"
          id="pwd"
          required
          minLength={create ? 8 : 1}
          placeholder={create ? "At least 8 characters" : "••••••••••••"}
          autoComplete={create ? "new-password" : "current-password"}
        />
        <button
          className="icon"
          type="button"
          onClick={() => set(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={22} /> : <Eye size={22} />}
        </button>
      </div>
    </div>
  );
}
