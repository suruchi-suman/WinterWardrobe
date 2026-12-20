
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || `API request failed with status ${response.status}`
    );
  }

  return data;
}

// Donations
export const getDonations = () =>
  apiRequest("/donations");

export const createDonation = (donation) =>
  apiRequest("/donations", {
    method: "POST",
    body: JSON.stringify(donation),
  });

// NGO requirements
export const getNeeds = () =>
  apiRequest("/needs");

export const createNeed = (need) =>
  apiRequest("/needs", {
    method: "POST",
    body: JSON.stringify(need),
  });

// Donation matching
export const getMatches = (needId) =>
  apiRequest(`/matches/${encodeURIComponent(needId)}`);

// Volunteer workflow
export const claimDonation = (donationId, volunteerName) =>
  apiRequest(`/donations/${encodeURIComponent(donationId)}/claim`, {
    method: "POST",
    body: JSON.stringify({ volunteerName }),
  });

export const updateDonationStatus = (donationId, status) =>
  apiRequest(`/donations/${encodeURIComponent(donationId)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

// Dashboard
export const getDashboard = () =>
  apiRequest("/dashboard");
