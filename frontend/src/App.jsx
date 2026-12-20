
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useNavigate,
} from "react-router-dom";

import {
  HeartHandshake,
  Menu,
  X,
  ArrowRight,
  Package,
  Users,
  Truck,
  HandHeart,
  MapPin,
  Plus,
  CheckCircle2,
  Clock,
  Search,
  Shirt,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";


import "./App.css";

import {
  getDonations,
  getNeeds,
  getDashboard,
  createDonation,
  createNeed,
  claimDonation as claimDonationAPI,
  updateDonationStatus as updateDonationStatusAPI,
  getMatches,
} from "./services/api";


// ---------------- SAMPLE DATA ----------------

const initialDonations = [
  {
    donationId: "DON-1001",
    donorName: "Rahul Sharma",
    itemType: "Blanket",
    quantity: 10,
    size: "All sizes",
    condition: "Good",
    city: "Jaipur",
    status: "AVAILABLE",
  },
  {
    donationId: "DON-1002",
    donorName: "Priya Mehta",
    itemType: "Sweater",
    quantity: 15,
    size: "M",
    condition: "New",
    city: "Jaipur",
    status: "AVAILABLE",
  },
  {
    donationId: "DON-1003",
    donorName: "Amit Verma",
    itemType: "Jacket",
    quantity: 8,
    size: "L",
    condition: "Good",
    city: "Delhi",
    status: "AVAILABLE",
  },
];

const initialNeeds = [
  {
    needId: "NEED-1001",
    ngoName: "Winter Care Shelter",
    itemType: "Blanket",
    quantityRequired: 30,
    size: "All sizes",
    city: "Jaipur",
    urgency: "HIGH",
    status: "OPEN",
  },
  {
    needId: "NEED-1002",
    ngoName: "Hope Foundation",
    itemType: "Sweater",
    quantityRequired: 20,
    size: "M",
    city: "Jaipur",
    urgency: "MEDIUM",
    status: "OPEN",
  },
];

// ---------------- LOCAL STORAGE ----------------

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

// ---------------- MATCHING ENGINE ----------------

function calculateMatch(need, donation) {
  if (need.itemType !== donation.itemType) return null;

  let score = 40;
  const reasons = ["Same item category"];

  if (need.city.toLowerCase() === donation.city.toLowerCase()) {
    score += 25;
    reasons.push("Same city");
  }

  if (
    need.size === "All sizes" ||
    donation.size === "All sizes" ||
    need.size === donation.size
  ) {
    score += 15;
    reasons.push("Compatible size");
  }

  if (donation.condition === "New" || donation.condition === "Good") {
    score += 10;
    reasons.push("Good item condition");
  }

  if (donation.quantity > 0) {
    score += 10;
    reasons.push("Available quantity");
  }

  return {
    score,
    reasons,
  };
}

// ---------------- SHARED NAVBAR ----------------

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { to: "/", label: "Home" },
    { to: "/donate", label: "Donate" },
    { to: "/ngo", label: "NGO Requests" },
    { to: "/volunteer", label: "Volunteer" },
    { to: "/dashboard", label: "Dashboard" },
  ];

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
        <span className="brand-icon">
          <HeartHandshake size={25} />
        </span>
        <span>Winter<span>Wardrobe</span></span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <nav className={menuOpen ? "nav-links open" : "nav-links"}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

// ---------------- FOOTER ----------------

function Footer() {
  return (
    <footer className="footer">
      <div className="brand footer-brand">
        <HeartHandshake size={21} />
        WinterWardrobe
      </div>
      <p>Small acts of kindness. A warmer winter for everyone.</p>
      <span>Made with warmth and care ❤️</span>
    </footer>
  );
}

// ---------------- HOME PAGE ----------------

function Home({ donations, needs }) {
  const navigate = useNavigate();

  const delivered = donations.filter(
    (d) => d.status === "DELIVERED"
  ).length;

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            <Sparkles size={15} /> SPREAD WARMTH THIS WINTER
          </span>

          <h1>
            A little warmth
            <br />
            goes a <span>long way.</span>
          </h1>

          <p>
            Your unused winter clothes can make someone's
            winter warmer. Connect with people who need
            blankets, jackets and sweaters.
          </p>

          <div className="hero-actions">
            <button
              className="btn btn-primary"
              onClick={() => navigate("/donate")}
            >
              Donate clothes <ArrowRight size={17} />
            </button>

            <button
              className="btn btn-outline"
              onClick={() => navigate("/ngo")}
            >
              Find donations
            </button>
          </div>

          <div className="hero-note">
            <HeartHandshake size={18} />
            Every donation makes a difference.
          </div>
        </div>

        <div className="hero-visual">
          <img
            src="https://kashmirwholesalebazar.com/product-category/kid-collection/?srsltid=AY6E963OVzfntfeQtLxyvpUOBX-oCZFWb5BOHij2VbX2A8fq0SN4BMBk"
            alt="Warm winter clothing"
          />
          <div className="image-note">
            <HandHeart size={20} />
            <div>
              <strong>Give warmth.</strong>
              <span>Share what you can.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <StatCard
          icon={<Package />}
          value={donations.length}
          label="Donations listed"
        />
        <StatCard
          icon={<Users />}
          value={needs.length}
          label="NGO requirements"
        />
        <StatCard
          icon={<Truck />}
          value={donations.filter((d) => d.status === "CLAIMED").length}
          label="Pickups claimed"
        />
        <StatCard
          icon={<HeartHandshake />}
          value={delivered}
          label="Deliveries completed"
        />
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">HOW IT WORKS</span>
          <h2>Three steps. One warmer winter.</h2>
          <p>Making winter donations simple, transparent and meaningful.</p>
        </div>

        <div className="steps-grid">
          <StepCard
            icon={<HandHeart />}
            number="01"
            title="Donate"
            description="List your unused blankets, jackets and sweaters."
          />
          <StepCard
            icon={<HeartHandshake />}
            number="02"
            title="Get matched"
            description="We connect your donations with relevant NGO needs."
          />
          <StepCard
            icon={<Truck />}
            number="03"
            title="Deliver warmth"
            description="Volunteers claim pickups and complete deliveries."
          />
        </div>
      </section>

      <section className="cta-section">
        <div>
          <span className="eyebrow">BE SOMEONE'S WARMTH</span>
          <h2>Have something warm to share?</h2>
          <p>Start with one donation. Make a real difference.</p>
        </div>
        <button
          className="btn btn-light"
          onClick={() => navigate("/donate")}
        >
          Donate now <ArrowRight size={17} />
        </button>
      </section>
    </>
  );
}

// ---------------- REUSABLE COMPONENTS ----------------

function StatCard({ icon, value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <h3>{value}</h3>
        <p>{label}</p>
      </div>
    </div>
  );
}

function StepCard({ icon, number, title, description }) {
  return (
    <div className="step-card">
      <div className="step-top">
        <span>{number}</span>
        {icon}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function PageHeading({ eyebrow, title, description }) {
  return (
    <div className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="empty-state">
      <Package size={34} />
      <p>{message}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${status.toLowerCase()}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

// ---------------- DONOR PAGE ----------------

function Donor({ addDonation, donations }) {
  const [form, setForm] = useState({
    donorName: "",
    itemType: "Blanket",
    quantity: 1,
    size: "All sizes",
    condition: "Good",
    city: "",
  });

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
  e.preventDefault();

  setMessage("");
  setErrorMessage("");
  setSaving(true);

  try {
    await addDonation({
      ...form,
      quantity: Number(form.quantity),
    });

    setMessage("Your donation has been listed successfully!");

    setForm({
      donorName: "",
      itemType: "Blanket",
      quantity: 1,
      size: "All sizes",
      condition: "Good",
      city: "",
    });
  } catch (error) {
    console.error("Donation submission failed:", error);

    setErrorMessage(
      error.message || "Unable to submit donation. Please try again."
    );
  } finally {
    setSaving(false);
  }
}

  return (
    <div className="page-container">
      <PageHeading
        eyebrow="BECOME A DONOR"
        title="Share a little warmth."
        description="Have winter clothes you no longer need? Give them a second life by helping someone stay warm."
      />

      <div className="form-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <h2>List your donation</h2>
          <p className="form-subtitle">
            Tell us what you would like to donate.
          </p>

          {message && <div className="success-message">{message}</div>}
          {errorMessage && (
  <p style={{ color: "red", marginBottom: "15px" }}>
    {errorMessage}
  </p>
)}

          <label>Your name</label>
          <input
            name="donorName"
            value={form.donorName}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />

          <label>Item category</label>
          <select name="itemType" value={form.itemType} onChange={handleChange}>
            <option>Blanket</option>
            <option>Jacket</option>
            <option>Sweater</option>
            <option>Shawl</option>
            <option>Winter accessories</option>
          </select>

          <label>Quantity</label>
          <input
            type="number"
            min="1"
            max="1000"
            name="quantity"
            value={form.quantity}
            onChange={handleChange}
            required
          />

          <label>Size</label>
          <select name="size" value={form.size} onChange={handleChange}>
            <option>All sizes</option>
            <option>Kids</option>
            <option>S</option>
            <option>M</option>
            <option>L</option>
            <option>XL</option>
            <option>XXL</option>
            <option>Not applicable</option>
          </select>

          <label>Item condition</label>
          <select name="condition" value={form.condition} onChange={handleChange}>
            <option>New</option>
            <option>Good</option>
            <option>Usable</option>
          </select>

          <label>City</label>
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="e.g. Jaipur"
            required
          />

          <button
  className="btn btn-primary btn-full"
  type="submit"
  disabled={saving}
>
  <Plus size={18} />
  {saving ? "Submitting..." : "Submit donation"}
</button>
        </form>

        <aside className="info-card">
          <div className="info-icon"><HeartHandshake size={28} /></div>
          <h3>Your donation matters.</h3>
          <p>
            A blanket, a sweater or a warm jacket can make
            a difficult winter a little easier for someone.
          </p>
          <div className="info-divider" />
          <strong>What can you donate?</strong>
          <ul>
            <li>Clean blankets</li>
            <li>Warm jackets</li>
            <li>Sweaters and shawls</li>
            <li>Other winter essentials</li>
          </ul>
        </aside>
      </div>

      <section className="section compact-section">
        <h2>Recently listed donations</h2>
        <div className="card-grid">
          {donations.slice(0, 3).map((d) => (
            <DonationCard key={d.donationId} donation={d} />
          ))}
        </div>
      </section>
    </div>
  );
}

// ---------------- DONATION CARD ----------------

function DonationCard({ donation }) {
  return (
    <div className="listing-card">
      <div className="listing-icon"><Shirt size={24} /></div>
      <div className="listing-top">
        <h3>{donation.itemType}</h3>
        <StatusBadge status={donation.status} />
      </div>
      <p>{donation.quantity} items · {donation.size}</p>
      <div className="listing-meta">
        <span><Users size={14} /> {donation.donorName}</span>
        <span><MapPin size={14} /> {donation.city}</span>
      </div>
    </div>
  );
}

// ---------------- NGO PAGE ----------------

function NGO({ needs, donations, addNeed }) {
  const [form, setForm] = useState({
    ngoName: "",
    itemType: "Blanket",
    quantityRequired: 1,
    size: "All sizes",
    city: "",
    urgency: "MEDIUM",
  });

  const [selectedNeed, setSelectedNeed] = useState(null);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [matchesByNeed, setMatchesByNeed] = useState({});
  const [matchingNeedId, setMatchingNeedId] = useState(null);
  const [matchErrors, setMatchErrors] = useState({});

  async function handleSubmit(e) {
  e.preventDefault();

  setMessage("");
  setErrorMessage("");
  setSaving(true);

  

  try {
    await addNeed({
      ...form,
      quantityRequired: Number(form.quantityRequired),
    });

    setMessage("Your requirement has been published!");

    setForm({
      ngoName: "",
      itemType: "Blanket",
      quantityRequired: 1,
      size: "All sizes",
      city: "",
      urgency: "MEDIUM",
    });
  } catch (error) {
    console.error("NGO requirement submission failed:", error);

    setErrorMessage(
      error.message || "Unable to publish requirement. Please try again."
    );
  } finally {
    setSaving(false);
  }
}

async function handleViewMatches(needId) {
  // Hide matches if this requirement is already selected
  if (selectedNeed === needId) {
    setSelectedNeed(null);
    return;
  }

  setSelectedNeed(needId);
  setMatchingNeedId(needId);

  setMatchErrors((previous) => ({
    ...previous,
    [needId]: "",
  }));

  try {
    const response = await getMatches(needId);

    setMatchesByNeed((previous) => ({
      ...previous,
      [needId]: response.matches ?? [],
    }));
  } catch (error) {
    console.error("Failed to fetch matches:", error);

    setMatchErrors((previous) => ({
      ...previous,
      [needId]: error.message || "Unable to fetch matches.",
    }));
  } finally {
    setMatchingNeedId(null);
  }
}

  return (
    <div className="page-container">
      <PageHeading
        eyebrow="FOR NGOs AND SHELTERS"
        title="Tell us what you need."
        description="Publish your winter requirements and discover available donations that may help fulfill them."
      />

      <div className="form-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <h2>Publish a requirement</h2>
          <p className="form-subtitle">What does your organization need?</p>

          

{message && (
  <div className="success-message">{message}</div>
)}

{errorMessage && (
  <p style={{ color: "red", marginBottom: "15px" }}>
    {errorMessage}
  </p>
)}

          <label>Organization name</label>
          <input
            required
            value={form.ngoName}
            onChange={(e) => setForm({...form, ngoName: e.target.value})}
            placeholder="Enter NGO name"
          />

          <label>Required item</label>
          <select
            value={form.itemType}
            onChange={(e) => setForm({...form, itemType: e.target.value})}
          >
            <option>Blanket</option>
            <option>Jacket</option>
            <option>Sweater</option>
            <option>Shawl</option>
            <option>Winter accessories</option>
          </select>

          <label>Quantity required</label>
          <input
            type="number"
            min="1"
            value={form.quantityRequired}
            onChange={(e) => setForm({...form, quantityRequired: e.target.value})}
            required
          />

          <label>Preferred size</label>
          <select
            value={form.size}
            onChange={(e) => setForm({...form, size: e.target.value})}
          >
            <option>All sizes</option>
            <option>Kids</option>
            <option>S</option>
            <option>M</option>
            <option>L</option>
            <option>XL</option>
            <option>XXL</option>
            <option>Not applicable</option>
          </select>

          <label>City</label>
          <input
            required
            value={form.city}
            onChange={(e) => setForm({...form, city: e.target.value})}
            placeholder="Enter city"
          />

          <label>Urgency</label>
          <select
            value={form.urgency}
            onChange={(e) => setForm({...form, urgency: e.target.value})}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>

          <button
  className="btn btn-primary btn-full"
  type="submit"
  disabled={saving}
>
  <Plus size={18} />
  {saving ? "Publishing..." : "Publish requirement"}
</button>
        </form>

        <div className="requirements-panel">
          <h2>Active requirements</h2>
          {needs.length === 0 ? (
            <EmptyState message="No requirements published yet." />
          ) : (
            needs.map((need) => {
              const matches = matchesByNeed[need.needId] ?? [];
              const hasLoadedMatches = Object.prototype.hasOwnProperty.call(
  matchesByNeed,
  need.needId
);

              return (
                <div className="need-card" key={need.needId}>
                  <div className="listing-top">
                    <h3>{need.itemType}</h3>
                    <StatusBadge status={need.urgency} />
                  </div>
                  <p><strong>{need.ngoName}</strong></p>
                  <p>{need.quantityRequired} required · {need.size}</p>
                  <span className="meta-text">
                    <MapPin size={14} /> {need.city}
                  </span>
                  <div className="match-summary">
                    <Sparkles size={16} />
                    {hasLoadedMatches
  ? `${matches.length} potential ${
      matches.length === 1 ? "match" : "matches"
    }`
  : "Check potential matches"}
                  </div>
                  <button
                    className="text-button"
                    onClick={() => handleViewMatches(need.needId)}
                  >
                    {selectedNeed === need.needId ? "Hide matches" : "View matches"}
                    <ArrowRight size={15} />
                  </button>

                  {selectedNeed === need.needId && (
  <div className="matches-list">
    {matchingNeedId === need.needId ? (
      <p>Finding suitable donations...</p>
    ) : matchErrors[need.needId] ? (
      <p style={{ color: "red" }}>
        {matchErrors[need.needId]}
      </p>
    ) : matches.length === 0 ? (
      <p>No suitable donations available yet.</p>
    ) : (
      
matches.map((match) => (
  <div className="match-item" key={match.donationId}>
    <strong>{match.donorName}</strong>

    <span>
      {match.quantity} {match.itemType.toLowerCase()}s · {match.city}
    </span>

    <span className="match-score">
      {match.score}% match · {match.matchStrength}
    </span>

    <small>
      {match.reasons.join(" · ")}
    </small>
  </div>
))

    )}
  </div>
)}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------- VOLUNTEER PAGE ----------------

function Volunteer({ donations, claimDonation, updateStatus }) {
  const [volunteerName, setVolunteerName] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
const [processingId, setProcessingId] = useState(null);

  const available = donations.filter((d) => {
    const matchesSearch =
      d.itemType.toLowerCase().includes(search.toLowerCase()) ||
      d.city.toLowerCase().includes(search.toLowerCase());

    return d.status === "AVAILABLE" && matchesSearch;
  });

  const claimed = donations.filter(
    (d) => d.status === "CLAIMED" || d.status === "PICKED_UP"
  );

  async function handleClaim(id) {
  if (!volunteerName.trim()) {
    setMessage("Please enter your name before claiming a pickup.");
    setErrorMessage("");
    return;
  }

  setMessage("");
  setErrorMessage("");
  setProcessingId(id);

  try {
    await claimDonation(id, volunteerName.trim());
    setMessage("Pickup claimed successfully!");
  } catch (error) {
    console.error("Failed to claim donation:", error);
    setErrorMessage(
      error.message || "Unable to claim this pickup. Please try again."
    );
  } finally {
    setProcessingId(null);
  }
}

async function handleStatusChange(id, status) {
  setMessage("");
  setErrorMessage("");
  setProcessingId(id);

  try {
    await updateStatus(id, status);
    setMessage(`Donation status updated to ${status.replaceAll("_", " ")}!`);
  } catch (error) {
    console.error("Failed to update donation status:", error);
    setErrorMessage(
      error.message || "Unable to update status. Please try again."
    );
  } finally {
    setProcessingId(null);
  }
}

  return (
    <div className="page-container">
      <PageHeading
        eyebrow="FOR VOLUNTEERS"
        title="Be the helping hand."
        description="Find available winter donations near you and help deliver warmth to those who need it."
      />

      <div className="volunteer-intro">
        <div>
          <Truck size={32} />
          <h3>Every pickup counts.</h3>
          <p>Claim a donation and help it reach the right people.</p>
        </div>
        <div className="volunteer-input">
          <label>Your name</label>
          <input
            value={volunteerName}
            onChange={(e) => setVolunteerName(e.target.value)}
            placeholder="Enter volunteer name"
          />
        </div>
      </div>

      {message && <div className="success-message">{message}</div>}

{errorMessage && (
  <p style={{ color: "red", marginBottom: "15px" }}>
    {errorMessage}
  </p>
)}

      <div className="section-heading left-heading">
        <h2>Available pickups</h2>
        <p>Browse donations waiting to be collected.</p>
      </div>

      <div className="search-box">
        <Search size={18} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by item or city..."
        />
      </div>

      <div className="card-grid">
        {available.map((donation) => (
          <div className="listing-card" key={donation.donationId}>
            <div className="listing-icon"><Package size={24} /></div>
            <h3>{donation.itemType}</h3>
            <p>{donation.quantity} items · {donation.size}</p>
            <div className="listing-meta">
              <span><Users size={14} /> {donation.donorName}</span>
              <span><MapPin size={14} /> {donation.city}</span>
            </div>
            <button
  className="btn btn-primary btn-full"
  onClick={() => handleClaim(donation.donationId)}
  disabled={processingId === donation.donationId}
>
  {processingId === donation.donationId
    ? "Claiming..."
    : "Claim pickup"}
  <ArrowRight size={16} />
</button>
          </div>
        ))}
      </div>

      {available.length === 0 && (
        <EmptyState message="No available pickups match your search." />
      )}

      <section className="section compact-section">
        <h2>Active volunteer pickups</h2>
        <div className="card-grid">
          {claimed.map((d) => (
            <div className="listing-card" key={d.donationId}>
              <div className="listing-top">
                <h3>{d.itemType}</h3>
                <StatusBadge status={d.status} />
              </div>
              <p>Claimed by {d.volunteerName}</p>
              <p><MapPin size={14} /> {d.city}</p>
              <select
  value={d.status}
  disabled={processingId === d.donationId}
  onChange={(e) =>
    handleStatusChange(d.donationId, e.target.value)
  }
>
  {d.status === "CLAIMED" && (
    <>
      <option value="CLAIMED">Claimed</option>
      <option value="PICKED_UP">Picked up</option>
    </>
  )}

  {d.status === "PICKED_UP" && (
    <>
      <option value="PICKED_UP">Picked up</option>
      <option value="DELIVERED">Delivered</option>
    </>
  )}
</select>
            </div>
          ))}
          {claimed.length === 0 && (
            <EmptyState message="No active pickups yet." />
          )}
        </div>
      </section>
    </div>
  );
}

// ---------------- DASHBOARD PAGE ----------------

function Dashboard({ donations, needs ,dashboardStats}) {
  const statuses = [
    { label: "AVAILABLE", count: dashboardStats.availableDonations },
    { label: "CLAIMED", count: dashboardStats.claimedDonations },
    { label: "PICKED_UP", count: dashboardStats.pickedUpDonations },
    { label: "DELIVERED", count: dashboardStats.deliveredDonations },
  ];

  return (
    <div className="page-container">
      <PageHeading
        eyebrow="IMPACT OVERVIEW"
        title="Every donation counts."
        description="Track donations, requirements and volunteer activity in one place."
      />

      <div className="stats-section dashboard-stats">
  <StatCard
    icon={<Package />}
    value={dashboardStats.totalDonations}
    label="Total donations"
  />

  <StatCard
    icon={<Clock />}
    value={dashboardStats.availableDonations}
    label="Available"
  />

  <StatCard
    icon={<Truck />}
    value={
      dashboardStats.claimedDonations +
      dashboardStats.pickedUpDonations
    }
    label="In progress"
  />

  <StatCard
    icon={<CheckCircle2 />}
    value={dashboardStats.deliveredDonations}
    label="Delivered"
  />
</div>

      <section className="section compact-section">
        <h2>Donation status overview</h2>
        <div className="status-overview">
          {statuses.map((status) => {
  const count = status.count;

  const percentage = dashboardStats.totalDonations
    ? (count / dashboardStats.totalDonations) * 100
    : 0;

            return (
              <div className="progress-item" key={status}>
                <div className="listing-top">
                  <strong>{status.label.replaceAll("_", " ")}</strong>
                  <span>{count}</span>
                </div>
                <div className="progress-track">
                  <div style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section compact-section">
        <h2>Latest donations</h2>
        <div className="card-grid">
          {donations.slice(0, 6).map((d) => (
            <DonationCard key={d.donationId} donation={d} />
          ))}
        </div>
      </section>

      <section className="section compact-section">
        <h2>NGO requirements ({dashboardStats.totalNGORequests})</h2>
        <div className="card-grid">
          {needs.map((need) => (
            <div className="listing-card" key={need.needId}>
              <h3>{need.ngoName}</h3>
              <p>{need.quantityRequired} × {need.itemType}</p>
              <span className="meta-text">
                <MapPin size={14} /> {need.city}
              </span>
              <StatusBadge status={need.urgency} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ---------------- MAIN APPLICATION ----------------

function AppContent() {
  
const [donations, setDonations] = useState([]);
const [needs, setNeeds] = useState([]);

const [dashboardStats, setDashboardStats] = useState(null);

const [loading, setLoading] = useState(true);
const [apiError, setApiError] = useState("");

useEffect(() => {
  async function loadData() {
    try {
      setLoading(true);
      setApiError("");

      const [donationsData, needsData, dashboardData] =
        await Promise.all([
          getDonations(),
          getNeeds(),
          getDashboard(),
        ]);

      setDonations(donationsData);
      setNeeds(needsData);

      // Support either a direct response or a wrapped response.
      setDashboardStats(dashboardData.dashboard ?? dashboardData);

    } catch (error) {
      console.error("Failed to load WinterWardrobe data:", error);
      setApiError(error.message);
    } finally {
      setLoading(false);
    }
  }

  loadData();
}, []);


  async function addDonation(donation) {
  const response = await createDonation({
    donorName: donation.donorName,
    itemType: donation.itemType,
    quantity: Number(donation.quantity),
    size: donation.size,
    condition: donation.condition,
    city: donation.city,
  });

  // Support either a direct donation object or a wrapped response.
  const savedDonation = response.donation ?? response;

  setDonations((previous) => [savedDonation, ...previous]);

  return savedDonation;
}

  async function addNeed(need) {
  const response = await createNeed({
    ngoName: need.ngoName,
    itemType: need.itemType,
    quantityRequired: Number(need.quantityRequired),
    size: need.size,
    city: need.city,
    urgency: need.urgency,
  });

  const savedNeed = response.need ?? response;

  setNeeds((previous) => [savedNeed, ...previous]);

  return savedNeed;
}

  async function claimDonation(donationId, volunteerName) {
  const response = await claimDonationAPI(donationId, volunteerName);

  const updatedDonation = response.donation ?? response;

  setDonations((previous) =>
    previous.map((d) =>
      d.donationId === donationId
        ? {
            ...d,
            ...(updatedDonation.donationId ? updatedDonation : {}),
            status: "CLAIMED",
            volunteerName,
            claimedAt: updatedDonation.claimedAt || new Date().toISOString(),
          }
        : d
    )
  );

  return updatedDonation;
}

  async function updateStatus(donationId, status) {
  const response = await updateDonationStatusAPI(donationId, status);

  const updatedDonation = response.donation ?? response;

  setDonations((previous) =>
    previous.map((d) =>
      d.donationId === donationId
        ? {
            ...d,
            ...(updatedDonation.donationId ? updatedDonation : {}),
            status,
          }
        : d
    )
  );

  return updatedDonation;
}
  

return (
  <div className="app-shell">
    <Navbar />

    <main className="main-content">
      {loading && (
        <p style={{ textAlign: "center", padding: "30px" }}>
          Loading WinterWardrobe data...
        </p>
      )}

      {apiError && (
        <p style={{ textAlign: "center", color: "red", padding: "20px" }}>
          Unable to connect to AWS: {apiError}
        </p>
      )}

      {!loading && !apiError && (
        <Routes>
          <Route
            path="/"
            element={<Home donations={donations} needs={needs} />}
          />

          <Route
            path="/donate"
            element={<Donor donations={donations} addDonation={addDonation} />}
          />

          <Route
  path="/ngo"
  element={
    <NGO
      needs={needs}
      donations={donations}
      addNeed={addNeed}
    />
  }
/>

          <Route
            path="/volunteer"
            element={
              <Volunteer
                donations={donations}
                claimDonation={claimDonation}
                updateStatus={updateStatus}
              />
            }
          />

          <Route
  path="/dashboard"
  element={
    <Dashboard
      donations={donations}
      needs={needs}
      dashboardStats={dashboardStats}
    />
  }
/>
        </Routes>
      )}
    </main>

    <Footer />
  </div>
);

}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
