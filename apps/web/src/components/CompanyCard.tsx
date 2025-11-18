"use client";

import { Company } from "@/types";

interface CompanyCardProps {
  company: Company;
  onSelect: (id: string) => void;
  onInvite: (id: string) => void;
  onViewMembers: (id: string) => void;
}

export function CompanyCard({
  company,
  onSelect,
  onInvite,
  onViewMembers,
}: CompanyCardProps) {
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900">
            {company.name}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Role: <span className="font-medium">{company.role}</span>
          </p>
        </div>
        {company.logoUrl && (
          <img
            src={company.logoUrl}
            alt={company.name}
            className="w-12 h-12 rounded-lg object-cover"
          />
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => onSelect(company.id)}
          className="btn btn-primary"
        >
          Select
        </button>
        <button
          onClick={() => onViewMembers(company.id)}
          className="btn btn-secondary"
        >
          View Members
        </button>
        {(company.role === "OWNER" || company.role === "ADMIN") && (
          <button
            onClick={() => onInvite(company.id)}
            className="btn btn-secondary"
          >
            Invite User
          </button>
        )}
      </div>
    </div>
  );
}
