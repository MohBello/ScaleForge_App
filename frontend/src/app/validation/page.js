"use client";

import { useState, useEffect } from "react";

export default function ValidationPage() {
  // Discovery States
  const [keyword, setKeyword] = useState("");
  const [niche, setNiche] = useState("All");
  const [discoveredProducts, setDiscoveredProducts] = useState([]);
  const [searching, setSearching] = useState(false);

  // Validation Board States
  const [validatingList, setValidatingList] = useState([]);
  const [selectedValidation, setSelectedValidation] = useState(null);

  // New Custom Product Form States
  const [newProduct, setNewProduct] = useState({
    name: "",
    niche: "Beauty",
    description: "",
    retail_price: 29.99,
    cost_of_goods: 8.00,
    shipping_cost: 4.99,
    virality_score: 8,
    problem_score: 8,
    margin_score: 8,
    competition_score: 7
  });

  const [wpsPreview, setWpsPreview] = useState(79.0);

  // Calculate WPS preview locally when sliders change
  useEffect(() => {
    const wps = (newProduct.virality_score * 3.0) + 
                (newProduct.problem_score * 3.0) + 
                (newProduct.margin_score * 2.0) + 
                (newProduct.competition_score * 2.0);
    setWpsPreview(wps);
  }, [newProduct.virality_score, newProduct.problem_score, newProduct.margin_score, newProduct.competition_score]);

  // Load validating products on mount
  useEffect(() => {
    loadValidations();
    handleSearch();
  }, []);

  async function loadValidations() {
    try {
      const res = await fetch("http://localhost:8000/api/validations");
      const data = await res.json();
      setValidatingList(data);
      if (data.length > 0) {
        setSelectedValidation(data[0]);
      }
    } catch (err) {
      console.log("Backend offline, loading mock validations");
      // Fallback Mock Validation
      const mockVal = {
        id: 1,
        product_id: 10,
        status: "PENDING",
        wps_score: 84.0,
        virality_score: 8.5,
        problem_score: 9.0,
        margin_score: 8.0,
        competition_score: 8.0,
        validation_start_time: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
        checklist_progress: {
          day1_lander: true,
          day1_creatives: true,
          day2_launch_ads: true,
          day2_spend_first_10: false,
          day3_analyze_kpis: false,
          day3_kill_or_scale: false
        },
        product: {
          id: 10,
          name: "Portable Neck Cooling Fan",
          niche: "Tech & Gadgets",
          description: "Hands-free leafless neckband fan with rechargeable battery.",
          retail_price: 34.99,
          cost_of_goods: 9.50,
          shipping_cost: 4.99
        }
      };
      setValidatingList([mockVal]);
      setSelectedValidation(mockVal);
    }
  }

  async function handleSearch() {
    setSearching(true);
    try {
      const res = await fetch(`http://localhost:8000/api/products/discover?keyword=${keyword}&niche=${niche}`);
      const data = await res.json();
      setDiscoveredProducts(data);
    } catch (err) {
      // Mock search results fallback
      const mockDiscover = [
        { name: "Ultra-Sonic Facial Scrubber", desc: "Removes blackheads and dead skin via ultrasonic micro-vibrations.", virality: 8.5, problem: 9.0, margin: 7.5, competition: 6.0, wps: 79.5, niche: "Beauty", retail_price_est: 29.99, cog_est: 7.50, shipping_est: 4.99 },
        { name: "Ice-Globe Massager Roller", desc: "Facial cooling globes that reduce puffiness and stimulate blood circulation.", virality: 9.2, problem: 6.5, margin: 8.0, competition: 5.0, wps: 73.1, niche: "Beauty", retail_price_est: 24.99, cog_est: 5.00, shipping_est: 4.99 },
        { name: "Laser-Chasing Auto Cat Toy", desc: "Interactive automatic laser light toy for kittens with schedules.", virality: 8.7, problem: 7.5, margin: 8.0, competition: 5.8, wps: 76.2, niche: "Pets", retail_price_est: 19.99, cog_est: 4.20, shipping_est: 4.99 }
      ];
      setDiscoveredProducts(mockDiscover.filter(p => niche === "All" || p.niche === niche));
    } finally {
      setSearching(false);
    }
  }

  async function handleSelectDiscovered(p) {
    setNewProduct({
      name: p.name,
      niche: p.niche,
      description: p.desc,
      retail_price: p.retail_price_est,
      cost_of_goods: p.cog_est,
      shipping_cost: p.shipping_est,
      virality_score: Math.round(p.virality),
      problem_score: Math.round(p.problem),
      margin_score: Math.round(p.margin),
      competition_score: Math.round(p.competition)
    });
  }

  async function handleLaunchValidation(e) {
    e.preventDefault();
    try {
      // 1. Create product first
      const prodRes = await fetch("http://localhost:8000/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProduct.name,
          niche: newProduct.niche,
          description: newProduct.description,
          retail_price: newProduct.retail_price,
          cost_of_goods: newProduct.cost_of_goods,
          shipping_cost: newProduct.shipping_cost,
          status: "VALIDATING"
        })
      });
      const createdProd = await prodRes.json();

      // 2. Create validation entry
      const valRes = await fetch("http://localhost:8000/api/validations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: createdProd.id,
          virality_score: newProduct.virality_score,
          problem_score: newProduct.problem_score,
          margin_score: newProduct.margin_score,
          competition_score: newProduct.competition_score
        })
      });
      
      await loadValidations();
      alert("Product added to 48-72h Validation Board successfully!");
    } catch (err) {
      alert("Demo Mode: Validation started locally! (API not active)");
      const demoValId = validatingList.length + 1;
      const demoVal = {
        id: demoValId,
        product_id: demoValId * 10,
        status: "PENDING",
        wps_score: wpsPreview,
        virality_score: newProduct.virality_score,
        problem_score: newProduct.problem_score,
        margin_score: newProduct.margin_score,
        competition_score: newProduct.competition_score,
        validation_start_time: new Date().toISOString(),
        checklist_progress: {
          day1_lander: false,
          day1_creatives: false,
          day2_launch_ads: false,
          day2_spend_first_10: false,
          day3_analyze_kpis: false,
          day3_kill_or_scale: false
        },
        product: {
          id: demoValId * 10,
          name: newProduct.name,
          niche: newProduct.niche,
          description: newProduct.description,
          retail_price: newProduct.retail_price,
          cost_of_goods: newProduct.cost_of_goods,
          shipping_cost: newProduct.shipping_cost
        }
      };
      setValidatingList([demoVal, ...validatingList]);
      setSelectedValidation(demoVal);
    }
  }

  async function handleChecklistChange(key, value) {
    if (!selectedValidation) return;
    
    const updatedChecklist = { ...selectedValidation.checklist_progress, [key]: value };
    
    // Update local state first
    const updatedVal = { ...selectedValidation, checklist_progress: updatedChecklist };
    setSelectedValidation(updatedVal);
    setValidatingList(validatingList.map(v => v.id === selectedValidation.id ? updatedVal : v));

    try {
      await fetch(`http://localhost:8000/api/validations/${selectedValidation.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checklist_progress: { [key]: value }
        })
      });
    } catch (err) {
      console.log("Checklist updated locally (demo mode)");
    }
  }

  async function handleFinalDecision(statusValue) {
    if (!selectedValidation) return;
    
    const updatedVal = { ...selectedValidation, status: statusValue };
    setSelectedValidation(updatedVal);
    
    // Remove from validating board
    setValidatingList(validatingList.filter(v => v.id !== selectedValidation.id));
    if (validatingList.length > 1) {
      setSelectedValidation(validatingList.filter(v => v.id !== selectedValidation.id)[0]);
    } else {
      setSelectedValidation(null);
    }

    try {
      await fetch(`http://localhost:8000/api/validations/${selectedValidation.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: statusValue
        })
      });
    } catch (err) {
      alert(`Demo Mode: Product marked as ${statusValue}!`);
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Discovery & Strict Validation</h1>
          <p className="page-subtitle">Test and launch winning items within a strict 48–72 hour framework.</p>
        </div>
      </div>

      <div className="grid-2">
        {/* DISCOVERY SEARCH FEED */}
        <div className="card" style={{ flex: 1 }}>
          <h2 className="card-title">🔍 Viral Product Scraper</h2>
          <p className="card-subtitle">Scrapes TikTok Ad metrics & FB Ad library for emerging opportunities.</p>
          
          <div className="flex-row" style={{ gap: "0.5rem" }}>
            <input 
              type="text" 
              placeholder="Enter product keywords..." 
              className="form-input" 
              style={{ flex: 1 }}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <select 
              className="form-select"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
            >
              <option value="All">All Niches</option>
              <option value="Beauty">Beauty</option>
              <option value="Home & Kitchen">Home & Kitchen</option>
              <option value="Tech & Gadgets">Tech & Gadgets</option>
              <option value="Pets">Pets</option>
            </select>
            <button className="btn btn-primary" onClick={handleSearch} disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxHeight: "400px", overflowY: "auto" }}>
            {discoveredProducts.length === 0 ? (
              <div style={{ color: "var(--text-muted)", fontSize: "0.85rem", textAlign: "center", padding: "2rem" }}>
                No trending products found. Try adjusting filters.
              </div>
            ) : (
              discoveredProducts.map((p, idx) => (
                <div 
                  key={idx} 
                  style={{ 
                    padding: "1rem", 
                    background: "var(--border-subtle)", 
                    border: "1px solid var(--border)", 
                    borderRadius: "var(--radius)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>{p.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: "0.25rem 0" }}>{p.desc}</div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <span className="badge badge-zinc">{p.niche}</span>
                      <span className="badge badge-blue">WPS: {p.wps}%</span>
                    </div>
                  </div>
                  <button className="btn btn-secondary" style={{ fontSize: "0.75rem", padding: "0.4rem 0.6rem" }} onClick={() => handleSelectDiscovered(p)}>
                    Select
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* WPS CALCULATOR FORM */}
        <div className="card">
          <h2 className="card-title">⚖️ Winning Probability Score Calculator</h2>
          <p className="card-subtitle">Run strict margin & virality evaluation before allocating ad budget.</p>
          
          <form onSubmit={handleLaunchValidation} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Product Name</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                placeholder="e.g. Ultrasonic Facial Scrubber"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              />
            </div>
            
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">Retail Price ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="form-input" 
                  required
                  value={newProduct.retail_price}
                  onChange={(e) => setNewProduct({ ...newProduct, retail_price: parseFloat(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">COGS ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="form-input" 
                  required
                  value={newProduct.cost_of_goods}
                  onChange={(e) => setNewProduct({ ...newProduct, cost_of_goods: parseFloat(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Shipping Cost ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="form-input" 
                  required
                  value={newProduct.shipping_cost}
                  onChange={(e) => setNewProduct({ ...newProduct, shipping_cost: parseFloat(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Virality Potential (1-10): {newProduct.virality_score}</label>
                <input 
                  type="range" min="1" max="10" 
                  className="form-input" 
                  value={newProduct.virality_score}
                  onChange={(e) => setNewProduct({ ...newProduct, virality_score: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Problem-Solving Power (1-10): {newProduct.problem_score}</label>
                <input 
                  type="range" min="1" max="10" 
                  className="form-input" 
                  value={newProduct.problem_score}
                  onChange={(e) => setNewProduct({ ...newProduct, problem_score: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Margin Strength (1-10): {newProduct.margin_score}</label>
                <input 
                  type="range" min="1" max="10" 
                  className="form-input" 
                  value={newProduct.margin_score}
                  onChange={(e) => setNewProduct({ ...newProduct, margin_score: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Competition Level (1-10): {newProduct.competition_score}</label>
                <input 
                  type="range" min="1" max="10" 
                  className="form-input" 
                  value={newProduct.competition_score}
                  onChange={(e) => setNewProduct({ ...newProduct, competition_score: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--border-subtle)", padding: "1rem", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "600" }}>WPS PREVIEW</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: wpsPreview >= 75 ? "var(--green)" : wpsPreview >= 50 ? "var(--amber)" : "var(--red)" }}>
                  {wpsPreview}%
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Launch 72h Validation
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* VALIDATING PRODUCTS BOARD (48-72h Tracker) */}
      <div className="card">
        <h2 className="card-title">⚖️ 48–72h Active Validation Board</h2>
        <p className="card-subtitle">Run strict checkmarks daily. Unemotional execution: Kill quickly or Scale winning metrics.</p>
        
        {validatingList.length === 0 ? (
          <div style={{ color: "var(--text-muted)", fontSize: "0.85rem", textAlign: "center", padding: "3rem" }}>
            No products currently in validation. Discovered products will appear here.
          </div>
        ) : (
          <div className="workspace-grid">
            {/* LEFT LIST */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {validatingList.map(v => (
                <div 
                  key={v.id}
                  className={`checklist-item ${selectedValidation?.id === v.id ? "active" : ""}`}
                  style={{ 
                    border: selectedValidation?.id === v.id ? "1px solid var(--accent)" : "1px solid var(--border)",
                    background: selectedValidation?.id === v.id ? "rgba(37, 99, 235, 0.05)" : "var(--card)"
                  }}
                  onClick={() => setSelectedValidation(v)}
                >
                  <div style={{ width: "100%" }}>
                    <div style={{ fontWeight: "600", fontSize: "0.85rem" }}>{v.product.name}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.25rem" }}>
                      <span className="badge badge-blue" style={{ fontSize: "0.65rem" }}>WPS: {v.wps_score}%</span>
                      <span style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>
                        {Math.round((Date.now() - new Date(v.validation_start_time).getTime()) / (1000 * 60 * 60))}h elapsed
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* RIGHT DETAILS BOARD */}
            {selectedValidation && (
              <div style={{ padding: "1.25rem", background: "var(--border-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div className="flex-between">
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: "700" }}>{selectedValidation.product.name}</h3>
                    <span className="badge badge-zinc" style={{ marginTop: "0.25rem" }}>{selectedValidation.product.niche}</span>
                  </div>
                  <div className="flex-row">
                    <button className="btn btn-danger" style={{ fontSize: "0.775rem" }} onClick={() => handleFinalDecision("KILLED")}>
                      Kill Product 🛑
                    </button>
                    <button className="btn btn-primary" style={{ fontSize: "0.775rem", background: "var(--green)" }} onClick={() => handleFinalDecision("VALIDATED")}>
                      Mark as Winner 🏆
                    </button>
                  </div>
                </div>

                <div className="grid-3" style={{ fontSize: "0.8rem", padding: "0.75rem", background: "var(--card)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                  <div><strong>Retail Price:</strong> ${selectedValidation.product.retail_price.toFixed(2)}</div>
                  <div><strong>COGS + Ship:</strong> ${(selectedValidation.product.cost_of_goods + selectedValidation.product.shipping_cost).toFixed(2)}</div>
                  <div><strong>Break-even CPA:</strong> ${(selectedValidation.product.retail_price - (selectedValidation.product.cost_of_goods + selectedValidation.product.shipping_cost)).toFixed(2)}</div>
                </div>

                <div>
                  <h4 style={{ fontSize: "0.85rem", fontWeight: "600", marginBottom: "0.75rem", color: "var(--text-muted)" }}>STRICT TESTING TIMELINE CHECKLIST</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    
                    <label className="checklist-item">
                      <input 
                        type="checkbox" 
                        className="checklist-checkbox" 
                        checked={selectedValidation.checklist_progress.day1_lander}
                        onChange={(e) => handleChecklistChange("day1_lander", e.target.checked)}
                      />
                      <div>
                        <strong style={{ display: "block" }}>Day 1: Build Branded Landing Page</strong>
                        <span style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>Write problem-benefit copy and embed psychological urgency timers.</span>
                      </div>
                    </label>

                    <label className="checklist-item">
                      <input 
                        type="checkbox" 
                        className="checklist-checkbox" 
                        checked={selectedValidation.checklist_progress.day1_creatives}
                        onChange={(e) => handleChecklistChange("day1_creatives", e.target.checked)}
                      />
                      <div>
                        <strong style={{ display: "block" }}>Day 1: Script & Edit 3 Creative Angles</strong>
                        <span style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>Generate Pain Point, Desire, and Curiosity hooks.</span>
                      </div>
                    </label>

                    <label className="checklist-item">
                      <input 
                        type="checkbox" 
                        className="checklist-checkbox" 
                        checked={selectedValidation.checklist_progress.day2_launch_ads}
                        onChange={(e) => handleChecklistChange("day2_launch_ads", e.target.checked)}
                      />
                      <div>
                        <strong style={{ display: "block" }}>Day 2: Launch Testing Ad Sets</strong>
                        <span style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>Configure broad audience parameters. Launch with $20-$40 daily budget.</span>
                      </div>
                    </label>

                    <label className="checklist-item">
                      <input 
                        type="checkbox" 
                        className="checklist-checkbox" 
                        checked={selectedValidation.checklist_progress.day2_spend_first_10}
                        onChange={(e) => handleChecklistChange("day2_spend_first_10", e.target.checked)}
                      />
                      <div>
                        <strong style={{ display: "block" }}>Day 2: Spend Limit Watch (First $10)</strong>
                        <span style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>Ensure CPC is within range ($0.30 - $0.80). Check link routing.</span>
                      </div>
                    </label>

                    <label className="checklist-item">
                      <input 
                        type="checkbox" 
                        className="checklist-checkbox" 
                        checked={selectedValidation.checklist_progress.day3_analyze_kpis}
                        onChange={(e) => handleChecklistChange("day3_analyze_kpis", e.target.checked)}
                      />
                      <div>
                        <strong style={{ display: "block" }}>Day 3: Check CTR and CPC KPIs</strong>
                        <span style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>Evaluate ad fatigue. Kill ad sets displaying CTR below 1.2%.</span>
                      </div>
                    </label>

                    <label className="checklist-item">
                      <input 
                        type="checkbox" 
                        className="checklist-checkbox" 
                        checked={selectedValidation.checklist_progress.day3_kill_or_scale}
                        onChange={(e) => handleChecklistChange("day3_kill_or_scale", e.target.checked)}
                      />
                      <div>
                        <strong style={{ display: "block" }}>Day 3: Strict Decision (Kill or Scale)</strong>
                        <span style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>Did the product secure sales under break-even CPA? No sales after $30 spend = KILL.</span>
                      </div>
                    </label>

                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
