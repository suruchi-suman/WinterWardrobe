
const {
  DynamoDBClient,
} = require("@aws-sdk/client-dynamodb");

const {
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
  UpdateCommand,
} = require("@aws-sdk/lib-dynamodb");

const crypto = require("crypto");

// ------------------------------------------
// 1. DynamoDB configuration
// ------------------------------------------

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-south-1",
});

const db = DynamoDBDocumentClient.from(client);

const DONATIONS_TABLE = process.env.DONATIONS_TABLE;
const NEEDS_TABLE = process.env.NEEDS_TABLE;

// ------------------------------------------
// 2. Common response helper
// ------------------------------------------

function response(statusCode, data) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    },
    body: JSON.stringify(data),
  };
}

// ------------------------------------------
// 3. Request body parser
// ------------------------------------------

function parseBody(event) {
  if (!event.body) return {};

  try {
    return JSON.parse(event.body);
  } catch {
    throw new Error("Invalid JSON request body");
  }
}

// ------------------------------------------
// 4. Get all records
// ------------------------------------------

async function getAllRecords(tableName) {
  const result = await db.send(
    new ScanCommand({
      TableName: tableName,
    })
  );

  return result.Items || [];
}

// ------------------------------------------
// 5. Create donation
// ------------------------------------------

async function createDonation(body) {
  const required = [
    "donorName",
    "itemType",
    "quantity",
    "condition",
    "city",
  ];

  for (const field of required) {
    if (body[field] === undefined || body[field] === null ||
        body[field] === "") {
      return response(400, {
        message: `Missing required field: ${field}`,
      });
    }
  }

  const quantity = Number(body.quantity);

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return response(400, {
      message: "Quantity must be a positive whole number",
    });
  }

  const donation = {
    donationId: `DON-${crypto.randomUUID()}`,
    donorName: String(body.donorName).trim(),
    itemType: String(body.itemType).trim(),
    quantity,
    size: body.size || "All sizes",
    condition: String(body.condition),
    city: String(body.city).trim(),
    status: "AVAILABLE",
    createdAt: new Date().toISOString(),
  };

  await db.send(
    new PutCommand({
      TableName: DONATIONS_TABLE,
      Item: donation,
    })
  );

  return response(201, {
    message: "Donation created successfully",
    donation,
  });
}

// ------------------------------------------
// 6. Get donations
// ------------------------------------------

async function listDonations() {
  const donations = await getAllRecords(DONATIONS_TABLE);

  donations.sort((a, b) =>
    (b.createdAt || "").localeCompare(a.createdAt || "")
  );

  return response(200, donations);
}

// ------------------------------------------
// 7. Create NGO requirement
// ------------------------------------------

async function createNeed(body) {
  const required = [
    "ngoName",
    "itemType",
    "quantityRequired",
    "city",
  ];

  for (const field of required) {
    if (body[field] === undefined || body[field] === null ||
        body[field] === "") {
      return response(400, {
        message: `Missing required field: ${field}`,
      });
    }
  }

  const quantityRequired = Number(body.quantityRequired);

  if (!Number.isInteger(quantityRequired) || quantityRequired <= 0) {
    return response(400, {
      message: "Required quantity must be a positive whole number",
    });
  }

  const need = {
    needId: `NEED-${crypto.randomUUID()}`,
    ngoName: String(body.ngoName).trim(),
    itemType: String(body.itemType).trim(),
    quantityRequired,
    size: body.size || "All sizes",
    city: String(body.city).trim(),
    urgency: body.urgency || "MEDIUM",
    status: "OPEN",
    createdAt: new Date().toISOString(),
  };

  await db.send(
    new PutCommand({
      TableName: NEEDS_TABLE,
      Item: need,
    })
  );

  return response(201, {
    message: "NGO requirement created successfully",
    need,
  });
}

// ------------------------------------------
// 8. Get NGO requirements
// ------------------------------------------

async function listNeeds() {
  const needs = await getAllRecords(NEEDS_TABLE);

  needs.sort((a, b) =>
    (b.createdAt || "").localeCompare(a.createdAt || "")
  );

  return response(200, needs);
}

// ------------------------------------------
// 9. Intelligent donation matching
// ------------------------------------------

function calculateMatch(donation, need) {
  let score = 0;
  const reasons = [];

  if (
    donation.itemType.toLowerCase() ===
    need.itemType.toLowerCase()
  ) {
    score += 40;
    reasons.push("Exact item category match");
  } else {
    return null;
  }

  if (
    donation.city.toLowerCase() ===
    need.city.toLowerCase()
  ) {
    score += 25;
    reasons.push("Same city");
  }

  if (
    donation.size === need.size ||
    donation.size === "All sizes" ||
    need.size === "All sizes"
  ) {
    score += 15;
    reasons.push("Compatible size");
  }

  if (
    ["NEW", "GOOD"].includes(
      String(donation.condition).toUpperCase()
    )
  ) {
    score += 10;
    reasons.push("New or good condition");
  }

  if (Number(donation.quantity) > 0) {
    score += 10;
    reasons.push("Donation quantity available");
  }

  return {
    donationId: donation.donationId,
    donorName: donation.donorName,
    itemType: donation.itemType,
    quantity: donation.quantity,
    city: donation.city,
    size: donation.size,
    condition: donation.condition,
    status: donation.status,
    score,
    matchStrength:
      score >= 75
        ? "STRONG"
        : score >= 50
        ? "POTENTIAL"
        : "WEAK",
    reasons,
  };
}

async function getMatches(needId) {
  const needs = await getAllRecords(NEEDS_TABLE);
  const need = needs.find((item) => item.needId === needId);

  if (!need) {
    return response(404, {
      message: "NGO requirement not found",
    });
  }

  const donations = await getAllRecords(DONATIONS_TABLE);

  const matches = donations
    .filter((donation) => donation.status === "AVAILABLE")
    .map((donation) => calculateMatch(donation, need))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);

  return response(200, {
    need,
    matches,
    totalMatches: matches.length,
    note: "These are potential matches, not reserved or allocated quantities.",
  });
}

// ------------------------------------------
// 10. Volunteer claims a donation
// ------------------------------------------

async function claimDonation(donationId, body) {
  if (!body.volunteerName || !String(body.volunteerName).trim()) {
    return response(400, {
      message: "Volunteer name is required",
    });
  }

  try {
    const result = await db.send(
      new UpdateCommand({
        TableName: DONATIONS_TABLE,
        Key: { donationId },

        UpdateExpression:
          "SET #status = :claimed, volunteerName = :name, claimedAt = :time",

        ConditionExpression: "#status = :available",

        ExpressionAttributeNames: {
          "#status": "status",
        },

        ExpressionAttributeValues: {
          ":claimed": "CLAIMED",
          ":available": "AVAILABLE",
          ":name": String(body.volunteerName).trim(),
          ":time": new Date().toISOString(),
        },

        ReturnValues: "ALL_NEW",
      })
    );

    return response(200, {
      message: "Donation claimed successfully",
      donation: result.Attributes,
    });
  } catch (error) {
    if (
      error.name === "ConditionalCheckFailedException"
    ) {
      return response(409, {
        message: "This donation is no longer available",
      });
    }

    throw error;
  }
}

// ------------------------------------------
// 11. Update pickup/delivery status
// ------------------------------------------

async function updateDonationStatus(donationId, body) {
  const allowedTransitions = {
    PICKED_UP: "CLAIMED",
    DELIVERED: "PICKED_UP",
  };

  const newStatus = body.status;
  const expectedStatus = allowedTransitions[newStatus];

  if (!expectedStatus) {
    return response(400, {
      message: "Allowed status updates: PICKED_UP or DELIVERED",
    });
  }

  try {
    const result = await db.send(
      new UpdateCommand({
        TableName: DONATIONS_TABLE,
        Key: { donationId },

        UpdateExpression:
          "SET #status = :newStatus, updatedAt = :updatedAt",

        ConditionExpression: "#status = :expectedStatus",

        ExpressionAttributeNames: {
          "#status": "status",
        },

        ExpressionAttributeValues: {
          ":newStatus": newStatus,
          ":expectedStatus": expectedStatus,
          ":updatedAt": new Date().toISOString(),
        },

        ReturnValues: "ALL_NEW",
      })
    );

    return response(200, {
      message: `Donation status updated to ${newStatus}`,
      donation: result.Attributes,
    });
  } catch (error) {
    if (
      error.name === "ConditionalCheckFailedException"
    ) {
      return response(409, {
        message: "Donation not found or status transition is invalid",
      });
    }

    throw error;
  }
}

// ------------------------------------------
// 12. Dashboard statistics
// ------------------------------------------

async function getDashboard() {
  const [donations, needs] = await Promise.all([
    getAllRecords(DONATIONS_TABLE),
    getAllRecords(NEEDS_TABLE),
  ]);

  const totalQuantity = donations.reduce(
    (sum, donation) => sum + Number(donation.quantity || 0),
    0
  );

  return response(200, {
    totalDonations: donations.length,
    totalItemsDonated: totalQuantity,
    totalNGORequests: needs.length,
    availableDonations: donations.filter(
      (d) => d.status === "AVAILABLE"
    ).length,
    claimedDonations: donations.filter(
      (d) => d.status === "CLAIMED"
    ).length,
    pickedUpDonations: donations.filter(
      (d) => d.status === "PICKED_UP"
    ).length,
    deliveredDonations: donations.filter(
      (d) => d.status === "DELIVERED"
    ).length,
  });
}

// ------------------------------------------
// 13. Main Lambda handler
// ------------------------------------------

exports.handler = async (event) => {
  try {
    const method =
      event.requestContext?.http?.method ||
      event.httpMethod;

    const path = event.rawPath || event.path || "";

    if (method === "OPTIONS") {
      return response(200, { message: "CORS preflight successful" });
    }

    const body = parseBody(event);

    // Donations
    if (method === "POST" && path === "/donations") {
      return await createDonation(body);
    }

    if (method === "GET" && path === "/donations") {
      return await listDonations();
    }

    // NGO requirements
    if (method === "POST" && path === "/needs") {
      return await createNeed(body);
    }

    if (method === "GET" && path === "/needs") {
      return await listNeeds();
    }

    // Matching
    const matchRoute = path.match(/^\/matches\/([^/]+)$/);

    if (method === "GET" && matchRoute) {
      return await getMatches(
        decodeURIComponent(matchRoute[1])
      );
    }

    // Volunteer claim
    const claimRoute = path.match(
      /^\/donations\/([^/]+)\/claim$/
    );

    if (method === "POST" && claimRoute) {
      return await claimDonation(
        decodeURIComponent(claimRoute[1]),
        body
      );
    }

    // Donation status
    const statusRoute = path.match(
      /^\/donations\/([^/]+)\/status$/
    );

    if (method === "PATCH" && statusRoute) {
      return await updateDonationStatus(
        decodeURIComponent(statusRoute[1]),
        body
      );
    }

    // Dashboard
    if (method === "GET" && path === "/dashboard") {
      return await getDashboard();
    }

    return response(404, {
      message: "API route not found",
      method,
      path,
    });
  } catch (error) {
    console.error("WinterWardrobe API Error:", error);

    return response(500, {
      message: "Internal server error",
    });
  }
};
