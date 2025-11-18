"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function AcceptInvitePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams?.get("token");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setError("Invalid invite link");
    }
  }, [token]);

  const handleAccept = async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      await api.acceptInvite(token);
      alert("Invite accepted successfully!");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to accept invite");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="card max-w-md w-full">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Accept Invitation
        </h2>
        <p className="text-gray-600 mb-6">
          You have been invited to join a company. Click the button below to
          accept.
        </p>

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        <button
          onClick={handleAccept}
          disabled={loading || !token}
          className="btn btn-primary w-full"
        >
          {loading ? "Accepting..." : "Accept Invitation"}
        </button>
      </div>
    </div>
  );
}
