# ❄️ WinterWardrobe
### Turning Winter Essentials into Warmth, One Connection at a Time.

<p align="center">
  <strong>Connecting people who have winter essentials to share with communities that need them.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Live-success?style=for-the-badge" alt="Live Status"/>
  <img src="https://img.shields.io/badge/Cloud-AWS-orange?style=for-the-badge&logo=amazonaws" alt="AWS"/>
  <img src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=nodedotjs" alt="Node.js"/>
</p>

<p align="center">
  <a href="https://winterwardrobe.amplify.app/">🌐 Live Application</a> •
  <a href="https://github.com/suruchi-suman/WinterWardrobe">📂 Source Code</a>
</p>

---

## 🧣 About the Project

Winter is a season of warmth for some, but a season of hardship for many.

While individuals and organizations often have extra blankets, sweaters, jackets, and other winter essentials to donate, NGOs and shelters struggle to find the right resources for the people who need them.

The problem isn't always the absence of donations. Sometimes, it's the absence of an effective connection between available resources and actual needs.

**WinterWardrobe bridges that gap.**

It is a cloud-powered winter donation management platform that connects donors, NGOs, and volunteers through an intelligent matching system. It helps transform scattered donations into organized, trackable, and meaningful contributions.

**Because warmth should reach the people who need it most.**

## 💡 The Problem We're Solving

Traditional donation coordination often faces several challenges:

- **Fragmented donations:** Available winter essentials are scattered across individuals and organizations.
- **Unmet requirements:** NGOs struggle to find donations that match their specific needs.
- **Inefficient coordination:** Finding suitable donors and coordinating pickups can involve significant manual effort.
- **Limited transparency:** Donors and NGOs may lack visibility into the delivery process.
- **Resource mismatch:** A donation may exist, but its location, category, or size may not match an NGO's requirement.

WinterWardrobe addresses these challenges through a centralized, intelligent donation coordination platform.

## ✨ Key Features

### 1. 🧥 Donor Portal
Make donating simple and accessible.

- List blankets, sweaters, jackets, shawls, and other winter essentials.
- Specify quantity, size, condition, and city.
- Submit donations directly to the cloud database.
- Track the availability and status of listed donations.

### 2. 🏠 NGO Request Management
Help organizations communicate what they actually need.

- Create winter-essential requirements.
- Specify item category, required quantity, size, city, and urgency.
- View available donations matching each requirement.
- Access match scores and explanations for better coordination.

### 3. 🧠 Intelligent Donation Matching
**The signature feature of WinterWardrobe.**

Instead of simply displaying all available donations, WinterWardrobe evaluates their compatibility with individual NGO requirements.

Each potential match receives a score out of 100.

| Matching parameter | Weight |
|---|---:|
| Exact item category | 40 points |
| Same city | 25 points |
| Compatible size | 15 points |
| New or good condition | 10 points |
| Available donation quantity | 10 points |
| **Total** | **100 points** |

Matches are classified into three categories:

- 🟢 **STRONG (75–100):** Highly compatible donation.
- 🟡 **POTENTIAL (50–74):** Partially compatible donation.
- ⚪ **WEAK (Below 50):** Lower compatibility.

Every match includes an explanation of why the donation was recommended, making the process more transparent.

*Note: These are prototype matching weights. Match scores indicate compatibility, not confirmed allocation or fulfillment of an NGO's requested quantity.*

### 4. 🚚 Volunteer Coordination
Turn a potential match into a delivered donation.

Volunteers can claim available donations and update their progress through a structured delivery workflow.

**Donation lifecycle:**

`AVAILABLE → CLAIMED → PICKED_UP → DELIVERED`

- Claim available donations.
- Associate a volunteer with a donation.
- Update pickup and delivery statuses.
- Prevent multiple volunteers from claiming the same donation through conditional database updates.

### 5. 📊 Live Dashboard
Get an overview of the donation ecosystem.

- Total donations.
- Available donations.
- Donations currently in progress.
- Successfully delivered donations.
- Donation status distribution.
- Latest donation activity.
- Total NGO requirements.

Dashboard statistics are retrieved from the AWS backend and reflect the stored application data.

---

## 🏗️ System Architecture

WinterWardrobe follows a serverless, cloud-based architecture powered by AWS.

```mermaid
flowchart TD
    A[Donors] --> F[React Frontend]
    B[NGOs] --> F
    C[Volunteers] --> F

    F --> G[AWS Amplify Hosting]
    G --> H[Amazon API Gateway - HTTP API]

    H --> I[AWS Lambda - Node.js]

    I --> J[(DynamoDB Donations Table)]
    I --> K[(DynamoDB NGO Needs Table)]

    I --> L[Donation Matching Engine]
    L --> J
    L --> K

    I --> H
    H --> F
```

### AWS Services Used

| AWS Service | Purpose |
|---|---|
| AWS Amplify Hosting | Frontend hosting and deployment |
| Amazon API Gateway | HTTP API and REST endpoint management |
| AWS Lambda | Serverless backend and application logic |
| Amazon DynamoDB | Persistent storage for donations and NGO requirements |
| AWS IAM | Secure permissions and Lambda execution role |

### Application Flow

1. Users interact with the React frontend.
2. Frontend requests are sent to Amazon API Gateway.
3. API Gateway invokes the AWS Lambda function.
4. Lambda processes the request and communicates with DynamoDB.
5. The backend returns structured JSON responses.
6. React updates the interface with the latest application data.

The application uses a single Lambda function to handle multiple API routes, keeping the prototype architecture simple and manageable.

---

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript (ES6+)
- HTML5
- CSS3
- React Router
- Lucide React

### Backend
- Node.js
- AWS Lambda
- Amazon API Gateway (HTTP API)
- AWS SDK for JavaScript v3
- DynamoDB Document Client

### Database
- Amazon DynamoDB
- Two dedicated tables for donations and NGO requirements.

### Deployment & Cloud Infrastructure
- AWS Amplify
- AWS Lambda
- Amazon API Gateway
- AWS IAM
- GitHub

---

## 🔌 API Endpoints

The application exposes eight HTTP API routes through Amazon API Gateway.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/donations` | Create a donation |
| GET | `/donations` | Retrieve donations |
| POST | `/needs` | Create an NGO requirement |
| GET | `/needs` | Retrieve NGO requirements |
| GET | `/matches/{needId}` | Retrieve potential donation matches |
| POST | `/donations/{donationId}/claim` | Claim an available donation |
| PATCH | `/donations/{donationId}/status` | Update donation delivery status |
| GET | `/dashboard` | Retrieve dashboard statistics |

---

## 📁 Project Structure

```text
WinterWardrobe/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── backend/
│   ├── index.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

*The backend filenames may differ depending on the final Lambda deployment package.*

---

## 🚀 Run Locally

Want to explore or contribute to WinterWardrobe? Follow these steps.

### Prerequisites

- Node.js and npm
- Git
- AWS account
- An existing WinterWardrobe API Gateway and Lambda deployment

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd WinterWardrobe
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `frontend` directory.

```env
VITE_API_BASE_URL=YOUR_API_GATEWAY_INVOKE_URL
```

For example:

```env
VITE_API_BASE_URL=VITE_API_BASE_URL=https://your-api-id.execute-api.ap-south-1.amazonaws.com
```

### 4. Start the development server

```bash
npm run dev
```

Open the local application at:

`http://localhost:5173`

### 5. Build for production

```bash
npm run build
```

The production-ready frontend is generated inside the `dist/` directory.

**Important:** The frontend requires a deployed backend with the expected API routes and database configuration. Do not commit `.env` files or AWS credentials to GitHub.

---

## ☁️ Deployment

WinterWardrobe is deployed using AWS Amplify Hosting.

The deployment process:

1. Push the frontend source code to GitHub.
2. Connect the repository to AWS Amplify.
3. Configure the frontend root directory as `frontend`.
4. Set the Vite build configuration:
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Output directory: `dist`
5. Configure `VITE_API_BASE_URL` as an Amplify environment variable.
6. Deploy the application.
7. Configure API Gateway CORS to allow the deployed Amplify domain.

GitHub integration enables automatic frontend deployments whenever changes are pushed to the connected branch.

---

## 🌱 Social Impact

WinterWardrobe is built around a simple idea:

**A donation is most valuable when it reaches the person who needs it.**

By bringing donors, NGOs, and volunteers onto one platform, WinterWardrobe aims to:

- Reduce the gap between available resources and actual requirements.
- Improve the visibility of winter-essential donations.
- Make donation coordination more organized.
- Encourage community participation and volunteer involvement.
- Promote more efficient utilization of donated resources.

Every blanket, sweater, and jacket represents more than an item. It represents an opportunity to make someone's winter a little warmer.

---

## 🔮 Future Enhancements

WinterWardrobe has a foundation that can be extended with:

- **AI-powered image recognition:** Automatically identify and categorize donated winter essentials.
- **Location-based matching:** Prioritize geographically convenient donation and pickup opportunities.
- **Real-time notifications:** Notify NGOs and volunteers about new matches and status changes.
- **User authentication and role-based access:** Introduce dedicated donor, NGO, and volunteer accounts.
- **Advanced quantity allocation:** Match multiple donations against larger NGO requirements while preventing over-allocation.
- **Pickup route optimization:** Help volunteers coordinate efficient collection and delivery routes.
- **Impact analytics:** Track fulfilled requirements, delivery trends, and community contributions.

---

## 🔐 Security & Implementation Notes

- AWS IAM roles provide permissions to the Lambda execution environment.
- AWS credentials are not embedded in the frontend.
- API Gateway CORS restricts browser-based requests to configured origins.
- Conditional DynamoDB updates prevent competing volunteers from successfully claiming the same available donation.
- The current prototype does not implement user authentication or authorization. It is intended for demonstration and should not be used with sensitive personal information or treated as a production donation-management system without additional security controls.

---

## ❤️ Built With Purpose

WinterWardrobe was developed as a social-impact project exploring how cloud technology can help solve real-world community coordination problems.

It brings together full-stack development, serverless architecture, database management, and intelligent matching to create a practical solution with a meaningful purpose.

**Technology can build more than applications. It can build connections, communities, and opportunities to make a difference.**

<p align="center">
  <h3>❄️ Let's make every winter a little warmer. 🧣</h3>
  <strong>WinterWardrobe — Where Every Donation Finds Its Purpose.</strong>
</p>
