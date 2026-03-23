#!/usr/bin/env node
/**
 * Cloud reel poster — runs via GitHub Actions twice daily.
 * Rotates through 5 reels, posts to all 7 platforms via Blotato API.
 * Uses a simple date-based rotation (no state file needed).
 */

const BLOTATO_KEY = process.env.BLOTATO_API_KEY;

const REELS = [
  {
    id: "hair-loss", url: "https://files.catbox.moe/eej04r.mp4",
    landingPage: "https://drhelenthomas-landing.fly.dev/healing-seekers",
    captions: {
      long: "Hair thinning won't stop... your brain and brainstem hold the key to regrowth.\n\nHair thinning is a symptom of deeper imbalance... not just genetics. Your brain and brainstem control the signals that feed your follicles.\n\nGet my full protocol for hair thinning recovery:\n{CTA}\n\nAyurvedaSutra.substack.com",
      short: "Hair thinning won't stop... your brain and brainstem hold the key.\n\nHair thinning is a symptom... not genetics.\n\n{CTA}\n\nAyurvedaSutra.substack.com",
      ig: "Hair thinning won't stop... your brain and brainstem hold the key.\n\nHair thinning is a symptom of deeper imbalance.\n\nFull protocol at link in bio.\n\nAyurvedaSutra.substack.com\n\n#HairLoss #Ayurveda #DrHelenThomas #NaturalHealing #HairGrowth",
    },
  },
  {
    id: "allergies", url: "https://files.catbox.moe/brscrg.mp4",
    landingPage: "https://drhelenthomas-landing.fly.dev/ayurveda-made-easy",
    captions: {
      long: "Allergies keep coming back... sneezing, itching, congestion... your immune system is stuck in overdrive.\n\nAllergies are a symptom of immune confusion... not a life sentence. Allergies signal that your body needs a reset.\n\nGet the allergy protocol:\n{CTA}\n\nAyurvedaSutra.substack.com",
      short: "Allergies keep coming back... sneezing, itching, congestion.\n\nAllergies are a symptom... not a life sentence.\n\n{CTA}\n\nAyurvedaSutra.substack.com",
      ig: "Allergies keep coming back... sneezing, itching, congestion won't quit.\n\nAllergies are a symptom of immune imbalance.\n\nLink in bio for protocol.\n\nAyurvedaSutra.substack.com\n\n#Allergies #Ayurveda #DrHelenThomas #ImmuneHealth #NaturalHealing",
    },
  },
  {
    id: "gut-fire", url: "https://files.catbox.moe/yu1kda.mp4",
    landingPage: "https://drhelenthomas-landing.fly.dev/ayurveda-made-easy",
    captions: {
      long: "Gut is on fire... bloating, reflux, stomach pain... your weak and depleted digestive system needs support.\n\nBloating is a symptom of digestive collapse... not normal. Bloating signals your gut microbiome needs ancient wisdom.\n\nGet the gut protocol:\n{CTA}\n\nAyurvedaSutra.substack.com",
      short: "Gut on fire... bloating, reflux, pain.\n\nBloating is a symptom of a weak and depleted digestive system.\n\n{CTA}\n\nAyurvedaSutra.substack.com",
      ig: "Gut on fire... bloating, reflux, stomach pain.\n\nBloating is a symptom... not normal.\n\nLink in bio.\n\nAyurvedaSutra.substack.com\n\n#GutHealth #Ayurveda #DrHelenThomas #Bloating #DigestiveHealth",
    },
  },
  {
    id: "longevity", url: "https://files.catbox.moe/js3zuf.mp4",
    landingPage: "https://drhelenthomas-landing.fly.dev/helen-mary-thomas",
    captions: {
      long: "Aging too fast... fatigue, brain fog, stiff joints... your body can reverse this.\n\nPremature aging is a symptom of epigenetic damage... not just time. Premature aging signals your cells need ancient repair protocols.\n\nGet the longevity protocol:\n{CTA}\n\nAyurvedaSutra.substack.com",
      short: "Aging too fast... fatigue, brain fog, stiff joints.\n\nPremature aging is a symptom... not inevitable.\n\n{CTA}\n\nAyurvedaSutra.substack.com",
      ig: "Aging too fast... fatigue, brain fog, everything hurts.\n\nPremature aging is a symptom... your body can reverse it.\n\nLink in bio.\n\nAyurvedaSutra.substack.com\n\n#Longevity #ReverseAging #DrHelenThomas #Ayurveda #AntiAging",
    },
  },
  {
    id: "migraines", url: "https://files.catbox.moe/d0zuvn.mp4",
    landingPage: "https://drhelenthomas-landing.fly.dev/thomas-chiropractic",
    captions: {
      long: "Migraines won't stop... headaches, eye pressure, light sensitivity... your brain and brainstem are misaligned.\n\nMigraines are a symptom of C1/C2 misalignment and hidden histamine triggers. Migraines signal your brain and brainstem need care.\n\nGet the migraine protocol:\n{CTA}\n\nAyurvedaSutra.substack.com",
      short: "Migraines won't stop... headaches, eye pressure.\n\nMigraines are a symptom of deeper misalignment.\n\n{CTA}\n\nAyurvedaSutra.substack.com",
      ig: "Migraines won't stop... headaches, eye pressure, sensitivity.\n\nMigraines are a symptom... not a life sentence.\n\nLink in bio.\n\nAyurvedaSutra.substack.com\n\n#Migraines #Chiropractic #DrHelenThomas #BrainHealth #NaturalHealing",
    },
  },
];

const PLATFORMS = [
  { name: "FB Thomas Ayurveda", accountId: "19478", platform: "facebook", extra: { pageId: "158828097505738" }, caption: "long" },
  { name: "FB Ayurveda Made Easy", accountId: "19478", platform: "facebook", extra: { pageId: "779259235609682" }, caption: "long" },
  { name: "Instagram", accountId: "30927", platform: "instagram", extra: { mediaType: "reel", shareToFeed: true }, caption: "ig" },
  { name: "LinkedIn", accountId: "12955", platform: "linkedin", extra: {}, caption: "long" },
  { name: "TikTok", accountId: "28722", platform: "tiktok", extra: { privacyLevel: "PUBLIC_TO_EVERYONE", isAiGenerated: true, disabledComments: false, disabledDuet: false, disabledStitch: false, isBrandedContent: false, isYourBrand: false }, caption: "short" },
  { name: "Twitter", accountId: "12535", platform: "twitter", extra: {}, caption: "short" },
  { name: "Threads", accountId: "5066", platform: "threads", extra: {}, caption: "short" },
];

async function blotato(body) {
  const res = await fetch("https://api.blotato.com/api/post/create", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${BLOTATO_KEY}` },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.text() };
}

async function main() {
  // Date-based rotation: day of year * 2 + hour-slot (0 or 1)
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const hourSlot = now.getUTCHours() < 12 ? 0 : 1;
  const index = (dayOfYear * 2 + hourSlot) % REELS.length;

  const reel = REELS[index];
  console.log(`\nPosting reel: ${reel.id} (index ${index})`);
  console.log(`Video: ${reel.url}\n`);

  let success = 0;
  let fail = 0;

  for (const plat of PLATFORMS) {
    let text = reel.captions[plat.caption].replace("{CTA}", reel.landingPage);

    // Threads: max 500 chars
    if (plat.platform === "threads" && text.length > 500) {
      text = text.substring(0, 497) + "...";
    }

    const body = {
      accountId: plat.accountId,
      platform: plat.platform,
      text,
      mediaUrls: [reel.url],
      ...plat.extra,
    };

    try {
      const result = await blotato(body);
      const ok = result.status >= 200 && result.status < 300;
      console.log(`  ${ok ? "OK" : "ERR"} ${plat.name} (${result.status})`);
      if (ok) success++;
      else { fail++; console.log(`      ${result.data.substring(0, 200)}`); }
    } catch (err) {
      fail++;
      console.log(`  ERR ${plat.name}: ${err.message}`);
    }

    // 5s delay between posts
    await new Promise(r => setTimeout(r, 5000));
  }

  console.log(`\nDone: ${success} ok, ${fail} failed\n`);
  if (fail > 0) process.exit(1);
}

main().catch(err => { console.error(err); process.exit(1); });
