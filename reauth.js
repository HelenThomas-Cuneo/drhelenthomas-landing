const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const CLIENT_ID = process.env.AWEBER_CLIENT_ID;
const CLIENT_SECRET = process.env.AWEBER_CLIENT_SECRET;
const REDIRECT_URI = "https://4103b578-fadf-4760-9f57-9ca8e3abb796-00-27c9byn7ewbuy.riker.replit.dev/auth/aweber/callback";
const TOKEN_FILE = path.join(require("os").homedir(), ".aweber_tokens.json");

// Step 1: Show auth link (user clicks, authorizes, then pastes the code from the redirected URL)
app.get("/", (req, res) => {
  const scope = "account.read list.read list.write email.write email.read subscriber.read subscriber.write";
  const url = `https://auth.aweber.com/oauth2/authorize?response_type=code&client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=${encodeURIComponent(scope)}`;
  res.send(`
    <html>
    <head>
      <style>
        body { font-family: -apple-system, sans-serif; max-width: 600px; margin: 60px auto; padding: 20px; background: #faf8f4; color: #2d2d2d; }
        h1 { color: #5a7a48; }
        a.btn { display: inline-block; padding: 14px 28px; background: #7c956b; color: white; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 1.05rem; margin: 16px 0; }
        a.btn:hover { background: #5a7a48; }
        .step { background: white; padding: 20px; border-radius: 12px; margin: 16px 0; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
        .step h3 { margin-top: 0; color: #7c956b; }
        input { width: 100%; padding: 12px; font-size: 1rem; border: 2px solid #e0e0e0; border-radius: 8px; margin: 8px 0; }
        button { padding: 12px 24px; background: #7c956b; color: white; border: none; border-radius: 8px; font-size: 1rem; cursor: pointer; font-weight: 600; }
        button:hover { background: #5a7a48; }
        .result { display: none; padding: 16px; background: #e8f5e9; border-radius: 8px; margin-top: 16px; }
      </style>
    </head>
    <body>
      <h1>AWeber Re-Authorization</h1>
      <p>We need the <strong>subscriber.write</strong> permission to collect emails on your landing page.</p>

      <div class="step">
        <h3>Step 1: Authorize</h3>
        <p>Click below to authorize with AWeber. After you click "Allow", you'll be redirected to a page that may not load (that's OK).</p>
        <a class="btn" href="${url}" target="_blank">Authorize with AWeber</a>
      </div>

      <div class="step">
        <h3>Step 2: Copy the code</h3>
        <p>After authorizing, look at your browser's address bar. Copy the <strong>code=</strong> value from the URL and paste it below.</p>
        <p style="font-size:0.85rem;color:#888;">Example: ...callback?<strong>code=AbCdEfGhIjKlMn</strong></p>
        <input type="text" id="codeInput" placeholder="Paste the code here..." />
        <button onclick="exchangeCode()">Get Tokens</button>
        <div class="result" id="result"></div>
      </div>

      <script>
        async function exchangeCode() {
          const code = document.getElementById('codeInput').value.trim();
          if (!code) return alert('Please paste the code first');
          const res = await fetch('/exchange?code=' + encodeURIComponent(code));
          const data = await res.json();
          const el = document.getElementById('result');
          el.style.display = 'block';
          if (data.success) {
            el.innerHTML = '<strong>Done!</strong> Tokens saved with subscriber.write scope. You can close this window.';
            el.style.background = '#e8f5e9';
          } else {
            el.innerHTML = '<strong>Error:</strong> ' + (data.error || JSON.stringify(data));
            el.style.background = '#fce4ec';
          }
        }
      </script>
    </body>
    </html>
  `);
});

// Step 2: Exchange code for tokens
app.get("/exchange", async (req, res) => {
  const code = req.query.code;
  if (!code) return res.json({ error: "No code provided" });

  try {
    const tokenRes = await fetch("https://auth.aweber.com/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: "Basic " + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64"),
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI,
      }),
    });

    const tokens = await tokenRes.json();

    if (tokens.access_token) {
      fs.writeFileSync(TOKEN_FILE, JSON.stringify(tokens, null, 2));
      console.log("\nNew tokens saved!");
      console.log(JSON.stringify(tokens, null, 2));
      res.json({ success: true, message: "Tokens saved" });
    } else {
      console.error("Token exchange error:", tokens);
      res.json({ error: tokens.error_description || JSON.stringify(tokens) });
    }
  } catch (err) {
    console.error("Exchange error:", err.message);
    res.json({ error: err.message });
  }
});

app.listen(3100, () => {
  console.log("\nAWeber Re-Authorization Server");
  console.log("Open: http://localhost:3100\n");
});
