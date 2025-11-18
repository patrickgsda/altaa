"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { Company } from "@/types";
import { CompanyCard } from "@/components/CompanyCard";
import { InviteModal } from "@/components/InviteModal";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState("");
  const [inviteModalState, setInviteModalState] = useState<{
    isOpen: boolean;
    companyId: string | null;
  }>({ isOpen: false, companyId: null });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    } else if (user) {
      loadCompanies();
    }
  }, [user, authLoading]);

  const loadCompanies = async () => {
    try {
      const response: any = await api.getCompanies();
      setCompanies(response.data);
    } catch (error) {
      console.error("Failed to load companies:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCompany(newCompanyName);
      setNewCompanyName("");
      setShowCreateForm(false);
      loadCompanies();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleSelectCompany = async (companyId: string) => {
    try {
      await api.selectCompany(companyId);
      alert("Company selected successfully!");
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleInvite = async (email: string) => {
    if (!inviteModalState.companyId) return;
    await api.inviteUser(inviteModalState.companyId, email);
    alert("Invite sent successfully!");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Companies</h1>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="btn btn-primary"
          >
            Create Company
          </button>
        </div>

        {showCreateForm && (
          <div className="card mb-8">
            <form onSubmit={handleCreateCompany}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
                className="input mb-4"
                required
              />
              <button type="submit" className="btn btn-primary">
                Create
              </button>
            </form>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              onSelect={handleSelectCompany}
              onInvite={(id) =>
                setInviteModalState({ isOpen: true, companyId: id })
              }
              onViewMembers={(id) => router.push(`/company/${id}`)}
            />
          ))}
        </div>

        <InviteModal
          isOpen={inviteModalState.isOpen}
          onClose={() =>
            setInviteModalState({ isOpen: false, companyId: null })
          }
          onInvite={handleInvite}
        />
      </div>
    </div>
  );
}
