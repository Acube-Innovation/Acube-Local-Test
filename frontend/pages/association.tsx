import Head from "next/head";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  ChevronDown,
  Fingerprint,
  Layers,
  RefreshCw,
} from "lucide-react";

import Dashboard from "../components/dashboard";
import type { Profile } from "../components/model";

function Artwork() {
  return (
    <svg className="art" viewBox="0 0 560 430" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="blue" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fafaff" />
          <stop offset=".45" stopColor="#84edff" />
          <stop offset="1" stopColor="#4991ff" />
        </linearGradient>
        <linearGradient id="green" x1="1" y1="0" x2="0" y2="1">
          <stop stopColor="#cfff5e" />
          <stop offset=".52" stopColor="#61ffcc" />
          <stop offset="1" stopColor="#35baf0" />
        </linearGradient>
        <g id="ribbon">
          {Array.from({ length: 26 }, (_, i) => (
            <ellipse
              key={i}
              cx="280"
              cy="215"
              rx={198 - i * 2.8}
              ry={96 - i * 2.3}
              transform={`rotate(${i * 1.1 - 14} 280 215)`}
              strokeWidth="1.8"
            />
          ))}
        </g>
        <clipPath id="overlap">
          <rect x="0" y="0" width="280" height="220" />
        </clipPath>
        <path
          id="spark"
          d="M0 -16 Q1 -1 16 0 Q1 1 0 16 Q-1 1 -16 0 Q-1 -1 0 -16"
          fill="#eaffb1"
        />
      </defs>
      <use href="#ribbon" stroke="url(#blue)" transform="rotate(-32 280 215)" />
      <use href="#ribbon" stroke="url(#green)" transform="rotate(40 280 215)" />
      <g clipPath="url(#overlap)">
        <use
          href="#ribbon"
          stroke="url(#blue)"
          transform="rotate(-32 280 215)"
        />
      </g>
      <use href="#spark" x="114" y="84" />
      <use href="#spark" x="443" y="351" />
      <circle cx="476" cy="118" r="5" fill="#9de6ff" />
      <circle cx="91" cy="307" r="4" fill="#cfff5e" />
    </svg>
  );
}

type Session = Profile | { signed_in: false };

function Account({ profile }: { profile: Session }) {
  if (!profile.signed_in)
    return (
      <>
        <Fingerprint className="icon" size={38} strokeWidth={1.6} />
        <h1>Welcome back</h1>
        <p>
          Sign in with your work account to open your association workspace.
        </p>
        <a className="primary" href="/login?redirect-to=%2Fassociation">
          Sign in with Frappe <ArrowRight size={19} />
        </a>
        <details>
          <summary>
            Need help signing in? <ChevronDown size={17} />
          </summary>
          <p>
            Use the email linked to your employee record. If you don’t have a
            login yet, contact your HR team.
          </p>
        </details>
      </>
    );

  const person = profile.employee;
  return (
    <>
      <div className="label">
        <BadgeCheck size={20} /> Signed in
      </div>
      <h1>{person?.employee_name || profile.full_name}</h1>
      <p>
        Your account does not have access yet. Ask the association administrator
        to link or activate your membership.
      </p>
      <a className="primary" href="/me">
        My account <ArrowUpRight size={19} />
      </a>
    </>
  );
}

export default function Association() {
  const [profile, setProfile] = useState<Session | "error" | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/method/my_custom_app.api.get_profile", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          setProfile({ signed_in: false });
          return;
        }
        if (!response.ok) throw Error();
        const { message } = await response.json();
        if (typeof message?.signed_in !== "boolean") throw Error();
        setProfile(message);
      })
      .catch(() => {
        if (!controller.signal.aborted) setProfile("error");
      });
    return () => controller.abort();
  }, []);

  if (profile && profile !== "error" && profile.signed_in && profile.allowed) {
    return (
      <>
        <Head>
          <title>{profile.association_name} · Workspace</title>
        </Head>
        <Dashboard p={profile} update={setProfile} />
      </>
    );
  }
  return (
    <>
      <Head>
        <title>Association · Employee portal</title>
      </Head>
      <main>
        <section className="brand">
          <div className="wordmark">
            <Layers size={30} /> Association
          </div>
          <Artwork />
          <div className="caption">Employee portal</div>
        </section>
        <section className="account" aria-live="polite">
          <div className="content">
            {profile === null ? (
              <p>Checking your account…</p>
            ) : profile === "error" ? (
              <>
                <h1>Unable to connect</h1>
                <p>We couldn’t load your account.</p>
                <button className="primary" onClick={() => location.reload()}>
                  Try again <RefreshCw size={18} />
                </button>
              </>
            ) : (
              <Account profile={profile} />
            )}
          </div>
        </section>
      </main>
    </>
  );
}
