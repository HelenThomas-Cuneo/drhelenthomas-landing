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
const ACCOUNT_ID = 2345273;

// ── Token management ──────────────────────────────────────────────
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
      Authorization: "Basic " + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64"),
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: currentTokens.refresh_token }),
  });
  if (!res.ok) throw new Error(`Token refresh failed: ${await res.text()}`);
  const newTokens = await res.json();
  currentTokens.access_token = newTokens.access_token;
  currentTokens.refresh_token = newTokens.refresh_token;
  return newTokens.access_token;
}

async function getAccessToken() {
  if (!currentTokens.refresh_token) throw new Error("No AWeber tokens configured");
  return refreshAccessToken();
}

// ── Landing page configs ──────────────────────────────────────────
const PAGES = {
  "healing-seekers": {
    listId: 6911360,
    title: "Healing Starts From Within",
    subtitle: "You're not broken... your body just needs the right support to remember how to heal.",
    headline: "Join 2,000+ Healing Seekers",
    description: "Get weekly protocols blending Ayurveda, chiropractic care, and functional medicine... delivered with warmth and zero jargon.",
    buttonText: "Send Me Healing Wisdom",
    ebook: { title: "Just Tell Me What to Eat", url: "https://drhelenthomasdc.mysamcart.com/checkout/just-tell-me-what-to-eat" },
    accent: "#7c956b",
    accentDark: "#5a7a48",
    accentLight: "#e8f0e4",
    bg: "#faf8f4",
    trustLine: "Trusted by holistic healing seekers worldwide",
    symptomHook: "Fatigue... brain fog... digestive issues... your body is sending signals.",
  },
  "ayurveda-made-easy": {
    listId: 6941283,
    title: "Ayurveda Without the Overwhelm",
    subtitle: "Bloating... sluggish digestion... skin flare-ups... sound familiar?",
    headline: "Ancient Wisdom, Modern Results",
    description: "Simple Ayurvedic protocols you can start tonight... no Sanskrit degree required. Real symptom relief from a real doctor.",
    buttonText: "Start My Ayurveda Journey",
    ebook: { title: "Healing with Kulthi", url: "https://drhelenthomasdc.mysamcart.com/checkout/healing-with-kulthi" },
    accent: "#c8a96e",
    accentDark: "#a68b4b",
    accentLight: "#f5edd8",
    bg: "#fdf9f3",
    trustLine: "30+ years of Ayurvedic clinical practice",
    symptomHook: "Bloating... low energy... stubborn weight... your weak and depleted digestive system needs ancient support.",
  },
  "thomas-chiropractic": {
    listId: 6862618,
    title: "Your Spine Holds the Secret",
    subtitle: "Migraines... neck pain... numbness... your brain and brainstem are trying to tell you something.",
    headline: "Chiropractic Care That Goes Deeper",
    description: "Dr. Helen Thomas D.C. shares 30+ years of chiropractic protocols that address the root cause... not just the symptom.",
    buttonText: "Get My Healing Protocol",
    ebook: { title: "When Treatment Saves Your Life but Taxes Your Health", url: "https://drhelenthomasdc.mysamcart.com/checkout/when-treatment-saves-your-life-but-taxes-your-health-" },
    accent: "#5b8a9a",
    accentDark: "#3d6d7d",
    accentLight: "#e0f0f5",
    bg: "#f5fafb",
    trustLine: "30+ years in chiropractic care",
    symptomHook: "Migraines... neck pain... tingling... your brain and brainstem need attention.",
  },
  "thomas-ayurveda": {
    listId: 6941288,
    title: "The Ayurveda Protocol",
    subtitle: "Fatigue... blood sugar swings... brain fog... your body is whispering before it screams.",
    headline: "Dr. Helen's Clinical Ayurveda",
    description: "Evidence-based Ayurvedic medicine meets modern functional health... protocols that work for women over 50.",
    buttonText: "Send Me The Protocols",
    ebook: { title: "17 Early Warning Signs of Diabetes You're Ignoring", url: "https://drhelenthomasdc.mysamcart.com/checkout/17-early-warning-signs-of-diabetes-youre-ignoring" },
    accent: "#8b6b4a",
    accentDark: "#6d4f33",
    accentLight: "#f2e8dc",
    bg: "#fdf8f2",
    trustLine: "Clinical Ayurvedic protocols backed by modern research",
    symptomHook: "Fatigue... blood sugar crashes... brain fog... these are early warning signs.",
  },
  "helen-mary-thomas": {
    listId: 6941284,
    title: "Age Is Just a Number",
    subtitle: "Feeling older than you should... stiff joints... low energy... it doesn't have to be this way.",
    headline: "Reverse Aging Naturally",
    description: "Dr. Helen Thomas shares her personal anti-aging protocols blending Ayurveda, breathwork, and functional nutrition.",
    buttonText: "Show Me How to Reverse Aging",
    ebook: { title: "Reverse Aging in 4 Bites a Day", url: "https://drhelenthomasdc.mysamcart.com/checkout/reverse-aging-in-4-bites-a-day-the-natural-shortcut-to-feeling-younger-and-thinking-clearer" },
    accent: "#9b6b8a",
    accentDark: "#7d4f6d",
    accentLight: "#f5e8f0",
    bg: "#fdf5fa",
    trustLine: "Anti-aging protocols from 30+ years of clinical practice",
    symptomHook: "Stiff joints... low energy... brain fog... aging doesn't have to feel like this.",
  },
  "life-vessel": {
    listId: 6941285,
    title: "Restore Your Senses",
    subtitle: "Lost your sense of smell... taste feels dull... sinuses won't clear... there is a way back.",
    headline: "Life Vessel of Nor Cal",
    description: "Ayurvedic protocols for sensory restoration... smell, taste, and sinus health through ancient healing practices.",
    buttonText: "Restore My Senses",
    ebook: { title: "Smell and Taste Loss: Ayurveda Healthy Practices", url: "https://drhelenthomasdc.mysamcart.com/checkout/smell-and-taste-loss-ayurveda-healthy-practices" },
    accent: "#6b8a7c",
    accentDark: "#4f6d5f",
    accentLight: "#e0f0e8",
    bg: "#f5faf7",
    trustLine: "Sensory restoration through Ayurvedic medicine",
    symptomHook: "Smell loss... taste changes... sinus pressure... your senses can come back.",
  },
  "heartblog": {
    listId: 6941287,
    title: "Grief Lives in Your Body",
    subtitle: "Unexplained weight gain... emotional eating... heaviness in your chest... grief is stored in your tissues.",
    headline: "Heal Your Heart, Heal Your Body",
    description: "Dr. Helen connects the dots between emotional loss and physical symptoms... with gentle protocols that honor your grief.",
    buttonText: "Start Healing My Heart",
    ebook: { title: "Grief Makes You Fat", url: "https://drhelenthomasdc.mysamcart.com/checkout/grief-makes-you-fat" },
    accent: "#a06b6b",
    accentDark: "#804f4f",
    accentLight: "#f5e0e0",
    bg: "#fdf5f5",
    trustLine: "Grief-informed healing protocols",
    symptomHook: "Weight gain... emotional eating... chest heaviness... grief shows up in your body.",
  },
  "affiliates": {
    listId: 6923993,
    title: "Partner With Dr. Helen",
    subtitle: "Share healing wisdom and earn... join the Healing Intelligence affiliate community.",
    headline: "Become a Healing Partner",
    description: "Promote Dr. Helen's eBooks and courses to your audience... earn commissions while spreading real health solutions.",
    buttonText: "Join the Affiliate Program",
    ebook: { title: "Foodborne Wisdom", url: "https://drhelenthomasdc.mysamcart.com/checkout/foodborne-wisdom" },
    accent: "#6b7c8a",
    accentDark: "#4f5f6d",
    accentLight: "#e0e8f0",
    bg: "#f5f8fa",
    trustLine: "20+ eBooks and growing product catalog",
    symptomHook: "Ready to share healing wisdom and earn while doing it?",
  },
};

// ── Routes ────────────────────────────────────────────────────────

app.get("/health", (req, res) => res.json({ status: "ok" }));

// Subscribe endpoint
app.post("/api/subscribe", async (req, res) => {
  const { email, list_id, name } = req.body;

  if (!email || !list_id) {
    return res.status(400).json({ error: "Missing email or list" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address" });
  }

  try {
    const token = await getAccessToken();
    const result = await fetch(`${AWEBER_API}/accounts/${ACCOUNT_ID}/lists/${list_id}/subscribers`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, name: name || undefined, ad_tracking: "dr-helen-landing-page" }),
    });
    const data = await result.text();

    if (result.status === 201) {
      res.json({ success: true, message: "You're in! Check your inbox." });
    } else if (result.status === 400 && data.includes("already subscribed")) {
      res.json({ success: true, message: "You're already subscribed! We've got you covered." });
    } else if (result.status === 400 && data.includes("blocked")) {
      res.status(400).json({ error: "That email address can't be used. Please try a different one." });
    } else {
      console.error("Subscribe error:", result.status, data);
      res.status(400).json({ error: "Something went wrong. Please try again." });
    }
  } catch (err) {
    console.error("Subscribe error:", err.message);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
});

// Page config endpoint (for client-side rendering)
app.get("/api/page/:slug", (req, res) => {
  const page = PAGES[req.params.slug];
  if (!page) return res.status(404).json({ error: "Page not found" });
  res.json(page);
});

// Hub page listing all landing pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "hub.html"));
});

// Individual landing pages
app.get("/:slug", (req, res) => {
  if (PAGES[req.params.slug]) {
    res.sendFile(path.join(__dirname, "public", "landing.html"));
  }
});

const PORT = process.env.PORT || 3099;
app.listen(PORT, () => {
  console.log(`\n  Dr. Helen's Landing Pages`);
  console.log(`  -> http://localhost:${PORT}\n`);
  Object.keys(PAGES).forEach(slug => console.log(`     /${slug}`));
  console.log("");
});
