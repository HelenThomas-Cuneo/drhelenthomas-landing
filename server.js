const express = require("express");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const CLIENT_ID = process.env.AWEBER_CLIENT_ID;
const CLIENT_SECRET = process.env.AWEBER_CLIENT_SECRET;
const AWEBER_API = "https://api.aweber.com/1.0";
const AWEBER_TOKEN_URL = "https://auth.aweber.com/oauth2/token";

// ── Token management (in-memory for cloud, seeded from env) ──────
let currentTokens = {
  access_token: process.env.AWEBER_ACCESS_TOKEN || null,
  refresh_token: process.env.AWEBER_REFRESH_TOKEN || null,
};

async function refreshAccessToken() {
  if (!currentTokens.refresh_token) throw new Error("No refresh token available");

  const res = await fetch(AWEBER_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization:
        "Basic " +
        Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64"),
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: currentTokens.refresh_token,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Token refresh failed: ${err}`);
  }

  const newTokens = await res.json();
  // Update in-memory tokens so next call uses the fresh refresh_token
  currentTokens.access_token = newTokens.access_token;
  currentTokens.refresh_token = newTokens.refresh_token;
  return newTokens.access_token;
}

async function getAccessToken() {
  if (!currentTokens.refresh_token) throw new Error("No AWeber tokens configured");
  return refreshAccessToken();
}

async function aweberGet(endpoint) {
  const token = await getAccessToken();
  const res = await fetch(`${AWEBER_API}${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`AWeber API error: ${res.status} ${err}`);
  }
  return res.json();
}

async function aweberPost(endpoint, body) {
  const token = await getAccessToken();
  const res = await fetch(`${AWEBER_API}${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.text() };
}

// ── eBook CTAs mapped to AWeber list topics ──────────────────────
const EBOOKS = {
  "thomas chiropractic": { title: "When Treatment Saves Your Life but Taxes Your Health", url: "https://drhelenthomasdc.mysamcart.com/checkout/when-treatment-saves-your-life-but-taxes-your-health-" },
  "Healing Seekers": { title: "Just Tell Me What to Eat", url: "https://drhelenthomasdc.mysamcart.com/checkout/just-tell-me-what-to-eat" },
  "Affiliates Account": { title: "Foodborne Wisdom", url: "https://drhelenthomasdc.mysamcart.com/checkout/foodborne-wisdom" },
  "Ayurveda Made Easy": { title: "Healing with Kulthi", url: "https://drhelenthomasdc.mysamcart.com/checkout/healing-with-kulthi" },
  "Helen Mary Thomas": { title: "Reverse Aging in 4 Bites a Day", url: "https://drhelenthomasdc.mysamcart.com/checkout/reverse-aging-in-4-bites-a-day-the-natural-shortcut-to-feeling-younger-and-thinking-clearer" },
  "Llfe Vessel of Nor Cal": { title: "Smell and Taste Loss: Ayurveda Healthy Practices", url: "https://drhelenthomasdc.mysamcart.com/checkout/smell-and-taste-loss-ayurveda-healthy-practices" },
  "heartBlog": { title: "Grief Makes You Fat", url: "https://drhelenthomasdc.mysamcart.com/checkout/grief-makes-you-fat" },
  "Thomas Ayurveda": { title: "17 Early Warning Signs of Diabetes You're Ignoring", url: "https://drhelenthomasdc.mysamcart.com/checkout/17-early-warning-signs-of-diabetes-youre-ignoring" },
};

// ── Routes ────────────────────────────────────────────────────────

// Health check
app.get("/health", (req, res) => res.json({ status: "ok" }));

// Get all AWeber lists
app.get("/api/lists", async (req, res) => {
  try {
    const accounts = await aweberGet("/accounts");
    const accountId = accounts.entries[0].id;
    const lists = await aweberGet(`/accounts/${accountId}/lists`);

    const formatted = lists.entries.map((l) => ({
      id: l.id,
      name: l.name,
      subscribers_count: l.total_subscribers_count,
      self_link: l.self_link,
      ebook: EBOOKS[l.name] || null,
    }));

    res.json({ accountId, lists: formatted });
  } catch (err) {
    console.error("List fetch error:", err.message);
    res.status(500).json({ error: "Failed to fetch lists" });
  }
});

// Subscribe email to a list
app.post("/api/subscribe", async (req, res) => {
  const { email, list_id, account_id, name } = req.body;

  if (!email || !list_id || !account_id) {
    return res.status(400).json({ error: "Missing email, list_id, or account_id" });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address" });
  }

  try {
    const body = {
      email,
      ad_tracking: "dr-helen-landing-page",
    };
    if (name) body.name = name;

    const result = await aweberPost(
      `/accounts/${account_id}/lists/${list_id}/subscribers`,
      body
    );

    if (result.status === 201) {
      res.json({ success: true, message: "You're in! Check your inbox." });
    } else if (result.status === 400 && result.data.includes("already subscribed")) {
      res.json({ success: true, message: "You're already subscribed! We've got you covered." });
    } else if (result.status === 400 && result.data.includes("blocked")) {
      res.status(400).json({ error: "That email address can't be used. Please try a different one." });
    } else {
      console.error("Subscribe error:", result.status, result.data);
      res.status(400).json({
        error: "Something went wrong. Please try again.",
      });
    }
  } catch (err) {
    console.error("Subscribe error:", err.message);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
});

// Serve landing page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3099;
app.listen(PORT, () => {
  console.log(`\n  Dr. Helen's Landing Page`);
  console.log(`  -> http://localhost:${PORT}\n`);
});
