"use client";

import { Member } from "@/types";

interface MemberListProps {
  members: Member[];
  currentUserRole?: string;
  onRemove?: (memberId: string) => void;
}

const roleColors = {
  OWNER: "bg-purple-100 text-purple-800",
  ADMIN: "bg-blue-100 text-blue-800",
  MEMBER: "bg-gray-100 text-gray-800",
};

export function MemberList({
  members,
  currentUserRole,
  onRemove,
}: MemberListProps) {
  const canRemove = currentUserRole === "OWNER" || currentUserRole === "ADMIN";

  return (
    <div className="space-y-3">
      {members.map((member) => (
        <div
          key={member.id}
          className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200"
        >
          <div className="flex-1">
            <p className="font-medium text-gray-900">
              {member.user.name || member.user.email}
            </p>
            <p className="text-sm text-gray-500">{member.user.email}</p>
          </div>

          <div className="flex items-center space-x-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                roleColors[member.role]
              }`}
            >
              {member.role}
            </span>

            {canRemove && member.role !== "OWNER" && onRemove && (
              <button
                onClick={() => onRemove(member.id)}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
