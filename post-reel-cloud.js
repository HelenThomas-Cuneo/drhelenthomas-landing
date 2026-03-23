#!/usr/bin/env node
/**
 * Cloud reel poster — runs via GitHub Actions twice daily.
 * Systematically rotates through symptom sets from Charaka Samhita
 * medical knowledge base. Each post includes:
 *   - 5 symptoms (mentioned 3x: open, middle, close)
 *   - eBook lead magnet URL (SamCart)
 *   - Landing page URL (email capture → AWeber)
 *   - Holistic treatment protocols (Ayurveda, chiropractic, herbs, breathwork)
 *   - AyurvedaSutra.substack.com
 * Posts to all 7 platforms via Blotato API.
 */

const BLOTATO_KEY = process.env.BLOTATO_API_KEY;

// ── eBook lead magnets (SamCart checkout URLs) ─────────────────────────
const EBOOKS = {
  eatRight: {
    title: "Just Tell Me What to Eat",
    url: "https://drhelenthomasdc.mysamcart.com/checkout/just-tell-me-what-to-eat",
    landing: "https://drhelenthomas-landing.fly.dev/healing-seekers",
  },
  kulthi: {
    title: "Healing with Kulthi",
    url: "https://drhelenthomasdc.mysamcart.com/checkout/healing-with-kulthi",
    landing: "https://drhelenthomas-landing.fly.dev/ayurveda-made-easy",
  },
  treatment: {
    title: "When Treatment Saves Your Life but Taxes Your Health",
    url: "https://drhelenthomasdc.mysamcart.com/checkout/when-treatment-saves-your-life-but-taxes-your-health-",
    landing: "https://drhelenthomas-landing.fly.dev/thomas-chiropractic",
  },
  diabetes: {
    title: "17 Early Warning Signs of Diabetes You're Ignoring",
    url: "https://drhelenthomasdc.mysamcart.com/checkout/17-early-warning-signs-of-diabetes-youre-ignoring",
    landing: "https://drhelenthomas-landing.fly.dev/thomas-ayurveda",
  },
  aging: {
    title: "Reverse Aging in 4 Bites a Day",
    url: "https://drhelenthomasdc.mysamcart.com/checkout/reverse-aging-in-4-bites-a-day-the-natural-shortcut-to-feeling-younger-and-thinking-clearer",
    landing: "https://drhelenthomas-landing.fly.dev/helen-mary-thomas",
  },
  senses: {
    title: "Smell and Taste Loss: Ayurveda Healthy Practices",
    url: "https://drhelenthomasdc.mysamcart.com/checkout/smell-and-taste-loss-ayurveda-healthy-practices",
    landing: "https://drhelenthomas-landing.fly.dev/life-vessel",
  },
  grief: {
    title: "Grief Makes You Fat",
    url: "https://drhelenthomasdc.mysamcart.com/checkout/grief-makes-you-fat",
    landing: "https://drhelenthomas-landing.fly.dev/heartblog",
  },
  foodborne: {
    title: "Foodborne Wisdom",
    url: "https://drhelenthomasdc.mysamcart.com/checkout/foodborne-wisdom",
    landing: "https://drhelenthomas-landing.fly.dev/thomas-ayurveda",
  },
};

// ── 5 video reels ──────────────────────────────────────────────────────
const REELS = [
  { id: "hair-loss", url: "https://files.catbox.moe/eej04r.mp4" },
  { id: "allergies", url: "https://files.catbox.moe/brscrg.mp4" },
  { id: "gut-fire", url: "https://files.catbox.moe/yu1kda.mp4" },
  { id: "longevity", url: "https://files.catbox.moe/js3zuf.mp4" },
  { id: "migraines", url: "https://files.catbox.moe/d0zuvn.mp4" },
];

// ── Charaka Samhita symptom sets ───────────────────────────────────────
// Each set: 5 symptoms, eBook lead magnet, landing page, holistic treatments
// Symptoms mentioned 3x (open, middle, close) per Dr. Helen's content rules
const SYMPTOM_SETS = [
  // ── SET 0: Fear & Anxiety (Vata / Kidney & Colon) ──
  {
    theme: "Fear & Anxiety",
    ebook: EBOOKS.eatRight,
    reel: 0,
    treatments: "Jatamansi and ashwagandha herbs... pranayama breathwork... grounding yoga poses... warm oil abhyanga massage",
    long: `Fear and anxiety won't let go... cold sweats, trembling, insomnia, racing thoughts, bloating...

Your body is trapped in survival mode. Cold sweats... trembling... insomnia... these are symptoms of deeper imbalance in your kidneys and nervous system... not just stress.

In Ayurveda we calm Vata dosha with grounding herbs like jatamansi and ashwagandha... pranayama breathwork to slow the racing mind... warm oil abhyanga massage to soothe the nervous system... and gentle yoga to reconnect body and brain.

Cold sweats, trembling, insomnia, racing thoughts, bloating... your brain and brainstem hold the key.

Get my free healing protocol... "${EBOOKS.eatRight.title}":
${EBOOKS.eatRight.url}

Subscribe for weekly protocols:
${EBOOKS.eatRight.landing}

AyurvedaSutra.substack.com`,
    short: `Fear and anxiety won't let go... cold sweats, trembling, insomnia, racing thoughts, bloating...

Cold sweats... trembling... insomnia... symptoms of deeper imbalance... not just stress.

Ayurveda calms this with grounding herbs... breathwork... warm oil massage.

Cold sweats, trembling, insomnia... your brain and brainstem hold the key.

Free protocol: ${EBOOKS.eatRight.url}

AyurvedaSutra.substack.com`,
    ig: `Fear and anxiety won't let go... cold sweats, trembling, insomnia, racing thoughts, bloating...

Cold sweats... trembling... insomnia... symptoms of deeper imbalance... not just stress.

Ayurveda calms this with jatamansi... ashwagandha... pranayama breathwork... warm oil massage.

Cold sweats, trembling, insomnia... your brain and brainstem hold the key.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Anxiety #Ayurveda #DrHelenThomas #NervousSystem #NaturalHealing`,
    hashtags: ["#Anxiety", "#Ayurveda", "#DrHelenThomas", "#NervousSystem", "#NaturalHealing"],
  },

  // ── SET 1: Worry & Overwhelm (Vata / Stomach & Nerves) ──
  {
    theme: "Worry & Overwhelm",
    ebook: EBOOKS.kulthi,
    reel: 2,
    treatments: "Brahmi and shankhpushpi herbs... diaphragmatic breathing... restorative yoga... warm spiced milk at bedtime",
    long: `Worry and overwhelm stealing your life... stomach upset, tension headaches, exhaustion, irregular appetite, mental fog...

Your weak and depleted digestive system is crying for help. Stomach upset... tension headaches... exhaustion... these are symptoms of a nervous system stuck in overdrive... not weakness.

In Ayurveda we restore balance with brahmi and shankhpushpi herbs to clear the mind... diaphragmatic breathing to calm the gut-brain connection... restorative yoga to release tension... and warm spiced milk to rebuild.

Stomach upset, tension headaches, exhaustion, irregular appetite, mental fog... your body is asking for ancient wisdom... not more willpower.

Get my free healing protocol... "${EBOOKS.kulthi.title}":
${EBOOKS.kulthi.url}

Subscribe for weekly protocols:
${EBOOKS.kulthi.landing}

AyurvedaSutra.substack.com`,
    short: `Worry and overwhelm stealing your life... stomach upset, tension headaches, exhaustion, mental fog...

Stomach upset... tension headaches... exhaustion... symptoms of a weak and depleted digestive system in overdrive.

Brahmi herbs... diaphragmatic breathing... restorative yoga... ancient protocols that work.

Stomach upset, tension headaches, mental fog... your body needs help... not willpower.

Free protocol: ${EBOOKS.kulthi.url}

AyurvedaSutra.substack.com`,
    ig: `Worry and overwhelm stealing your life... stomach upset, tension headaches, exhaustion, mental fog...

Stomach upset... tension headaches... exhaustion... symptoms of a weak and depleted digestive system.

Brahmi herbs... diaphragmatic breathing... restorative yoga... ancient wisdom that heals.

Stomach upset, tension headaches, mental fog... your body needs ancient support.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Worry #Ayurveda #DrHelenThomas #GutHealth #DigestiveHealing`,
    hashtags: ["#Worry", "#Ayurveda", "#DrHelenThomas", "#GutHealth", "#DigestiveHealing"],
  },

  // ── SET 2: Panic & Dread (Vata / Kidney & Adrenals) ──
  {
    theme: "Panic & Dread",
    ebook: EBOOKS.treatment,
    reel: 4,
    treatments: "Ashwagandha for adrenal repair... alternate nostril breathing... legs-up-the-wall pose... warm sesame oil foot massage",
    long: `Panic and dread taking over... racing heart, hyperventilation, heaviness, sleep problems, anticipatory anxiety...

Your adrenals are exhausted. Racing heart... hyperventilation... heaviness... these are symptoms of adrenal burnout... not a character flaw.

In Ayurveda we rebuild with ashwagandha for adrenal repair... alternate nostril breathing to balance the nervous system... legs-up-the-wall pose to calm the vagus nerve... and warm sesame oil foot massage before bed.

Racing heart, hyperventilation, heaviness, sleep problems, anticipatory anxiety... your brain and brainstem need ancient support.

Get my free healing protocol... "${EBOOKS.treatment.title}":
${EBOOKS.treatment.url}

Subscribe for weekly protocols:
${EBOOKS.treatment.landing}

AyurvedaSutra.substack.com`,
    short: `Panic and dread taking over... racing heart, hyperventilation, heaviness, sleep problems...

Racing heart... hyperventilation... heaviness... symptoms of adrenal burnout... not weakness.

Ashwagandha... alternate nostril breathing... warm oil foot massage... ancient adrenal repair.

Racing heart, heaviness, sleep problems... your brain and brainstem need help.

Free protocol: ${EBOOKS.treatment.url}

AyurvedaSutra.substack.com`,
    ig: `Panic and dread taking over... racing heart, hyperventilation, heaviness, sleep problems...

Racing heart... hyperventilation... heaviness... symptoms of adrenal burnout... not a character flaw.

Ashwagandha... alternate nostril breathing... warm sesame oil foot massage... ancient repair protocols.

Racing heart, heaviness, sleep problems... your brain and brainstem need ancient support.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#PanicAttack #Ayurveda #DrHelenThomas #AdrenalFatigue #NaturalHealing`,
    hashtags: ["#PanicAttack", "#Ayurveda", "#DrHelenThomas", "#AdrenalFatigue", "#NaturalHealing"],
  },

  // ── SET 3: Grief & Sadness (Vata / Lungs & Heart) ──
  {
    theme: "Grief & Sadness",
    ebook: EBOOKS.grief,
    reel: 3,
    treatments: "Tulsi and licorice root teas... chest-opening yoga poses... kapalabhati breathwork... warm oil chest massage",
    long: `Grief and sadness weighing you down... shallow breathing, chest tightness, water retention, low motivation, fatigue...

Grief is stored in your lungs and heart. Shallow breathing... chest tightness... water retention... these are symptoms of unprocessed loss... not depression.

In Ayurveda we release grief with tulsi and licorice root teas to open the chest... heart-opening yoga poses... kapalabhati breathwork to move stagnant energy... and warm oil chest massage to dissolve emotional heaviness.

Shallow breathing, chest tightness, water retention, low motivation, fatigue... your body can release this grief.

Get my free healing protocol... "${EBOOKS.grief.title}":
${EBOOKS.grief.url}

Subscribe for weekly protocols:
${EBOOKS.grief.landing}

AyurvedaSutra.substack.com`,
    short: `Grief and sadness weighing you down... shallow breathing, chest tightness, water retention, fatigue...

Shallow breathing... chest tightness... water retention... symptoms of unprocessed grief... not depression.

Tulsi tea... chest-opening yoga... kapalabhati breathwork... warm oil massage.

Shallow breathing, chest tightness, fatigue... your body can release this.

Free protocol: ${EBOOKS.grief.url}

AyurvedaSutra.substack.com`,
    ig: `Grief and sadness weighing you down... shallow breathing, chest tightness, water retention, fatigue...

Shallow breathing... chest tightness... water retention... symptoms of grief stored in your lungs.

Tulsi tea... heart-opening yoga... kapalabhati breathwork... warm oil chest massage.

Shallow breathing, chest tightness, fatigue... your body can release this grief.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Grief #Ayurveda #DrHelenThomas #EmotionalHealing #LungHealth`,
    hashtags: ["#Grief", "#Ayurveda", "#DrHelenThomas", "#EmotionalHealing", "#LungHealth"],
  },

  // ── SET 4: Anger & Liver Fire (Pitta / Liver) ──
  {
    theme: "Anger & Liver Fire",
    ebook: EBOOKS.kulthi,
    reel: 2,
    treatments: "Shatavari and avipattikar churna... cooling pranayama (sheetali breath)... moon salutations... aloe vera juice... bitter greens",
    long: `Anger and frustration burning you up... acid reflux, skin rashes, headaches, red face, bloodshot eyes...

Your liver is on fire. Acid reflux... skin rashes... headaches... these are symptoms of excess heat trapped in your liver... not just a bad temper.

In Ayurveda we cool liver fire with shatavari and avipattikar churna herbs... sheetali (cooling) pranayama... moon salutations instead of sun... aloe vera juice to soothe... and bitter greens to detox the liver.

Acid reflux, skin rashes, headaches, red face, bloodshot eyes... your liver needs ancient cooling protocols.

Get my free healing protocol... "${EBOOKS.kulthi.title}":
${EBOOKS.kulthi.url}

Subscribe for weekly protocols:
${EBOOKS.kulthi.landing}

AyurvedaSutra.substack.com`,
    short: `Anger burning you up... acid reflux, skin rashes, headaches, red face, bloodshot eyes...

Acid reflux... skin rashes... headaches... symptoms of liver fire... not just bad temper.

Shatavari herbs... cooling breathwork... aloe vera juice... ancient liver protocols.

Acid reflux, skin rashes, headaches... your liver needs ancient cooling.

Free protocol: ${EBOOKS.kulthi.url}

AyurvedaSutra.substack.com`,
    ig: `Anger burning you up... acid reflux, skin rashes, headaches, red face, bloodshot eyes...

Acid reflux... skin rashes... headaches... symptoms of liver fire... not just temper.

Shatavari herbs... cooling pranayama... aloe vera juice... moon salutations... bitter greens.

Acid reflux, skin rashes, headaches... your liver needs ancient cooling protocols.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#LiverHealth #Ayurveda #DrHelenThomas #AngerHealing #NaturalDetox`,
    hashtags: ["#LiverHealth", "#Ayurveda", "#DrHelenThomas", "#AngerHealing", "#NaturalDetox"],
  },

  // ── SET 5: Gut Fire & Digestive Collapse (Kapha / Stomach) ──
  {
    theme: "Digestive Collapse",
    ebook: EBOOKS.kulthi,
    reel: 2,
    treatments: "Kulthi (horse gram) soup... triphala for elimination... ginger-lemon digestive tea... abdominal self-massage... food combining rules",
    long: `Gut is on fire... bloating, reflux, stomach pain, sluggish digestion, skin flare-ups...

Your weak and depleted digestive system is shutting down. Bloating... reflux... stomach pain... these are symptoms of digestive collapse... not normal aging.

In Ayurveda we rebuild digestion with kulthi (horse gram) soup to reignite your gut... triphala for gentle elimination... ginger-lemon tea before meals... abdominal self-massage to move stagnation... and proper food combining rules your grandmother knew.

Bloating, reflux, stomach pain, sluggish digestion, skin flare-ups... your weak and depleted digestive system needs ancient wisdom.

Get my free healing protocol... "${EBOOKS.kulthi.title}":
${EBOOKS.kulthi.url}

Subscribe for weekly protocols:
${EBOOKS.kulthi.landing}

AyurvedaSutra.substack.com`,
    short: `Gut on fire... bloating, reflux, stomach pain, sluggish digestion, skin flare-ups...

Bloating... reflux... stomach pain... symptoms of a weak and depleted digestive system... not normal.

Kulthi soup... triphala... ginger-lemon tea... abdominal massage... ancient gut protocols.

Bloating, reflux, skin flare-ups... your gut needs ancient wisdom.

Free protocol: ${EBOOKS.kulthi.url}

AyurvedaSutra.substack.com`,
    ig: `Gut on fire... bloating, reflux, stomach pain, sluggish digestion, skin flare-ups...

Bloating... reflux... stomach pain... symptoms of a weak and depleted digestive system.

Kulthi soup... triphala... ginger-lemon tea... abdominal massage... food combining wisdom.

Bloating, reflux, skin flare-ups... your gut needs ancient protocols.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#GutHealth #Ayurveda #DrHelenThomas #Bloating #DigestiveHealing`,
    hashtags: ["#GutHealth", "#Ayurveda", "#DrHelenThomas", "#Bloating", "#DigestiveHealing"],
  },

  // ── SET 6: Trauma & Hypervigilance (Vata / Adrenals & Nerves) ──
  {
    theme: "Trauma & Hypervigilance",
    ebook: EBOOKS.treatment,
    reel: 4,
    treatments: "Jatamansi for nervous system repair... yoga nidra deep rest... vagus nerve stimulation... warm oil head massage (shirodhara)... grounding earthing practices",
    long: `Trauma and hypervigilance running your life... always on alert, flashbacks, can't relax, cortisol belly fat, exhaustion...

Your nervous system is stuck in survival mode. Always on alert... flashbacks... can't relax... these are symptoms of your brain and brainstem locked in fight-or-flight... not a mental weakness.

In Ayurveda we reset the nervous system with jatamansi herbs for repair... yoga nidra for deep rest without sleep... vagus nerve stimulation techniques... warm oil head massage (shirodhara)... and grounding earthing practices to reconnect body to earth.

Always on alert, flashbacks, can't relax, cortisol belly fat, exhaustion... your brain and brainstem need to feel safe again.

Get my free healing protocol... "${EBOOKS.treatment.title}":
${EBOOKS.treatment.url}

Subscribe for weekly protocols:
${EBOOKS.treatment.landing}

AyurvedaSutra.substack.com`,
    short: `Trauma running your life... always on alert, flashbacks, can't relax, cortisol belly fat, exhaustion...

Always on alert... flashbacks... can't relax... symptoms of your brain and brainstem stuck in survival mode.

Jatamansi herbs... yoga nidra... vagus nerve reset... warm oil head massage.

Always on alert, flashbacks, exhaustion... your brain and brainstem need to feel safe.

Free protocol: ${EBOOKS.treatment.url}

AyurvedaSutra.substack.com`,
    ig: `Trauma running your life... always on alert, flashbacks, can't relax, cortisol belly fat, exhaustion...

Always on alert... flashbacks... can't relax... your brain and brainstem stuck in survival mode.

Jatamansi herbs... yoga nidra... vagus nerve stimulation... shirodhara oil treatment.

Always on alert, flashbacks, exhaustion... your brain and brainstem need to feel safe.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#TraumaHealing #Ayurveda #DrHelenThomas #NervousSystem #PTSD`,
    hashtags: ["#TraumaHealing", "#Ayurveda", "#DrHelenThomas", "#NervousSystem", "#PTSD"],
  },

  // ── SET 7: Brain Fog & Memory (Vata / Brain) ──
  {
    theme: "Brain Fog & Memory",
    ebook: EBOOKS.aging,
    reel: 3,
    treatments: "Brahmi and shankhpushpi for cognitive function... nasya oil therapy (nasal drops)... sun salutations for brain circulation... ghee in warm milk... turmeric golden milk",
    long: `Brain fog and forgetfulness taking over... memory issues, can't focus, scattered thinking, losing track, disorientation...

Your brain and brainstem are starving. Memory issues... can't focus... scattered thinking... these are symptoms of depleted cognitive function... not aging.

In Ayurveda we nourish the brain with brahmi and shankhpushpi herbs... nasya oil therapy (medicated nasal drops) to feed the brain directly... sun salutations to boost circulation to your head... ghee in warm milk for nerve repair... and turmeric golden milk to reduce brain inflammation.

Memory issues, can't focus, scattered thinking, losing track, disorientation... your brain and brainstem need ancient nourishment.

Get my free healing protocol... "${EBOOKS.aging.title}":
${EBOOKS.aging.url}

Subscribe for weekly protocols:
${EBOOKS.aging.landing}

AyurvedaSutra.substack.com`,
    short: `Brain fog and forgetfulness taking over... memory issues, can't focus, scattered thinking, disorientation...

Memory issues... can't focus... scattered thinking... symptoms of a starving brain... not aging.

Brahmi herbs... nasya nasal therapy... turmeric golden milk... ancient brain protocols.

Memory issues, scattered thinking, disorientation... your brain and brainstem need nourishment.

Free protocol: ${EBOOKS.aging.url}

AyurvedaSutra.substack.com`,
    ig: `Brain fog taking over... memory issues, can't focus, scattered thinking, disorientation...

Memory issues... can't focus... scattered thinking... symptoms of depleted brain function... not aging.

Brahmi herbs... nasya nasal therapy... golden milk... ghee... sun salutations for brain circulation.

Memory issues, scattered thinking... your brain and brainstem need ancient nourishment.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#BrainFog #Ayurveda #DrHelenThomas #BrainHealth #CognitiveHealth`,
    hashtags: ["#BrainFog", "#Ayurveda", "#DrHelenThomas", "#BrainHealth", "#CognitiveHealth"],
  },

  // ── SET 8: Insomnia & Restlessness (Vata / Colon & Nerves) ──
  {
    theme: "Insomnia & Restlessness",
    ebook: EBOOKS.eatRight,
    reel: 0,
    treatments: "Jatamansi and tagara (valerian) herbs... left-nostril breathing before bed... warm milk with nutmeg... sesame oil foot massage... digital sunset routine",
    long: `Insomnia and restlessness stealing your nights... racing mind, can't sit still, fidgeting, dry mouth, digestive upset...

Your nervous system won't turn off. Racing mind... can't sit still... fidgeting... these are symptoms of Vata imbalance... not just poor sleep hygiene.

In Ayurveda we restore sleep with jatamansi and tagara herbs... left-nostril breathing before bed to activate the rest response... warm milk with nutmeg and cardamom... sesame oil foot massage to ground your energy downward... and a digital sunset routine to calm the eyes and brain.

Racing mind, can't sit still, fidgeting, dry mouth, digestive upset... your brain and brainstem need grounding... not sleeping pills.

Get my free healing protocol... "${EBOOKS.eatRight.title}":
${EBOOKS.eatRight.url}

Subscribe for weekly protocols:
${EBOOKS.eatRight.landing}

AyurvedaSutra.substack.com`,
    short: `Insomnia stealing your nights... racing mind, can't sit still, fidgeting, dry mouth...

Racing mind... can't sit still... fidgeting... symptoms of nervous system imbalance... not poor sleep hygiene.

Jatamansi herbs... left-nostril breathing... warm milk with nutmeg... foot massage.

Racing mind, fidgeting, dry mouth... your brain and brainstem need grounding... not pills.

Free protocol: ${EBOOKS.eatRight.url}

AyurvedaSutra.substack.com`,
    ig: `Insomnia stealing your nights... racing mind, can't sit still, fidgeting, dry mouth...

Racing mind... can't sit still... fidgeting... symptoms of nervous system imbalance.

Jatamansi herbs... left-nostril breathing... warm milk with nutmeg... sesame oil foot massage.

Racing mind, fidgeting... your brain and brainstem need grounding... not sleeping pills.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Insomnia #Ayurveda #DrHelenThomas #SleepHealth #NaturalRemedies`,
    hashtags: ["#Insomnia", "#Ayurveda", "#DrHelenThomas", "#SleepHealth", "#NaturalRemedies"],
  },

  // ── SET 9: Premature Aging & Fatigue (Vata / All Systems) ──
  {
    theme: "Premature Aging",
    ebook: EBOOKS.aging,
    reel: 3,
    treatments: "Chyawanprash rejuvenation tonic... abhyanga warm oil self-massage... ashwagandha for vitality... bone broth with turmeric... gentle inversions for circulation",
    long: `Aging too fast... fatigue, brain fog, stiff joints, dry skin, low vitality...

Your cells are starving for repair. Fatigue... brain fog... stiff joints... these are symptoms of accelerated aging... not inevitable decline.

In Ayurveda we reverse aging with chyawanprash rejuvenation tonic taken daily... abhyanga warm oil self-massage to nourish tissues... ashwagandha for vitality and strength... bone broth with turmeric for joint repair... and gentle inversions to boost circulation to your brain and brainstem.

Fatigue, brain fog, stiff joints, dry skin, low vitality... aging is not a life sentence... your body can reverse this.

Get my free healing protocol... "${EBOOKS.aging.title}":
${EBOOKS.aging.url}

Subscribe for weekly protocols:
${EBOOKS.aging.landing}

AyurvedaSutra.substack.com`,
    short: `Aging too fast... fatigue, brain fog, stiff joints, dry skin, low vitality...

Fatigue... brain fog... stiff joints... symptoms of accelerated aging... not inevitable.

Chyawanprash tonic... ashwagandha... warm oil massage... turmeric bone broth.

Fatigue, brain fog, stiff joints... your body can reverse this.

Free protocol: ${EBOOKS.aging.url}

AyurvedaSutra.substack.com`,
    ig: `Aging too fast... fatigue, brain fog, stiff joints, dry skin, low vitality...

Fatigue... brain fog... stiff joints... symptoms of accelerated aging... not inevitable decline.

Chyawanprash tonic... ashwagandha... abhyanga oil massage... turmeric bone broth.

Fatigue, brain fog, stiff joints... your body can reverse this.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#ReverseAging #Ayurveda #DrHelenThomas #Longevity #AntiAging`,
    hashtags: ["#ReverseAging", "#Ayurveda", "#DrHelenThomas", "#Longevity", "#AntiAging"],
  },

  // ── SET 10: Allergies & Immune Confusion (Pitta-Kapha / Lungs) ──
  {
    theme: "Allergies & Immunity",
    ebook: EBOOKS.senses,
    reel: 1,
    treatments: "Turmeric and trikatu for immune reset... neti pot sinus rinse... nasya oil therapy... local raw honey... elimination diet protocol",
    long: `Allergies keep coming back... sneezing, itching, congestion, sinus pressure, watery eyes...

Your immune system is confused. Sneezing... itching... congestion... these are symptoms of immune overdrive... not a life sentence.

In Ayurveda we reset immunity with turmeric and trikatu spice blend... neti pot sinus rinse with warm salt water... nasya oil therapy to protect nasal passages... local raw honey to build tolerance... and an elimination diet protocol to find your hidden triggers.

Sneezing, itching, congestion, sinus pressure, watery eyes... your immune system needs ancient wisdom... not more antihistamines.

Get my free healing protocol... "${EBOOKS.senses.title}":
${EBOOKS.senses.url}

Subscribe for weekly protocols:
${EBOOKS.senses.landing}

AyurvedaSutra.substack.com`,
    short: `Allergies won't stop... sneezing, itching, congestion, sinus pressure, watery eyes...

Sneezing... itching... congestion... symptoms of immune confusion... not a life sentence.

Turmeric... neti pot sinus rinse... nasya oil... local raw honey... ancient immune reset.

Sneezing, itching, congestion... your body needs wisdom... not more antihistamines.

Free protocol: ${EBOOKS.senses.url}

AyurvedaSutra.substack.com`,
    ig: `Allergies won't stop... sneezing, itching, congestion, sinus pressure, watery eyes...

Sneezing... itching... congestion... symptoms of immune confusion... not a life sentence.

Turmeric... neti pot rinse... nasya oil therapy... local raw honey... elimination diet.

Sneezing, itching, congestion... your immune system needs ancient wisdom.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Allergies #Ayurveda #DrHelenThomas #ImmuneHealth #SinusRelief`,
    hashtags: ["#Allergies", "#Ayurveda", "#DrHelenThomas", "#ImmuneHealth", "#SinusRelief"],
  },

  // ── SET 11: Migraines & Head Pain (Vata-Pitta / Brain) ──
  {
    theme: "Migraines & Head Pain",
    ebook: EBOOKS.treatment,
    reel: 4,
    treatments: "Upper cervical chiropractic C1/C2 alignment... shirolepa herbal head paste... cooling pranayama... elimination of histamine triggers... magnesium glycinate supplementation",
    long: `Migraines won't stop... headaches, eye pressure, light sensitivity, nausea, neck stiffness...

Your brain and brainstem are misaligned. Headaches... eye pressure... light sensitivity... these are symptoms of C1/C2 vertebral misalignment and hidden histamine triggers... not just stress.

We address migraines with upper cervical chiropractic to realign C1/C2... shirolepa herbal paste applied to the head... cooling pranayama to reduce brain inflammation... elimination of hidden histamine food triggers... and magnesium glycinate to relax blood vessels.

Headaches, eye pressure, light sensitivity, nausea, neck stiffness... your brain and brainstem need precise care.

Get my free healing protocol... "${EBOOKS.treatment.title}":
${EBOOKS.treatment.url}

Subscribe for weekly protocols:
${EBOOKS.treatment.landing}

AyurvedaSutra.substack.com`,
    short: `Migraines won't stop... headaches, eye pressure, light sensitivity, nausea, neck stiffness...

Headaches... eye pressure... light sensitivity... symptoms of C1/C2 misalignment and histamine triggers.

Upper cervical chiropractic... herbal head paste... cooling breathwork... histamine elimination.

Headaches, eye pressure, neck stiffness... your brain and brainstem need care.

Free protocol: ${EBOOKS.treatment.url}

AyurvedaSutra.substack.com`,
    ig: `Migraines won't stop... headaches, eye pressure, light sensitivity, nausea, neck stiffness...

Headaches... eye pressure... light sensitivity... symptoms of brain and brainstem misalignment.

Upper cervical chiropractic... herbal head paste... cooling breathwork... histamine elimination.

Headaches, eye pressure, neck stiffness... your brain and brainstem need precise care.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Migraines #Chiropractic #DrHelenThomas #BrainHealth #NaturalHealing`,
    hashtags: ["#Migraines", "#Chiropractic", "#DrHelenThomas", "#BrainHealth", "#NaturalHealing"],
  },

  // ── SET 12: Blood Sugar & Diabetes Warning Signs (Kapha / Pancreas) ──
  {
    theme: "Blood Sugar Crashes",
    ebook: EBOOKS.diabetes,
    reel: 2,
    treatments: "Kulthi (horse gram) to stabilize blood sugar... fenugreek seed water... bitter melon juice... cinnamon in warm water... post-meal walking protocol",
    long: `Blood sugar crashes destroying your days... fatigue, brain fog, shakiness, sugar cravings, blurred vision...

Your pancreas is exhausted. Fatigue... brain fog... shakiness... these are early warning signs of metabolic collapse... not just sweet tooth.

In Ayurveda we stabilize blood sugar with kulthi (horse gram) meals... fenugreek seed water soaked overnight... bitter melon juice to support the pancreas... cinnamon in warm water before meals... and a post-meal walking protocol to manage glucose naturally.

Fatigue, brain fog, shakiness, sugar cravings, blurred vision... these are warning signs your body is sending NOW.

Get my free healing protocol... "${EBOOKS.diabetes.title}":
${EBOOKS.diabetes.url}

Subscribe for weekly protocols:
${EBOOKS.diabetes.landing}

AyurvedaSutra.substack.com`,
    short: `Blood sugar crashes... fatigue, brain fog, shakiness, sugar cravings, blurred vision...

Fatigue... brain fog... shakiness... early warning signs of metabolic collapse.

Kulthi meals... fenugreek seed water... bitter melon... cinnamon... post-meal walks.

Fatigue, brain fog, sugar cravings... warning signs your body is sending NOW.

Free protocol: ${EBOOKS.diabetes.url}

AyurvedaSutra.substack.com`,
    ig: `Blood sugar crashes... fatigue, brain fog, shakiness, sugar cravings, blurred vision...

Fatigue... brain fog... shakiness... early warning signs of metabolic collapse.

Kulthi meals... fenugreek seed water... bitter melon juice... cinnamon... post-meal walks.

Fatigue, brain fog, sugar cravings... warning signs you can't ignore.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Diabetes #Ayurveda #DrHelenThomas #BloodSugar #MetabolicHealth`,
    hashtags: ["#Diabetes", "#Ayurveda", "#DrHelenThomas", "#BloodSugar", "#MetabolicHealth"],
  },

  // ── SET 13: Hair Loss & Thinning (Vata-Pitta / Kidneys & Scalp) ──
  {
    theme: "Hair Loss & Thinning",
    ebook: EBOOKS.eatRight,
    reel: 0,
    treatments: "Bhringraj oil scalp massage... amla (Indian gooseberry) for hair nutrition... iron-rich foods protocol... scalp detox with neem... stress reduction for cortisol hair loss",
    long: `Hair thinning won't stop... shedding, bald patches, brittle hair, dry scalp, receding hairline...

Your follicles are starving. Shedding... bald patches... brittle hair... these are symptoms of deeper nutritional and hormonal imbalance... not just genetics.

In Ayurveda we restore hair growth with bhringraj oil scalp massage to stimulate follicles... amla (Indian gooseberry) for deep hair nutrition... iron-rich food protocols... neem scalp detox to clear blocked follicles... and stress reduction techniques because cortisol kills hair growth.

Shedding, bald patches, brittle hair, dry scalp, receding hairline... your brain and brainstem control the signals that feed your follicles.

Get my free healing protocol... "${EBOOKS.eatRight.title}":
${EBOOKS.eatRight.url}

Subscribe for weekly protocols:
${EBOOKS.eatRight.landing}

AyurvedaSutra.substack.com`,
    short: `Hair thinning won't stop... shedding, bald patches, brittle hair, dry scalp...

Shedding... bald patches... brittle hair... symptoms of deeper imbalance... not genetics.

Bhringraj oil massage... amla nutrition... neem scalp detox... cortisol reduction.

Shedding, brittle hair, dry scalp... your brain and brainstem hold the key.

Free protocol: ${EBOOKS.eatRight.url}

AyurvedaSutra.substack.com`,
    ig: `Hair thinning won't stop... shedding, bald patches, brittle hair, dry scalp...

Shedding... bald patches... brittle hair... symptoms of deeper imbalance... not genetics.

Bhringraj oil massage... amla nutrition... neem scalp detox... stress cortisol reduction.

Shedding, brittle hair, dry scalp... your brain and brainstem hold the key.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#HairLoss #Ayurveda #DrHelenThomas #HairGrowth #NaturalHairCare`,
    hashtags: ["#HairLoss", "#Ayurveda", "#DrHelenThomas", "#HairGrowth", "#NaturalHairCare"],
  },

  // ── SET 14: Smell & Taste Loss (Vata-Kapha / Sinuses) ──
  {
    theme: "Smell & Taste Loss",
    ebook: EBOOKS.senses,
    reel: 1,
    treatments: "Anu taila nasya oil therapy... steam inhalation with eucalyptus... tongue scraping... ginger-turmeric-black pepper tea... olfactory retraining with essential oils",
    long: `Smell and taste disappeared... can't smell food, everything tastes flat, sinus pressure, post-nasal drip, dryness...

Your senses are blocked... not gone. Can't smell food... everything tastes flat... sinus pressure... these are symptoms of channel blockage in your nasal passages... not permanent damage.

In Ayurveda we restore senses with anu taila nasya oil therapy (medicated nasal drops)... steam inhalation with eucalyptus and camphor... daily tongue scraping to reset taste buds... ginger-turmeric-black pepper tea to open channels... and olfactory retraining with essential oils.

Can't smell food, everything tastes flat, sinus pressure, post-nasal drip, dryness... your senses can come back.

Get my free healing protocol... "${EBOOKS.senses.title}":
${EBOOKS.senses.url}

Subscribe for weekly protocols:
${EBOOKS.senses.landing}

AyurvedaSutra.substack.com`,
    short: `Smell and taste disappeared... can't smell food, everything tastes flat, sinus pressure...

Can't smell food... everything tastes flat... sinus pressure... symptoms of channel blockage... not permanent.

Nasya oil therapy... steam inhalation... tongue scraping... ginger-turmeric tea.

Can't smell, can't taste, sinus pressure... your senses can come back.

Free protocol: ${EBOOKS.senses.url}

AyurvedaSutra.substack.com`,
    ig: `Smell and taste disappeared... can't smell food, everything tastes flat, sinus pressure...

Can't smell food... everything tastes flat... symptoms of channel blockage... not permanent damage.

Nasya oil therapy... steam inhalation... tongue scraping... ginger-turmeric-pepper tea.

Can't smell, can't taste... your senses can come back.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#SmellLoss #Ayurveda #DrHelenThomas #SinusHealth #SensoryHealing`,
    hashtags: ["#SmellLoss", "#Ayurveda", "#DrHelenThomas", "#SinusHealth", "#SensoryHealing"],
  },

  // ── SET 15: Emotional Eating & Weight Gain (Kapha / Stomach & Spleen) ──
  {
    theme: "Emotional Eating & Weight",
    ebook: EBOOKS.grief,
    reel: 2,
    treatments: "Triphala for metabolism reset... mindful eating practices... trikatu spice blend before meals... dry brushing (garshana)... warm lemon water morning ritual",
    long: `Emotional eating controlling your life... unexplained weight gain, comfort eating, heaviness, sluggish metabolism, shame...

Your emotions are stored in your tissues. Unexplained weight gain... comfort eating... heaviness... these are symptoms of unprocessed emotions living in your weak and depleted digestive system... not lack of willpower.

In Ayurveda we release emotional weight with triphala for metabolism reset... mindful eating practices to reconnect body and mind... trikatu spice blend before meals to reignite digestion... dry brushing (garshana) to move lymph... and warm lemon water morning ritual to detox.

Unexplained weight gain, comfort eating, heaviness, sluggish metabolism, shame... emotions make you fat... and your body can release them.

Get my free healing protocol... "${EBOOKS.grief.title}":
${EBOOKS.grief.url}

Subscribe for weekly protocols:
${EBOOKS.grief.landing}

AyurvedaSutra.substack.com`,
    short: `Emotional eating controlling your life... unexplained weight gain, comfort eating, heaviness, shame...

Unexplained weight gain... comfort eating... heaviness... symptoms of emotions stored in your tissues.

Triphala... mindful eating... trikatu spice... dry brushing... warm lemon water.

Weight gain, comfort eating, shame... emotions make you fat... your body can release them.

Free protocol: ${EBOOKS.grief.url}

AyurvedaSutra.substack.com`,
    ig: `Emotional eating controlling your life... unexplained weight gain, comfort eating, heaviness, shame...

Unexplained weight gain... comfort eating... heaviness... emotions stored in your tissues.

Triphala reset... mindful eating... trikatu spice... dry brushing... warm lemon water.

Weight gain, comfort eating, shame... emotions make you fat... release them.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#EmotionalEating #Ayurveda #DrHelenThomas #WeightLoss #MindfulEating`,
    hashtags: ["#EmotionalEating", "#Ayurveda", "#DrHelenThomas", "#WeightLoss", "#MindfulEating"],
  },

  // ── SET 16: Resentment & Bitterness (Pitta / Liver & Gallbladder) ──
  {
    theme: "Resentment & Bitterness",
    ebook: EBOOKS.grief,
    reel: 3,
    treatments: "Liver flush with warm lemon water and olive oil... dandelion root tea... heart-opening yoga... forgiveness meditation... bitter greens for gallbladder support",
    long: `Resentment and bitterness poisoning your body... chronic tension, digestive issues, bile disturbances, fatigue, bitter taste in your mouth...

Your liver and gallbladder are holding grudges. Chronic tension... digestive issues... bitter taste... these are symptoms of emotions stuck in your organs... not bad luck.

In Ayurveda we release bitterness with liver flush protocols using warm lemon water and olive oil... dandelion root tea for bile flow... heart-opening yoga to crack open the chest... forgiveness meditation practices... and bitter greens like arugula and kale to support your gallbladder.

Chronic tension, digestive issues, bile disturbances, fatigue, bitter taste... holding grudges makes you sick... your body knows how to forgive.

Get my free healing protocol... "${EBOOKS.grief.title}":
${EBOOKS.grief.url}

Subscribe for weekly protocols:
${EBOOKS.grief.landing}

AyurvedaSutra.substack.com`,
    short: `Resentment poisoning your body... chronic tension, digestive issues, bile disturbances, bitter taste...

Chronic tension... digestive issues... bitter taste... symptoms of emotions stuck in your liver.

Liver flush... dandelion root tea... heart-opening yoga... forgiveness meditation.

Chronic tension, bile disturbances, bitter taste... holding grudges makes you sick.

Free protocol: ${EBOOKS.grief.url}

AyurvedaSutra.substack.com`,
    ig: `Resentment poisoning your body... chronic tension, digestive issues, bile disturbances, bitter taste...

Chronic tension... digestive issues... bitter taste... emotions stuck in your liver and gallbladder.

Liver flush... dandelion tea... heart-opening yoga... forgiveness meditation... bitter greens.

Chronic tension, bitter taste... holding grudges makes you sick.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Resentment #Ayurveda #DrHelenThomas #LiverDetox #Forgiveness`,
    hashtags: ["#Resentment", "#Ayurveda", "#DrHelenThomas", "#LiverDetox", "#Forgiveness"],
  },

  // ── SET 17: Depression & Stagnation (Kapha / Brain & Lungs) ──
  {
    theme: "Depression & Stagnation",
    ebook: EBOOKS.aging,
    reel: 3,
    treatments: "Brahmi and tulsi for mood elevation... vigorous sun salutations... dry brushing to move stagnation... spicy foods to reignite metabolism... morning sunlight exposure",
    long: `Depression and stagnation stealing your days... no motivation, excessive sleep, brain fog, emotional eating, heaviness...

Your brain and brainstem are stuck. No motivation... excessive sleep... brain fog... these are symptoms of stagnation and depleted life force... not laziness.

In Ayurveda we break stagnation with brahmi and tulsi herbs for mood elevation... vigorous sun salutations to move stuck energy... dry brushing to stimulate lymph and circulation... spicy foods like ginger and black pepper to reignite metabolism... and morning sunlight exposure to reset your circadian rhythm.

No motivation, excessive sleep, brain fog, emotional eating, heaviness... your brain and brainstem need activation... not antidepressants alone.

Get my free healing protocol... "${EBOOKS.aging.title}":
${EBOOKS.aging.url}

Subscribe for weekly protocols:
${EBOOKS.aging.landing}

AyurvedaSutra.substack.com`,
    short: `Depression stealing your days... no motivation, excessive sleep, brain fog, emotional eating, heaviness...

No motivation... excessive sleep... brain fog... symptoms of stagnation... not laziness.

Brahmi and tulsi herbs... sun salutations... dry brushing... spicy foods... morning sunlight.

No motivation, brain fog, heaviness... your brain and brainstem need activation.

Free protocol: ${EBOOKS.aging.url}

AyurvedaSutra.substack.com`,
    ig: `Depression stealing your days... no motivation, excessive sleep, brain fog, emotional eating, heaviness...

No motivation... excessive sleep... brain fog... symptoms of stagnation... not laziness.

Brahmi and tulsi herbs... sun salutations... dry brushing... spicy foods... morning sunlight.

No motivation, brain fog, heaviness... your brain and brainstem need activation.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Depression #Ayurveda #DrHelenThomas #MentalHealth #BrainHealth`,
    hashtags: ["#Depression", "#Ayurveda", "#DrHelenThomas", "#MentalHealth", "#BrainHealth"],
  },

  // ── SET 18: Stress & Cortisol (Vata-Pitta / All Organs) ──
  {
    theme: "Chronic Stress & Cortisol",
    ebook: EBOOKS.foodborne,
    reel: 1,
    treatments: "Ashwagandha and shatavari adaptogen blend... 4-7-8 breathing technique... evening oil self-massage... anti-inflammatory golden milk... restorative yoga nidra",
    long: `Stress and cortisol destroying everything... tension, digestive upset, sleep problems, fatigue, belly fat that won't budge...

Your entire body is inflamed from stress. Tension... digestive upset... sleep problems... these are symptoms of chronic cortisol poisoning every organ... not just being busy.

In Ayurveda we reverse stress damage with ashwagandha and shatavari adaptogen blend... 4-7-8 breathing technique to activate the vagus nerve... evening oil self-massage (abhyanga) to calm the nervous system... anti-inflammatory golden milk before bed... and restorative yoga nidra for deep cellular repair.

Tension, digestive upset, sleep problems, fatigue, belly fat... stress is stored everywhere... your body needs ancient reset protocols.

Get my free healing protocol... "${EBOOKS.foodborne.title}":
${EBOOKS.foodborne.url}

Subscribe for weekly protocols:
${EBOOKS.foodborne.landing}

AyurvedaSutra.substack.com`,
    short: `Stress destroying everything... tension, digestive upset, sleep problems, fatigue, belly fat...

Tension... digestive upset... sleep problems... symptoms of cortisol poisoning... not just being busy.

Ashwagandha blend... 4-7-8 breathing... oil massage... golden milk... yoga nidra.

Tension, sleep problems, belly fat... your body needs an ancient reset.

Free protocol: ${EBOOKS.foodborne.url}

AyurvedaSutra.substack.com`,
    ig: `Stress destroying everything... tension, digestive upset, sleep problems, fatigue, belly fat...

Tension... digestive upset... sleep problems... symptoms of cortisol poisoning every organ.

Ashwagandha blend... 4-7-8 breathing... abhyanga oil massage... golden milk... yoga nidra.

Tension, sleep problems, belly fat... your body needs an ancient reset.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#StressRelief #Ayurveda #DrHelenThomas #Cortisol #NaturalHealing`,
    hashtags: ["#StressRelief", "#Ayurveda", "#DrHelenThomas", "#Cortisol", "#NaturalHealing"],
  },

  // ── SET 19: Loneliness & Disconnection (Vata / Heart) ──
  {
    theme: "Loneliness & Heart Pain",
    ebook: EBOOKS.grief,
    reel: 0,
    treatments: "Arjuna bark for heart strength... heart-opening pranayama... community healing circles... rose water heart compress... warm ghee with cardamom",
    long: `Loneliness and disconnection breaking your heart... heaviness, comfort eating, withdrawal, emptiness, chest pain...

Your heart is calling for healing. Heaviness... comfort eating... withdrawal... these are symptoms of a heart starving for connection... not a personality flaw.

In Ayurveda we heal the heart with arjuna bark tea for heart strength... heart-opening pranayama to expand the chest... community healing circles for belonging... rose water compresses over the heart... and warm ghee with cardamom to nourish heart tissue.

Heaviness, comfort eating, withdrawal, emptiness, chest pain... your heart is not broken... it needs ancient medicine.

Get my free healing protocol... "${EBOOKS.grief.title}":
${EBOOKS.grief.url}

Subscribe for weekly protocols:
${EBOOKS.grief.landing}

AyurvedaSutra.substack.com`,
    short: `Loneliness breaking your heart... heaviness, comfort eating, withdrawal, emptiness, chest pain...

Heaviness... comfort eating... withdrawal... symptoms of a heart starving for connection.

Arjuna bark tea... heart-opening breathwork... rose water compress... ghee with cardamom.

Heaviness, emptiness, chest pain... your heart needs ancient medicine.

Free protocol: ${EBOOKS.grief.url}

AyurvedaSutra.substack.com`,
    ig: `Loneliness breaking your heart... heaviness, comfort eating, withdrawal, emptiness, chest pain...

Heaviness... comfort eating... withdrawal... symptoms of a heart starving for connection.

Arjuna bark tea... heart-opening breathwork... rose water compress... ghee with cardamom.

Heaviness, emptiness, chest pain... your heart needs ancient medicine.

Free protocol at link in bio.

AyurvedaSutra.substack.com

#Loneliness #Ayurveda #DrHelenThomas #HeartHealth #EmotionalHealing`,
    hashtags: ["#Loneliness", "#Ayurveda", "#DrHelenThomas", "#HeartHealth", "#EmotionalHealing"],
  },
];

// ── Platforms ──────────────────────────────────────────────────────────
const PLATFORMS = [
  { name: "FB Thomas Ayurveda", accountId: "19478", platform: "facebook", extra: { pageId: "158828097505738" }, caption: "long" },
  { name: "FB Ayurveda Made Easy", accountId: "19478", platform: "facebook", extra: { pageId: "779259235609682" }, caption: "long" },
  { name: "Instagram", accountId: "30927", platform: "instagram", extra: { mediaType: "reel", shareToFeed: true }, caption: "ig" },
  { name: "LinkedIn", accountId: "12955", platform: "linkedin", extra: {}, caption: "long" },
  { name: "TikTok", accountId: "28722", platform: "tiktok", extra: { privacyLevel: "PUBLIC_TO_EVERYONE", isAiGenerated: true, disabledComments: false, disabledDuet: false, disabledStitch: false, isBrandedContent: false, isYourBrand: false }, caption: "short" },
  { name: "Twitter", accountId: "12535", platform: "twitter", extra: {}, caption: "short" },
  { name: "Threads", accountId: "5066", platform: "threads", extra: {}, caption: "short" },
];

// ── Blotato API ───────────────────────────────────────────────────────
async function blotato(body) {
  const res = await fetch("https://api.blotato.com/api/post/create", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${BLOTATO_KEY}` },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.text() };
}

// ── Main ──────────────────────────────────────────────────────────────
async function main() {
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const hourSlot = now.getUTCHours() < 12 ? 0 : 1;
  const postIndex = dayOfYear * 2 + hourSlot;

  // Systematic rotation through all 20 symptom sets
  const symptomIndex = postIndex % SYMPTOM_SETS.length;
  const set = SYMPTOM_SETS[symptomIndex];

  // Each symptom set specifies its preferred reel
  const reel = REELS[set.reel];

  console.log(`\n── Post #${postIndex} ──`);
  console.log(`Symptom set: ${symptomIndex}/${SYMPTOM_SETS.length} — ${set.theme}`);
  console.log(`Reel: ${reel.id} (video ${set.reel})`);
  console.log(`eBook: ${set.ebook.title}`);
  console.log(`Landing: ${set.ebook.landing}`);
  console.log(`Video: ${reel.url}\n`);

  let success = 0;
  let fail = 0;

  for (const plat of PLATFORMS) {
    let text = set[plat.caption];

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

    await new Promise(r => setTimeout(r, 5000));
  }

  console.log(`\nDone: ${success} ok, ${fail} failed`);
  console.log(`Next post will be: Set ${(symptomIndex + 1) % SYMPTOM_SETS.length} — ${SYMPTOM_SETS[(symptomIndex + 1) % SYMPTOM_SETS.length].theme}\n`);
  if (fail > 0) process.exit(1);
}

main().catch(err => { console.error(err); process.exit(1); });
