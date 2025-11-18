const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(response.status, data.message || "Request failed");
  }

  return data;
}

export const api = {
  // AUTH
  async signup(
    email: string,
    password: string,
    name?: string,
    inviteToken?: string
  ) {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password, name, inviteToken }),
    });
    return handleResponse(response);
  },

  async login(email: string, password: string) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
  },

  async logout() {
    const response = await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    return handleResponse(response);
  },

  async getMe() {
    const response = await fetch(`${API_URL}/auth/me`, {
      credentials: "include",
    });
    return handleResponse(response);
  },

  async acceptInvite(token: string, password?: string, name?: string) {
    const response = await fetch(`${API_URL}/auth/accept-invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ token, password, name }),
    });
    return handleResponse(response);
  },

  // COMPANIES
  async createCompany(name: string, logoUrl?: string) {
    const response = await fetch(`${API_URL}/company`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, logoUrl }),
    });
    return handleResponse(response);
  },

  async getCompanies(page = 1, limit = 10) {
    const response = await fetch(
      `${API_URL}/companies?page=${page}&limit=${limit}`,
      { credentials: "include" }
    );
    return handleResponse(response);
  },

  async selectCompany(companyId: string) {
    const response = await fetch(`${API_URL}/company/${companyId}/select`, {
      method: "POST",
      credentials: "include",
    });
    return handleResponse(response);
  },

  async inviteUser(companyId: string, email: string) {
    const response = await fetch(`${API_URL}/company/${companyId}/invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email }),
    });
    return handleResponse(response);
  },

  async getMembers(companyId: string) {
    const response = await fetch(`${API_URL}/company/${companyId}/members`, {
      credentials: "include",
    });
    return handleResponse(response);
  },

  async removeMember(companyId: string, memberId: string) {
    const response = await fetch(
      `${API_URL}/company/${companyId}/members/${memberId}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );
    return handleResponse(response);
  },

  async getCompany(companyId: string) {
    const response = await fetch(`${API_URL}/company/${companyId}`, {
      credentials: "include",
    });
    return handleResponse(response);
  },
};
