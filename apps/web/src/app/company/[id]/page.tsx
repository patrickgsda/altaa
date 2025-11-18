"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Member } from "@/types";
import { MemberList } from "@/components/MemberList";
import { InviteModal } from "@/components/InviteModal";

export default function CompanyPage() {
  const params = useParams();
  const router = useRouter();
  const companyId = params?.id as string;

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);

  useEffect(() => {
    if (companyId) {
      loadMembers();
    }
  }, [companyId]);

  const loadMembers = async () => {
    try {
      const response: any = await api.getMembers(companyId);
      setMembers(response.data.members);
    } catch (error) {
      console.error("Failed to load members:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;

    try {
      await api.removeMember(companyId, memberId);
      loadMembers();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleInvite = async (email: string) => {
    await api.inviteUser(companyId, email);
    alert("Invite sent successfully!");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Company Members</h1>
          <div className="space-x-2">
            <button
              onClick={() => setShowInviteModal(true)}
              className="btn btn-primary"
            >
              Invite User
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="btn btn-secondary"
            >
              Back
            </button>
          </div>
        </div>

        <MemberList
          members={members}
          currentUserRole="ADMIN"
          onRemove={handleRemoveMember}
        />

        <InviteModal
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          onInvite={handleInvite}
        />
      </div>
    </div>
  );
}
