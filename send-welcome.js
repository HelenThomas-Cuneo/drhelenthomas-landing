const fs = require("fs");
const path = require("path");

const CLIENT_ID = process.env.AWEBER_CLIENT_ID;
const CLIENT_SECRET = process.env.AWEBER_CLIENT_SECRET;
const TOKEN_FILE = path.join(require("os").homedir(), ".aweber_tokens.json");
const AWEBER_API = "https://api.aweber.com/1.0";
const ACCOUNT_ID = 2345273;

async function refreshToken() {
  const tokens = JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8"));
  const res = await fetch("https://auth.aweber.com/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64"),
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: tokens.refresh_token }),
  });
  const newTokens = await res.json();
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(newTokens, null, 2));
  return newTokens.access_token;
}

function buildEmail(listName, ebookTitle, ebookUrl, symptomLine, landingSlug) {
  const subject = `Welcome to ${listName}... your free eBook is inside`;

  const htmlBody = `<!DOCTYPE html>
<html>
<body style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #2d2d2d; line-height: 1.8;">

  <p style="font-size: 18px; color: #5a7a48; font-style: italic;">${symptomLine}</p>

  <p>Hi there,</p>

  <p>I'm Dr. Helen Thomas D.C.... and I'm so glad you're here.</p>

  <p>For over 30 years, I've been helping people heal using Ayurveda, chiropractic care, and functional medicine. Your body already knows how to heal... it just needs the right support.</p>

  <p>As a thank you for joining, here's your free eBook:</p>

  <div style="text-align: center; margin: 30px 0;">
    <a href="${ebookUrl}" style="background-color: #5a7a48; color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-size: 18px; font-weight: bold; display: inline-block;">Download "${ebookTitle}"</a>
  </div>

  <p>This isn't just another health guide... it's the same protocol I use with my patients. Real solutions for real symptoms.</p>

  <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;" />

  <p><strong>What's coming next:</strong></p>
  <ul style="padding-left: 20px;">
    <li>Weekly healing protocols you can start tonight</li>
    <li>Symptom-specific Ayurvedic remedies</li>
    <li>Breathwork and movement techniques</li>
    <li>Early access to new eBooks and resources</li>
  </ul>

  <p>For my latest deep-dive articles, visit my Substack:</p>

  <div style="text-align: center; margin: 24px 0;">
    <a href="https://AyurvedaSutra.substack.com" style="background-color: #c8a96e; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">Read AyurvedaSutra on Substack</a>
  </div>

  <p>Self-care is healthcare for ALL.</p>

  <p style="margin-top: 30px;">
    With warmth,<br/>
    <strong>Dr. Helen Thomas D.C.</strong><br/>
    <span style="color: #888; font-size: 14px;">Chiropractor &middot; Ayurvedic Practitioner &middot; Healing Intelligence</span>
  </p>

  <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;" />

  <p style="font-size: 13px; color: #aaa; text-align: center;">
    <a href="https://AyurvedaSutra.substack.com" style="color: #5a7a48;">AyurvedaSutra.substack.com</a> &middot;
    <a href="https://drhelenthomas-landing.fly.dev/${landingSlug}" style="color: #5a7a48;">Share with a friend</a>
  </p>

</body>
</html>`;

  const textBody = `${symptomLine}

Hi there,

I'm Dr. Helen Thomas D.C. and I'm so glad you're here.

For over 30 years, I've been helping people heal using Ayurveda, chiropractic care, and functional medicine. Your body already knows how to heal... it just needs the right support.

As a thank you for joining, here's your free eBook:

"${ebookTitle}"
Download: ${ebookUrl}

What's coming next:
- Weekly healing protocols you can start tonight
- Symptom-specific Ayurvedic remedies
- Breathwork and movement techniques
- Early access to new eBooks and resources

For my latest deep-dive articles:
https://AyurvedaSutra.substack.com

Self-care is healthcare for ALL.

With warmth,
Dr. Helen Thomas D.C.`;

  return { subject, htmlBody, textBody };
}

const LISTS = [
  {
    id: 6911360, name: "Healing Seekers", slug: "healing-seekers",
    ebookTitle: "Just Tell Me What to Eat",
    ebookUrl: "https://drhelenthomasdc.mysamcart.com/checkout/just-tell-me-what-to-eat",
    symptom: "Fatigue... brain fog... digestive issues... your body is sending signals."
  },
  {
    id: 6941283, name: "Ayurveda Made Easy", slug: "ayurveda-made-easy",
    ebookTitle: "Healing with Kulthi",
    ebookUrl: "https://drhelenthomasdc.mysamcart.com/checkout/healing-with-kulthi",
    symptom: "Bloating... sluggish digestion... skin flare-ups... your weak and depleted digestive system needs ancient support."
  },
  {
    id: 6862618, name: "Thomas Chiropractic", slug: "thomas-chiropractic",
    ebookTitle: "When Treatment Saves Your Life but Taxes Your Health",
    ebookUrl: "https://drhelenthomasdc.mysamcart.com/checkout/when-treatment-saves-your-life-but-taxes-your-health-",
    symptom: "Migraines... neck pain... tingling... your brain and brainstem need attention."
  },
  {
    id: 6941288, name: "Thomas Ayurveda", slug: "thomas-ayurveda",
    ebookTitle: "17 Early Warning Signs of Diabetes You're Ignoring",
    ebookUrl: "https://drhelenthomasdc.mysamcart.com/checkout/17-early-warning-signs-of-diabetes-youre-ignoring",
    symptom: "Fatigue... blood sugar crashes... brain fog... these are early warning signs."
  },
  {
    id: 6941284, name: "Helen Mary Thomas", slug: "helen-mary-thomas",
    ebookTitle: "Reverse Aging in 4 Bites a Day",
    ebookUrl: "https://drhelenthomasdc.mysamcart.com/checkout/reverse-aging-in-4-bites-a-day-the-natural-shortcut-to-feeling-younger-and-thinking-clearer",
    symptom: "Stiff joints... low energy... brain fog... aging doesn't have to feel like this."
  },
  {
    id: 6941285, name: "Life Vessel of Nor Cal", slug: "life-vessel",
    ebookTitle: "Smell and Taste Loss: Ayurveda Healthy Practices",
    ebookUrl: "https://drhelenthomasdc.mysamcart.com/checkout/smell-and-taste-loss-ayurveda-healthy-practices",
    symptom: "Smell loss... taste changes... sinus pressure... your senses can come back."
  },
  {
    id: 6941287, name: "heartBlog", slug: "heartblog",
    ebookTitle: "Grief Makes You Fat",
    ebookUrl: "https://drhelenthomasdc.mysamcart.com/checkout/grief-makes-you-fat",
    symptom: "Unexplained weight gain... emotional eating... heaviness in your chest... grief is stored in your tissues."
  },
  {
    id: 6923993, name: "Affiliates", slug: "affiliates",
    ebookTitle: "Foodborne Wisdom",
    ebookUrl: "https://drhelenthomasdc.mysamcart.com/checkout/foodborne-wisdom",
    symptom: "Ready to share healing wisdom and earn while doing it?"
  },
];

async function sendBroadcast(token, listId, subject, htmlBody, textBody) {
  // Step 1: Create draft broadcast
  const res = await fetch(`${AWEBER_API}/accounts/${ACCOUNT_ID}/lists/${listId}/broadcasts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      subject,
      body_html: htmlBody,
      body_text: textBody,
      click_tracking_enabled: "true",
      notify_on_send: "true",
    }).toString(),
  });

  const data = await res.text();

  if (res.status === 200 || res.status === 201) {
    const broadcast = JSON.parse(data);
    const broadcastId = broadcast.broadcast_id;

    // Step 2: Schedule to send in 2 minutes
    const scheduleTime = new Date(Date.now() + 2 * 60 * 1000).toISOString();
    const schedRes = await fetch(
      `${AWEBER_API}/accounts/${ACCOUNT_ID}/lists/${listId}/broadcasts/${broadcastId}/schedule`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ scheduled_for: scheduleTime }).toString(),
      }
    );
    return { listId, status: schedRes.ok ? "scheduled" : "schedule-failed", code: schedRes.status };
  }
  return { listId, status: "error", code: res.status, data };
}

async function main() {
  console.log("\nSending welcome broadcasts to all 8 AWeber lists...\n");

  const token = await refreshToken();

  for (const list of LISTS) {
    const { subject, htmlBody, textBody } = buildEmail(
      list.name, list.ebookTitle, list.ebookUrl, list.symptom, list.slug
    );

    const result = await sendBroadcast(token, list.id, subject, htmlBody, textBody);
    const icon = result.status === "scheduled" ? "OK" : "ERR";
    console.log(`  [${icon}] ${list.name} (${list.id}) -> ${result.status} (${result.code})`);

    // Small delay between sends
    await new Promise(r => setTimeout(r, 2000));
  }

  console.log("\nDone!\n");
}

main().catch(console.error);
