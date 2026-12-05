"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  authRequest,
  MemberRequestError,
} from "@/features/membership/member-client";
import { GoogleSignInButton } from "@/features/membership/google-signin";
import {
  sendVerificationOtp,
  verifyEmailOtp,
} from "@/features/membership/email-otp-client";

type View = "login" | "signup" | "otp" | "success";

const DOWNLOAD_URL = "/api/download/source-window";
const RESEND_SECONDS = 60;

function formatCountdown(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function LogoMark() {
  // Key icon (orange bow + teal shaft and teeth), matching the
  // reference the user sent — sign-in to download.
  return (
    <div
      aria-hidden
      style={{
        width: 56,
        height: 56,
        margin: "0 auto 16px",
        borderRadius: 14,
        background: "var(--surface-soft)",
        border: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow:
          "0 0 24px rgba(245,158,11,.25), 0 0 24px rgba(20,184,166,.18)",
      }}
    >
      <svg width="48" height="28" viewBox="0 0 48 28" fill="none">
        <circle cx="11" cy="14" r="8.5" stroke="#e07b1f" strokeWidth="3.2" />
        <circle cx="11" cy="14" r="2.2" fill="#e07b1f" />
        <path d="M19 14 H44" stroke="#1e8676" strokeWidth="3.2" />
        <rect x="32" y="14" width="4" height="7" fill="#1e8676" />
        <rect x="41" y="14" width="3" height="4.5" fill="#1e8676" />
      </svg>
    </div>
  );
}

function OtpBoxes({
  value,
  onChange,
  disabled,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  disabled: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const setDigit = (index: number, digit: string) => {
    const clean = digit.replace(/\D/g, "").slice(-1);
    const next = [...value];
    next[index] = clean;
    onChange(next);
    if (clean && index < 5) refs.current[index + 1]?.focus();
  };
  const onKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !value[index] && index > 0) {
      e.preventDefault();
      const next = [...value];
      next[index - 1] = "";
      onChange(next);
      refs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < 5) refs.current[index + 1]?.focus();
  };
  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    const next = ["", "", "", "", "", ""];
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    onChange(next);
    refs.current[Math.min(text.length, 5)]?.focus();
  };
  return (
    <div
      style={{
        display: "flex",
        gap: 10,
        justifyContent: "center",
        margin: "20px 0",
      }}
    >
      {value.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          onChange={(e) => setDigit(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={onPaste}
          aria-label={`Digit ${i + 1}`}
          style={{
            width: 48,
            height: 56,
            textAlign: "center",
            fontSize: 24,
            fontWeight: 700,
            color: "var(--foreground)",
            background: "var(--surface-soft)",
            border:
              digit !== ""
                ? "1.5px solid rgba(245,158,11,.7)"
                : "1px solid var(--border-strong)",
            borderRadius: 12,
            outline: "none",
          }}
        />
      ))}
    </div>
  );
}

export function DownloadAuthModal({ onClose, googleEnabled = false }: { onClose: () => void; googleEnabled?: boolean }) {
  const [view, setView] = useState<View>("login");
  const [successKind, setSuccessKind] = useState<"verified" | "signedIn">(
    "verified"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Start the file download without leaving the page, so the modal can
  // stay open on its success state. The route answers with
  // Content-Disposition: attachment, so the browser downloads the installer
  // and keeps the current page.
  const triggerDownload = () => {
    const a = document.createElement("a");
    a.href = DOWNLOAD_URL;
    a.download = "AENural_Premiere_0.6.10.exe";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const showSuccess = (kind: "verified" | "signedIn") => {
    setSuccessKind(kind);
    setNotice("");
    setView("success");
    triggerDownload();
  };

  const goToOtp = (message?: string) => {
    setOtp(["", "", "", "", "", ""]);
    setNotice(message ?? "");
    setResendIn(RESEND_SECONDS);
    setView("otp");
  };

  const submitLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setNotice("");
    if (!email.trim() || !password) {
      setNotice("Enter your email address and password.");
      return;
    }
    setPending(true);
    try {
      await authRequest("sign-in/email", {
        email: email.trim(),
        password,
      });
      showSuccess("signedIn");
    } catch (failure) {
      if (
        failure instanceof MemberRequestError &&
        failure.code === "EMAIL_NOT_VERIFIED"
      ) {
        // The server has already sent a fresh code for this address.
        goToOtp("Your email is not verified yet. We sent a fresh 6-digit code.");
      } else {
        setNotice(
          failure instanceof Error
            ? failure.message
            : "Please try again."
        );
      }
    } finally {
      setPending(false);
    }
  };

  const submitSignup = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setNotice("");
    if (!name.trim() || !email.trim() || !password) {
      setNotice("Enter your name, email address and a password.");
      return;
    }
    if (password.length < 8) {
      setNotice("Choose a password of at least 8 characters.");
      return;
    }
    setPending(true);
    try {
      await authRequest("sign-up/email", {
        name: name.trim(),
        email: email.trim(),
        password,
        callbackURL: `${location.origin}/account`,
      });
      // Sign-up sends the 6-digit code itself. No second send here: it
      // would only hit the server-side 60s resend cooldown.
      goToOtp("");
    } catch (failure) {
      setNotice(
        failure instanceof Error ? failure.message : "Please try again."
      );
    } finally {
      setPending(false);
    }
  };

  const submitOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const code = otp.join("");
    if (code.length !== 6) {
      setNotice("Enter the 6-digit code we sent to your email.");
      return;
    }
    setPending(true);
    try {
      await verifyEmailOtp(email.trim(), code);
      showSuccess("verified");
    } catch (failure) {
      setNotice(
        failure instanceof Error ? failure.message : "Please try again."
      );
    } finally {
      setPending(false);
    }
  };

  const resendCode = async () => {
    if (pending || resendIn > 0) return;
    setNotice("");
    setPending(true);
    try {
      await sendVerificationOtp(email.trim());
      setResendIn(RESEND_SECONDS);
      setNotice("A new code was sent to your email.");
    } catch (failure) {
      setNotice(
        failure instanceof Error ? failure.message : "Please try again."
      );
    } finally {
      setPending(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "13px 14px",
    borderRadius: 10,
    border: "1px solid var(--border-strong)",
    background: "var(--surface-soft)",
    color: "var(--foreground)",
    fontSize: 15,
    outline: "none",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    textAlign: "left",
    fontSize: 13,
    color: "var(--muted)",
    marginBottom: 6,
  };

  // Rendered into document.body (a portal) so no transformed ancestor on
  // the page can shift it: the popup is always dead-centre of the screen.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        view === "success"
          ? "Download started"
          : view === "otp"
            ? "Verify your email"
            : view === "signup"
              ? "Create your free account"
              : "Sign in to download"
      }
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "grid",
        placeItems: "center",
        padding: 16,
        background: "rgba(3,5,10,.72)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
      }}
    >
      <style>{`
        @keyframes sw-modal-flow { from { background-position: 200% 0; } to { background-position: 0% 0; } }
        @keyframes sw-modal-pop { 0% { transform: scale(.6); opacity: 0; } 60% { transform: scale(1.06); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes sw-modal-ring { 0% { transform: scale(.85); opacity: .7; } 100% { transform: scale(1.35); opacity: 0; } }
        .sw-modal-topbar { animation: sw-modal-flow 3.2s linear infinite; }
        .sw-modal-pop { animation: sw-modal-pop .45s cubic-bezier(.22,1,.36,1) both; }
        .sw-modal-ring { animation: sw-modal-ring 1.8s ease-out infinite; }
        .sw-modal-input:focus { border-color: rgba(245,158,11,.75) !important; }
      `}</style>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 430,
          maxHeight: "calc(100dvh - 32px)",
          overflowX: "hidden",
          overflowY: "auto",
          background: "var(--surface-elevated)",
          color: "var(--foreground)",
          border: "1px solid var(--border)",
          borderRadius: 20,
          padding: "28px 26px 24px",
          boxShadow: "0 30px 80px rgba(0,0,0,.6)",
        }}
      >
        <div
          className="sw-modal-topbar"
          aria-hidden
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background:
              "linear-gradient(90deg, #f59e0b, #14b8a6, #f59e0b, #14b8a6)",
            backgroundSize: "200% 100%",
          }}
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            width: 32,
            height: 32,
            borderRadius: 8,
            border: "none",
            background: "transparent",
            color: "var(--muted)",
            fontSize: 20,
            lineHeight: 1,
            cursor: "pointer",
          }}
        >
          ×
        </button>

        <LogoMark />

        {view === "success" ? (
          <>
            <div
              style={{
                position: "relative",
                width: 96,
                height: 96,
                margin: "8px auto 18px",
              }}
            >
              <div
                className="sw-modal-ring"
                aria-hidden
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(20,184,166,.45), transparent 70%)",
                }}
              />
              <div
                className="sw-modal-pop"
                style={{
                  position: "relative",
                  width: 96,
                  height: 96,
                  borderRadius: "50%",
                  background:
                    "linear-gradient(135deg, #34d399, #14b8a6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow:
                    "0 0 36px rgba(20,184,166,.5), 0 0 60px rgba(52,211,153,.25)",
                }}
              >
                <svg width="46" height="46" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4.5 12.5 L9.5 17.5 L19.5 7"
                    stroke="#fff"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
            <h2
              style={{
                margin: "0 0 10px",
                textAlign: "center",
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {successKind === "verified"
                ? "Verification Successful!"
                : "Signed in successfully!"}
            </h2>
            {successKind === "verified" && (
              <p style={{ margin: "0 0 12px", textAlign: "center" }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "5px 12px",
                    borderRadius: 999,
                    background: "rgba(20,184,166,.16)",
                    color: "var(--accent)",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  ✓ Account created &amp; verified
                </span>
              </p>
            )}
            <p
              style={{
                margin: "0 0 18px",
                textAlign: "center",
                fontSize: 15,
                lineHeight: 1.55,
                color: "var(--muted)",
              }}
            >
              Your download has started in your browser.
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "13px 14px",
                borderRadius: 12,
                border: "1px solid var(--border)",
                background: "var(--surface-soft)",
                textAlign: "left",
              }}
            >
              <span
                aria-hidden
                style={{
                  flexShrink: 0,
                  width: 38,
                  height: 38,
                  borderRadius: 9,
                  background: "rgba(245,158,11,.14)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                }}
              >
                📦
              </span>
              <span style={{ minWidth: 0 }}>
                <span
                  style={{
                    display: "block",
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--foreground)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  AENural_Premiere_0.6.10.exe
                </span>
                <span
                  style={{ display: "block", fontSize: 13, color: "var(--muted)" }}
                >
                  38.1 MB · Windows 10/11 · Free Offline Extension
                </span>
              </span>
            </div>
            <p
              style={{
                margin: "16px 0 0",
                textAlign: "center",
                fontSize: 14,
                color: "var(--muted)",
              }}
            >
              If your download didn&apos;t start automatically,{" "}
              <button
                type="button"
                onClick={triggerDownload}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: "#f59e0b",
                  fontSize: 14,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                click here to restart download
              </button>
              .
            </p>
            <p
              style={{
                margin: "14px 0 0",
                textAlign: "center",
                fontSize: 13,
                color: "var(--muted)",
              }}
            >
              Check your inbox for your login details and a 60-second
              installation guide.
            </p>
          </>
        ) : view === "otp" ? (
          <>
            <h2
              style={{
                margin: "0 0 8px",
                textAlign: "center",
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              Verify Your Email
            </h2>
            <p
              style={{
                margin: "0 0 8px",
                textAlign: "center",
                fontSize: 15,
                lineHeight: 1.55,
                color: "var(--muted)",
              }}
            >
              We sent a 6-digit verification code to{" "}
              <span style={{ color: "var(--foreground)", fontWeight: 600 }}>
                {email.trim()}
              </span>
            </p>
            <form onSubmit={submitOtp} noValidate>
              <OtpBoxes value={otp} onChange={setOtp} disabled={pending} />
              <button
                type="submit"
                disabled={pending}
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  borderRadius: 10,
                  border: "none",
                  background:
                    "linear-gradient(90deg, #f59e0b, #fbbf24)",
                  color: "#1a1205",
                  fontWeight: 700,
                  fontSize: 16,
                  cursor: pending ? "wait" : "pointer",
                }}
              >
                {pending ? "Please wait…" : "Verify & Start Download"}
              </button>
            </form>
            {notice && (
              <p
                role="status"
                style={{
                  margin: "14px 0 0",
                  textAlign: "center",
                  fontSize: 14,
                  color: "var(--warning)",
                }}
              >
                {notice}
              </p>
            )}
            <p
              style={{
                margin: "18px 0 0",
                textAlign: "center",
                fontSize: 14,
                color: "var(--muted)",
              }}
            >
              Didn&apos;t receive a code?{" "}
              {resendIn > 0 ? (
                <span style={{ color: "#f59e0b" }}>
                  Resend in {formatCountdown(resendIn)}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={resendCode}
                  disabled={pending}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "#f59e0b",
                    fontSize: 14,
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Resend
                </button>
              )}
            </p>
            <p style={{ margin: "10px 0 0", textAlign: "center" }}>
              <button
                type="button"
                onClick={() => {
                  setNotice("");
                  setView("signup");
                }}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: "var(--muted)",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                ← Change email
              </button>
            </p>
          </>
        ) : (
          <>
            <h2
              style={{
                margin: "0 0 8px",
                textAlign: "center",
                fontSize: 26,
                fontWeight: 700,
                lineHeight: 1.25,
              }}
            >
              {view === "signup"
                ? "Create Your Free Account"
                : "Sign in to download"}
            </h2>
            <p
              style={{
                margin: "0 0 20px",
                textAlign: "center",
                fontSize: 15,
                lineHeight: 1.55,
                color: "var(--muted)",
              }}
            >
              {view === "signup"
                ? "Create an account to download."
                : "Sign in or create a free account to download."}
            </p>
            {googleEnabled && (
              <>
                <GoogleSignInButton
                  callbackURL={() => `${location.origin}/source-window`}
                  onError={(message) => setNotice(message)}
                />
                <div
                  aria-hidden
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    margin: "16px 0 18px",
                    color: "var(--muted)",
                    fontSize: 13,
                  }}
                >
                  <span
                    style={{ flex: 1, height: 1, background: "var(--border)" }}
                  />
                  <span>or</span>
                  <span
                    style={{ flex: 1, height: 1, background: "var(--border)" }}
                  />
                </div>
              </>
            )}
            <form
              onSubmit={view === "signup" ? submitSignup : submitLogin}
              noValidate
            >
              {view === "signup" && (
                <div style={{ marginBottom: 14 }}>
                  <label htmlFor="sw-modal-name" style={labelStyle}>
                    Full Name
                  </label>
                  <input
                    id="sw-modal-name"
                    className="sw-modal-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    disabled={pending}
                    maxLength={80}
                    style={inputStyle}
                  />
                </div>
              )}
              <div style={{ marginBottom: 14 }}>
                <label htmlFor="sw-modal-email" style={labelStyle}>
                  Email Address
                </label>
                <input
                  id="sw-modal-email"
                  className="sw-modal-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    view === "signup" ? "your@email.com" : "Enter your email address"
                  }
                  autoComplete="email"
                  disabled={pending}
                  maxLength={254}
                  style={inputStyle}
                />
              </div>
              <div style={{ marginBottom: 18 }}>
                <label htmlFor="sw-modal-password" style={labelStyle}>
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    id="sw-modal-password"
                    className="sw-modal-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      view === "signup"
                        ? "Create a secure password"
                        : "Enter your password"
                    }
                    autoComplete={
                      view === "signup" ? "new-password" : "current-password"
                    }
                    disabled={pending}
                    maxLength={128}
                    style={{ ...inputStyle, paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    style={{
                      position: "absolute",
                      right: 10,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "var(--muted)",
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={pending}
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  borderRadius: 10,
                  border: "none",
                  background:
                    "linear-gradient(90deg, #f59e0b, #fbbf24)",
                  color: "#1a1205",
                  fontWeight: 700,
                  fontSize: 16,
                  cursor: pending ? "wait" : "pointer",
                }}
              >
                {pending
                  ? "Please wait…"
                  : view === "signup"
                    ? "Create Account & Start Download"
                    : "Sign In & Start Download"}
              </button>
            </form>
            {notice && (
              <p
                role="status"
                style={{
                  margin: "14px 0 0",
                  textAlign: "center",
                  fontSize: 14,
                  color: "var(--warning)",
                }}
              >
                {notice}
              </p>
            )}
            <p
              style={{
                margin: "18px 0 0",
                textAlign: "center",
                fontSize: 14,
                color: "var(--muted)",
              }}
            >
              {view === "signup" ? (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setNotice("");
                      setView("login");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "#f59e0b",
                      fontSize: 14,
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setNotice("");
                      setView("signup");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "#f59e0b",
                      fontSize: 14,
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                  >
                    Create one free
                  </button>
                </>
              )}
            </p>
            <p
              style={{
                margin: "14px 0 0",
                textAlign: "center",
                fontSize: 13,
                color: "var(--muted)",
              }}
            >
              {view === "signup"
                ? "By continuing, you agree to our Terms & Privacy Policy · 100% Free"
                : "100% Free · No credit card required"}
            </p>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}

export function SourceWindowDownload({ signedIn, googleEnabled = false }: { signedIn: boolean; googleEnabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const label = (
    <>
      <span>Download for Windows</span>
      <span className="sw-mono" style={{ fontSize: 11, color: "#fbbf24" }}>
        v0.6.10 • 38.1 MB
      </span>
    </>
  );
  if (signedIn) {
    return (
      <a href={DOWNLOAD_URL} className="sw-beam-btn">
        {label}
      </a>
    );
  }
  return (
    <>
      <button
        type="button"
        className="sw-beam-btn"
        onClick={() => setOpen(true)}
      >
        {label}
      </button>
      {open && <DownloadAuthModal onClose={() => setOpen(false)} googleEnabled={googleEnabled} />}
    </>
  );
}
