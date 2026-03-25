import fs from 'fs';

const envFile = fs.readFileSync('C:\\Hackthon\\GitChat\\.env', 'utf-8');
const keyMatch = envFile.match(/VITE_GEMINI_API_KEY=(.*)/);
const apiKey = keyMatch ? keyMatch[1].trim() : null;

if (!apiKey) {
  console.error("No API key found in .env");
  process.exit(1);
}

console.log("Testing API Key ending in: ..." + apiKey.slice(-4));

async function test(model) {
  const payload = {
    contents: [{ parts: [{ text: "Answer 'Yes'" }] }],
    generationConfig: { maxOutputTokens: 50 }
  };

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
        throw new Error(await res.text());
    }
    const data = await res.json();
    console.log(`[${model}] SUCCESS!`);
  } catch (err) {
    console.log(`[${model}] FAILED.`);
  }
}

async function run() {
  await test("gemini-2.0-flash");
  await test("gemini-1.5-flash");
  await test("gemini-1.5-pro");
}
run();
