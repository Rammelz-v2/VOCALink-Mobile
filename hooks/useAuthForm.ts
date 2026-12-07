import { useState } from "react";
import { router } from "expo-router";
import { useAuth } from "../contexts/AuthContext";
import { API_BASE_URL } from "../constants/api";
import { useCrossAlert } from "../components/CrossAlert";

// ─── Login ────────────────────────────────────────────────────
export function useLoginForm() {
  const { login } = useAuth();
  const showAlert = useCrossAlert();

  const [username,   setUsername]   = useState("");
  const [password,   setPassword]   = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [showPass,   setShowPass]   = useState(false);

  const toggleShowPass = () => setShowPass(v => !v);

  const handleLogin = async () => {
    if (!username || !password) {
      showAlert({ title: "Missing Info", message: "Please enter both your username/email and password." });
      return;
    }
    setLoading(true);
    try {
      await login(username, password);
    } catch {
      showAlert({ title: "Login Failed", message: "Invalid credentials. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return { username, setUsername, password, setPassword, rememberMe, setRememberMe, loading, showPass, toggleShowPass, handleLogin };
}

// ─── Signup ───────────────────────────────────────────────────
export function useSignupForm() {
  const { signup } = useAuth();
  const showAlert  = useCrossAlert();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  const toggleShowPass = () => setShowPass(v => !v);

  const handleSignup = async () => {
    if (!fullName || !username || !email || !password) {
      showAlert({ title: "Hold up!", message: "Please fill in all the fields." });
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      showAlert({ title: "Invalid Email", message: "Please enter a valid email address." });
      return;
    }
    if (password.length < 6) {
      showAlert({ title: "Weak Password", message: "Password must be at least 6 characters." });
      return;
    }
    setLoading(true);
    try {
      await signup(username, email, password, fullName);
      showAlert({
        title: "Account Created!",
        message: "You can now sign in.",
        buttons: [{ text: "Sign In", onPress: () => router.replace("/(auth)/login" as any) }],
      });
    } catch (error) {
      const err = error as any;
      const msg = err.response?.data?.detail || err.message || "Registration failed.";
      showAlert({ title: "Signup Failed", message: msg });
    } finally {
      setLoading(false);
    }
  };

  return { fullName, setFullName, username, setUsername, email, setEmail, password, setPassword, loading, showPass, toggleShowPass, handleSignup };
}

// ─── Forgot Password ──────────────────────────────────────────
export function useForgotPasswordForm() {
  const [email,   setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handleSend = async () => {
    const trimmed = email.trim();
    if (!trimmed || !/\S+@\S+\.\S+/.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not send reset code. Please try again.");
      router.push({ pathname: "/(auth)/reset-password" as any, params: { email: trimmed } });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { email, setEmail, loading, error, handleSend };
}

// ─── Reset Password ───────────────────────────────────────────
const RESEND_COOLDOWN = 60;

export function useResetPasswordForm(emailParam: string) {
  const showAlert = useCrossAlert();

  const [code,      setCode]      = useState("");
  const [newPass,   setNewPass]   = useState("");
  const [showPass,  setShowPass]  = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [resending, setResending] = useState(false);
  const [error,     setError]     = useState("");
  const [cooldown,  setCooldown]  = useState(0);

  const toggleShowPass = () => setShowPass(v => !v);

  // Countdown tick — driven externally via useEffect in the screen
  const tickCooldown = () => setCooldown(c => (c > 0 ? c - 1 : 0));

  const handleReset = async () => {
    if (code.length < 6) { setError("Please enter the 6-digit code."); return; }
    if (newPass.length < 6) { setError("Password must be at least 6 characters."); return; }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailParam, code, new_password: newPass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Reset failed. Try again.");
      showAlert({
        title: "Password Reset!",
        message: "Your password has been updated. You can now sign in.",
        buttons: [{ text: "Sign In", onPress: () => router.replace("/(auth)/login" as any) }],
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailParam }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Could not resend. Try again.");
      setCooldown(RESEND_COOLDOWN);
      showAlert({ title: "Code Resent", message: "A new 6-digit code has been sent to your email." });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  return { code, setCode, newPass, setNewPass, showPass, toggleShowPass, loading, resending, error, cooldown, tickCooldown, handleReset, handleResend };
}
