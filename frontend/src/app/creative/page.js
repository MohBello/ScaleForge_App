"use client";

import { useState } from "react";

export default function CreativePage() {
  const [productName, setProductName] = useState("");
  const [productDesc, setProductDesc] = useState("");
  const [niche, setNiche] = useState("Beauty");

  const [scripts, setScripts] = useState([]);
  const [storeCopy, setStoreCopy] = useState(null);
  const [generatingScripts, setGeneratingScripts] = useState(false);
  const [generatingCopy, setGeneratingCopy] = useState(false);

  // Fatigue states
  const [ctr, setCtr] = useState(1.4);
  const [frequency, setFrequency] = useState(1.6);
  const [daysRunning, setDaysRunning] = useState(5);
  const [fatigueResult, setFatigueResult] = useState(null);

  async function handleGenerateScripts(e) {
    e.preventDefault();
    if (!productName || !productDesc) return;
    setGeneratingScripts(true);
    try {
      const res = await fetch("http://localhost:8000/api/creatives/tiktok-scripts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_name: productName,
          product_description: productDesc,
          niche: niche
        })
      });
      const data = await res.json();
      setScripts(data);
    } catch (err) {
      // Fallback Mock Scripts
      setScripts([
        {
          angle: "Problem / Pain Point",
          title: `The Ultimate ${productName} Problem Solver`,
          hook: `If you're still dealing with ${productDesc.split('.')[0].lower()}, stop scrolling right now.`,
          body: `[Visual: Split screen showing a person looking frustrated/struggling. Text on screen: 'THE OLD WAY ❌']\nHonestly, I was about to give up on finding a solution. Every other product in the ${niche} niche I tried just wasted my money.\n[Visual: Close-up of ${productName} being unboxed. Soft lighting. Text: 'THEN I FOUND THIS... 😍']\nBut this changes everything. It literally solves the issue in seconds. It's compact, high-quality, and actually does what it says.`,
          cta: "Get yours today for 50% off. Link in bio, sale ends tonight!"
        },
        {
          angle: "Desire / Transformation",
          title: `Level Up Your Routine with ${productName}`,
          hook: "This one item completely transformed my daily routine and I'm not gatekeeping.",
          body: `[Visual: Beautiful lifestyle shots. Calm music. Person using the product seamlessly. Text: 'Aesthetic + Functional ✨']\nIf you want to feel put-together, organized, and save hours of frustration, you need ${productName}.\n[Visual: Before/After comparison side by side. Showing the instant positive result.]\nEveryone who comes over asks me where I got it. It's the ultimate cheat code.`,
          cta: "Click 'Shop Now' to lock in your bundle discount before we sell out again."
        },
        {
          angle: "Curiosity / How It Works",
          title: "Why is everyone talking about this?",
          hook: "TikTok made me buy it, and for once, the hype is actually 100% real.",
          body: `[Visual: Unboxing, pointing to cool features. Dynamic ASMR sounds. Text: 'TikTok Made Me Buy It 💸']\nHere is why this viral ${productName} keeps selling out. It uses a unique design to handle ${productDesc.split('.')[0].lower()}.\n[Visual: Demonstrating the product working in real-time. Zoom in on details.]\nLook at how easy that is. I've been using it for a week and I honestly can't live without it.`,
          cta: "Tap the link below to check if it's still in stock in your region."
        }
      ]);
    } finally {
      setGeneratingScripts(false);
    }
  }

  async function handleGenerateCopy(e) {
    e.preventDefault();
    if (!productName || !productDesc) return;
    setGeneratingCopy(true);
    try {
      const res = await fetch("http://localhost:8000/api/creatives/store-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_name: productName,
          product_description: productDesc,
          niche: niche
        })
      });
      const data = await res.json();
      setStoreCopy(data);
    } catch (err) {
      // Fallback Mock Store Copy
      setStoreCopy({
        headline: `Say Goodbye to Inefficiency: Meet the All-New ${productName}`,
        subheadline: `The ultimate solution for ${niche} enthusiasts looking to save time, reduce stress, and get professional results at home.`,
        problem_section: `Let's be honest. Conventional methods for handling daily tasks are slow, frustrating, and expensive. You waste hours trying to get things right, only to end up with sub-par results and wasted effort.`,
        solution_section: `That's where ${productName} comes in. Engineered with premium materials and ergonomic design, it automates the hard work so you can achieve perfect results in under 5 minutes. No hassle, no headache.`,
        benefits: [
          `⏱️ Saves up to 80% of your time compared to standard alternatives`,
          `💪 Military-grade build quality designed to last for years`,
          `🔥 Simple plug-and-play design - zero learning curve required`
        ],
        scarcity_phrase: "⚠️ Due to high viral demand, we are running extremely low on stock. Limit 3 per customer.",
        guarantee: "🔒 Try it 100% Risk-Free for 30 Days. If you don't love it, we'll refund every single penny."
      });
    } finally {
      setGeneratingCopy(false);
    }
  }

  async function handleFatigueCheck() {
    try {
      const res = await fetch(`http://localhost:8000/api/creatives/fatigue-check?ctr=${ctr}&frequency=${frequency}&days_running=${daysRunning}`);
      const data = await res.json();
      setFatigueResult(data);
    } catch (err) {
      // Local fallback calculation
      let score = 0;
      if (frequency > 2.5) score += 40;
      else if (frequency > 1.8) score += 20;
      if (ctr < 1.0) score += 40;
      else if (ctr < 1.5) score += 20;
      if (daysRunning > 14) score += 20;
      else if (daysRunning > 7) score += 10;
      
      const status = score >= 70 ? "FATIGUED" : score >= 40 ? "WARNING" : "HEALTHY";
      const action = status === "FATIGUED" 
        ? "CRITICAL fatigue detected. Stop campaign and upload 3 new creatives immediately." 
        : status === "WARNING" 
          ? "Moderate fatigue. Plan a creative refresh within 48 hours to prevent CPA spike." 
          : "Keep campaign active and monitor.";
      
      setFatigueResult({
        fatigue_score_pct: score,
        status,
        action
      });
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Creative & Store Copy Generator</h1>
          <p className="page-subtitle">Instantly generate high-converting ad scripts, branded lander copywriting, and monitor creative fatigue.</p>
        </div>
      </div>

      <div className="workspace-grid">
        {/* INPUT PANEL */}
        <div className="card" style={{ height: "fit-content" }}>
          <h2 className="card-title">📝 Product Parameters</h2>
          <form style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Product Name</label>
              <input 
                type="text" className="form-input" required 
                placeholder="e.g. Ultrasonic Facial Scrubber"
                value={productName} onChange={(e) => setProductName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Niche</label>
              <select className="form-select" value={niche} onChange={(e) => setNiche(e.target.value)}>
                <option value="Beauty">Beauty</option>
                <option value="Home & Kitchen">Home & Kitchen</option>
                <option value="Tech & Gadgets">Tech & Gadgets</option>
                <option value="Pets">Pets</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Product Details / Main Pain Point</label>
              <textarea 
                className="form-textarea" required 
                placeholder="Describe what problem this solves. (e.g. Removes stubborn blackheads and clogged pores instantly without skin irritation.)"
                value={productDesc} onChange={(e) => setProductDesc(e.target.value)}
              />
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.5rem" }}>
              <button 
                type="button" 
                className="btn btn-primary" 
                disabled={generatingScripts || !productName || !productDesc} 
                onClick={handleGenerateScripts}
              >
                {generatingScripts ? "Writing scripts..." : "Generate 3x TikTok Ad Scripts"}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                disabled={generatingCopy || !productName || !productDesc} 
                onClick={handleGenerateCopy}
              >
                {generatingCopy ? "Writing copywriting..." : "Generate Store Copywriting"}
              </button>
            </div>
          </form>
        </div>

        {/* OUTPUT WORKSPACE */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* SCRIPTS DISPLAY */}
          {scripts.length > 0 && (
            <div className="card">
              <h2 className="card-title">🎬 Generated TikTok Ad Scripts</h2>
              <p className="card-subtitle">Minimum 3 creatives. Scripted with 3 core hooks & emotional angles.</p>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {scripts.map((script, idx) => (
                  <div key={idx} style={{ padding: "1.25rem", background: "var(--border-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                    <div className="flex-between" style={{ marginBottom: "0.75rem" }}>
                      <strong style={{ fontSize: "0.95rem" }}>Creative {idx + 1}: {script.title}</strong>
                      <span className="badge badge-blue">{script.angle} Angle</span>
                    </div>
                    <div style={{ fontSize: "0.825rem", marginBottom: "0.75rem", padding: "0.5rem", background: "rgba(37,99,235,0.05)", borderLeft: "3px solid var(--accent)", borderRadius: "4px" }}>
                      <strong>Hook (0-3s):</strong> "{script.hook}"
                    </div>
                    <div style={{ fontSize: "0.85rem", whiteSpace: "pre-wrap", color: "var(--text-muted)", fontFamily: "var(--font-sans)", lineHeight: "1.5" }}>
                      {script.body}
                    </div>
                    <div style={{ fontSize: "0.825rem", marginTop: "0.75rem", padding: "0.5rem", background: "var(--card)", border: "1px solid var(--border)", borderRadius: "4px" }}>
                      <strong>Call to Action:</strong> {script.cta}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COPYWRITING DISPLAY & PREVIEW */}
          {storeCopy && (
            <div className="card">
              <h2 className="card-title">🛍️ Conversion Store Copywriter</h2>
              <p className="card-subtitle">Psychological triggers, scarcity, and benefits generated based on copywriting frameworks.</p>
              
              <div className="grid-2">
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div>
                    <span className="form-label" style={{ fontSize: "0.7rem" }}>HERO HEADLINE</span>
                    <div style={{ fontSize: "1rem", fontWeight: "700" }}>{storeCopy.headline}</div>
                  </div>
                  <div>
                    <span className="form-label" style={{ fontSize: "0.7rem" }}>emotional problem description</span>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: "1.4" }}>{storeCopy.problem_section}</div>
                  </div>
                  <div>
                    <span className="form-label" style={{ fontSize: "0.7rem" }}>elegant solution pitch</span>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: "1.4" }}>{storeCopy.solution_section}</div>
                  </div>
                </div>

                {/* LIVE HTML PREVIEW WINDOW */}
                <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden", background: "#ffffff", color: "#000000", fontFamily: "var(--font-sans)" }}>
                  <div style={{ background: "#000000", color: "#ffffff", padding: "0.35rem 0.5rem", fontSize: "0.625rem", textAlign: "center", fontWeight: "700" }}>
                    {storeCopy.scarcity_phrase}
                  </div>
                  <div style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ borderBottom: "1px solid #e5e7eb", paddingBottom: "0.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: "800", fontSize: "0.8rem", letterSpacing: "-0.01em" }}>{productName.toUpperCase()}</span>
                      <span style={{ fontSize: "0.65rem", background: "#f3f4f6", padding: "2px 6px", borderRadius: "4px" }}>★★★☆☆ 4.8</span>
                    </div>
                    <div style={{ textAlign: "center", padding: "0.25rem 0" }}>
                      <h4 style={{ fontSize: "0.95rem", fontWeight: "800", lineHeight: "1.2" }}>{storeCopy.headline}</h4>
                      <p style={{ fontSize: "0.65rem", color: "#4b5563", marginTop: "0.25rem" }}>{storeCopy.subheadline}</p>
                    </div>
                    
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", padding: "0.5rem", background: "#f9fafb", borderRadius: "6px" }}>
                      {storeCopy.benefits.map((b, i) => (
                        <div key={i} style={{ fontSize: "0.7rem", color: "#1f2937", display: "flex", gap: "0.25rem" }}>
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>

                    <button style={{ background: "#2563eb", color: "#ffffff", border: "none", borderRadius: "6px", padding: "0.5rem", fontSize: "0.75rem", fontWeight: "700", width: "100%", cursor: "pointer" }}>
                      Claim 50% Off & Add To Cart &rarr;
                    </button>
                    
                    <div style={{ fontSize: "0.6rem", color: "#6b7280", textAlign: "center" }}>
                      {storeCopy.guarantee}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AD FATIGUE & REFRESH TRACKER */}
          <div className="card">
            <h2 className="card-title">⏱️ Ad Creative Fatigue Calculator</h2>
            <p className="card-subtitle">Enforce ad refresh timelines before campaign profitability degrades.</p>
            
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">Current CTR (%)</label>
                <input 
                  type="number" step="0.01" className="form-input"
                  value={ctr} onChange={(e) => setCtr(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Frequency (Impression cap)</label>
                <input 
                  type="number" step="0.1" className="form-input"
                  value={frequency} onChange={(e) => setFrequency(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Days Running</label>
                <input 
                  type="number" className="form-input"
                  value={daysRunning} onChange={(e) => setDaysRunning(parseInt(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="flex-between" style={{ marginTop: "0.5rem" }}>
              <button type="button" className="btn btn-secondary" onClick={handleFatigueCheck}>
                Check Fatigue Levels
              </button>
              {fatigueResult && (
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", flex: 1, marginLeft: "1.5rem" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", marginBottom: "2px" }}>
                      <strong>FATIGUE INDEX</strong>
                      <span>{fatigueResult.fatigue_score_pct}%</span>
                    </div>
                    <div style={{ height: "6px", background: "var(--border)", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${fatigueResult.fatigue_score_pct}%`, background: fatigueResult.status === "FATIGUED" ? "var(--red)" : fatigueResult.status === "WARNING" ? "var(--amber)" : "var(--green)" }} />
                    </div>
                  </div>
                  <div style={{ maxWidth: "200px", fontSize: "0.725rem", color: "var(--text-muted)" }}>
                    <strong>Action:</strong> {fatigueResult.action}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
