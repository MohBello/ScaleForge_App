"use client";

import { useState, useEffect } from "react";

export default function ScalingPage() {
  const [products, setProducts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Campaign Form
  const [newCampaign, setNewCampaign] = useState({
    product_id: "",
    name: "",
    budget: 30.00,
    spend: 0.00,
    sales: 0,
    revenue: 0.00,
    ctr: 1.6,
    clicks: 0
  });

  // Selected Campaign Evaluation Result Cache
  const [evaluations, setEvaluations] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const prodRes = await fetch("http://localhost:8000/api/products");
      const prodData = await prodRes.json();
      setProducts(prodData);
      if (prodData.length > 0) {
        setNewCampaign(prev => ({ ...prev, product_id: prodData[0].id.toString() }));
      }

      const campRes = await fetch("http://localhost:8000/api/campaigns");
      const campData = await campRes.json();
      setCampaigns(campData);
    } catch (err) {
      console.log("Backend offline, running in mock simulation mode");
      // Fallback Mock Data
      const mockProds = [
        { id: 10, name: "Portable Neck Cooling Fan", retail_price: 34.99, cost_of_goods: 9.50, shipping_cost: 4.99 },
        { id: 11, name: "Ultra-Sonic Facial Scrubber", retail_price: 29.99, cost_of_goods: 7.50, shipping_cost: 4.99 }
      ];
      setProducts(mockProds);
      setNewCampaign(prev => ({ ...prev, product_id: "10" }));
      
      setCampaigns([
        { id: 101, product_id: 10, name: "Neck Fan - US Broad Interest", budget: 30.00, spend: 28.50, sales: 3, revenue: 104.97, ctr: 1.8, cpa: 9.50, clicks: 120, status: "ACTIVE", created_at: new Date().toISOString() },
        { id: 102, product_id: 11, name: "Scrubber - UK Lookalike 1%", budget: 40.00, spend: 36.00, sales: 0, revenue: 0.00, ctr: 0.85, cpa: 0.00, clicks: 45, status: "ACTIVE", created_at: new Date().toISOString() },
        { id: 103, product_id: 10, name: "Neck Fan - Retargeting Hooks", budget: 20.00, spend: 18.00, sales: 1, revenue: 34.99, ctr: 2.1, cpa: 18.00, clicks: 75, status: "ACTIVE", created_at: new Date().toISOString() }
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleLaunchCampaign(e) {
    e.preventDefault();
    if (!newCampaign.product_id || !newCampaign.name) return;
    
    const payload = {
      product_id: parseInt(newCampaign.product_id),
      name: newCampaign.name,
      budget: parseFloat(newCampaign.budget),
      spend: parseFloat(newCampaign.spend),
      sales: parseInt(newCampaign.sales),
      revenue: parseFloat(newCampaign.revenue),
      ctr: parseFloat(newCampaign.ctr),
      clicks: parseInt(newCampaign.clicks),
      status: "ACTIVE"
    };

    try {
      const res = await fetch("http://localhost:8000/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setCampaigns([...campaigns, data]);
      setNewCampaign({
        product_id: products[0]?.id.toString() || "",
        name: "",
        budget: 30.00,
        spend: 0.00,
        sales: 0,
        revenue: 0.00,
        ctr: 1.6,
        clicks: 0
      });
      alert("Ad Campaign tracked successfully.");
    } catch (err) {
      alert("Demo Mode: Campaign launched locally.");
      const mockId = campaigns.length + 104;
      const demoCamp = {
        id: mockId,
        ...payload,
        cpa: payload.sales > 0 ? payload.spend / payload.sales : 0.0,
        created_at: new Date().toISOString()
      };
      setCampaigns([...campaigns, demoCamp]);
    }
  }

  async function handleUpdateMetrics(id, field, value) {
    setCampaigns(campaigns.map(c => {
      if (c.id === id) {
        const updated = { ...c, [field]: value };
        if (updated.sales > 0) {
          updated.cpa = updated.spend / updated.sales;
        } else {
          updated.cpa = 0.0;
        }
        return updated;
      }
      return c;
    }));
  }

  async function handleSaveMetrics(c) {
    try {
      await fetch(`http://localhost:8000/api/campaigns/${c.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spend: parseFloat(c.spend),
          sales: parseInt(c.sales),
          revenue: parseFloat(c.revenue),
          ctr: parseFloat(c.ctr),
          clicks: parseInt(c.clicks)
        })
      });
      alert("Metrics saved successfully.");
    } catch (err) {
      console.log("Updated locally (demo mode)");
    }
  }

  async function handleEvaluate(id) {
    const targetCamp = campaigns.find(c => c.id === id);
    if (!targetCamp) return;

    try {
      const res = await fetch(`http://localhost:8000/api/campaigns/${id}/evaluate`, {
        method: "POST"
      });
      const data = await res.json();
      
      setEvaluations(prev => ({ ...prev, [id]: data }));
      
      // Update local campaign list status
      if (data.recommendation === "KILL") {
        setCampaigns(campaigns.map(c => c.id === id ? { ...c, status: "PAUSED" } : c));
      } else if (data.recommendation === "SCALE") {
        // Parse mock budget changes
        const nextB = Math.round(targetCamp.budget * (targetCamp.cpa <= 10 ? 1.35 : 1.20));
        setCampaigns(campaigns.map(c => c.id === id ? { ...c, budget: nextB } : c));
      }
    } catch (err) {
      // Local evaluation logic fallback
      const prod = products.find(p => p.id === targetCamp.product_id);
      const breakEven = prod ? prod.retail_price - (prod.cost_of_goods + prod.shipping_cost) : 20.00;
      
      let recommendation = "OPTIMIZE";
      let reason = "Campaign metrics are moderate. Monitor budget until spend threshold reached.";
      let nextBudget = targetCamp.budget;

      if (targetCamp.spend >= 30 && targetCamp.sales === 0) {
        recommendation = "KILL";
        reason = `No sales recorded after spending $${targetCamp.spend.toFixed(2)} (Spend threshold: $30 limit).`;
        nextBudget = 0.0;
      } else if (targetCamp.ctr < 1.0 && targetCamp.spend >= 15) {
        recommendation = "KILL";
        reason = `CTR (${targetCamp.ctr.toFixed(2)}%) is below standard 1.5% benchmark. Creative has fatigued or failed.`;
        nextBudget = 0.0;
      } else if (targetCamp.sales >= 3 && targetCamp.cpa <= breakEven * 0.75) {
        recommendation = "SCALE";
        nextBudget = Math.round(targetCamp.budget * 1.35);
        reason = `CPA ($${targetCamp.cpa.toFixed(2)}) is highly profitable (Break-even: $${breakEven.toFixed(2)}). Scale budget +35%.`;
      } else if (targetCamp.sales >= 2 && targetCamp.cpa <= breakEven * 0.90) {
        recommendation = "SCALE";
        nextBudget = Math.round(targetCamp.budget * 1.20);
        reason = `CPA ($${targetCamp.cpa.toFixed(2)}) is profitable. Scale budget +20%.`;
      }

      const evalData = {
        recommendation,
        reason,
        metrics_snapshot: targetCamp
      };
      
      setEvaluations(prev => ({ ...prev, [id]: evalData }));
      
      if (recommendation === "KILL") {
        setCampaigns(campaigns.map(c => c.id === id ? { ...c, status: "PAUSED" } : c));
      } else if (recommendation === "SCALE") {
        setCampaigns(campaigns.map(c => c.id === id ? { ...c, budget: nextBudget } : c));
      }
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Algorithmic Scaling & Decision Engine</h1>
          <p className="page-subtitle">Input active ad campaign metrics. Let rules decide: KILL, OPTIMIZE, or SCALE.</p>
        </div>
      </div>

      <div className="workspace-grid">
        {/* ADD NEW TRACKED CAMPAIGN */}
        <div className="card" style={{ height: "fit-content" }}>
          <h2 className="card-title">🚀 Track Ad Campaign</h2>
          <p className="card-subtitle">Connect daily ad metrics to ScaleForge monitoring dashboard.</p>
          
          <form onSubmit={handleLaunchCampaign} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Associated Product</label>
              <select 
                className="form-select"
                value={newCampaign.product_id}
                onChange={(e) => setNewCampaign({ ...newCampaign, product_id: e.target.value })}
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Ad Set / Campaign Name</label>
              <input 
                type="text" className="form-input" required 
                placeholder="e.g. Neck Fan - US - Broad Lookalikes"
                value={newCampaign.name}
                onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Daily Budget ($)</label>
                <input 
                  type="number" step="0.01" className="form-input" required
                  value={newCampaign.budget}
                  onChange={(e) => setNewCampaign({ ...newCampaign, budget: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">CTR (%)</label>
                <input 
                  type="number" step="0.01" className="form-input" required
                  value={newCampaign.ctr}
                  onChange={(e) => setNewCampaign({ ...newCampaign, ctr: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={products.length === 0}>
              Track Ad Set
            </button>
          </form>
        </div>

        {/* DECISION CENTER */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div className="card">
            <h2 className="card-title">🤖 Ad Campaign Optimizer</h2>
            <p className="card-subtitle">Edit spend/conversions, save, and trigger algorithmic evaluation commands.</p>
            
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Campaign Name</th>
                    <th>Daily Budget</th>
                    <th>Spend ($)</th>
                    <th>CTR (%)</th>
                    <th>Sales</th>
                    <th>CPA ($)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map(c => {
                    const hasEval = evaluations[c.id];
                    return (
                      <tr key={c.id}>
                        <td style={{ fontWeight: "600" }}>{c.name}</td>
                        <td>
                          <span style={{ fontSize: "0.85rem", fontWeight: "700" }}>${c.budget.toFixed(2)}</span>
                        </td>
                        <td>
                          <input 
                            type="number" className="form-input" 
                            style={{ width: "70px", padding: "4px", fontSize: "0.85rem" }}
                            value={c.spend} 
                            onChange={(e) => handleUpdateMetrics(c.id, "spend", parseFloat(e.target.value) || 0)}
                          />
                        </td>
                        <td>
                          <input 
                            type="number" step="0.1" className="form-input" 
                            style={{ width: "60px", padding: "4px", fontSize: "0.85rem" }}
                            value={c.ctr} 
                            onChange={(e) => handleUpdateMetrics(c.id, "ctr", parseFloat(e.target.value) || 0)}
                          />
                        </td>
                        <td>
                          <input 
                            type="number" className="form-input" 
                            style={{ width: "55px", padding: "4px", fontSize: "0.85rem" }}
                            value={c.sales} 
                            onChange={(e) => handleUpdateMetrics(c.id, "sales", parseInt(e.target.value) || 0)}
                          />
                        </td>
                        <td style={{ fontWeight: "600", color: c.cpa > 0 ? "var(--text)" : "var(--text-muted)" }}>
                          ${c.cpa ? c.cpa.toFixed(2) : "0.00"}
                        </td>
                        <td>
                          <span className={`badge ${c.status === "ACTIVE" ? "badge-blue" : "badge-zinc"}`}>
                            {c.status}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "4px" }}>
                            <button className="btn btn-secondary" style={{ fontSize: "0.75rem", padding: "4px 8px" }} onClick={() => handleSaveMetrics(c)}>
                              Save
                            </button>
                            <button className="btn btn-primary" style={{ fontSize: "0.75rem", padding: "4px 8px" }} onClick={() => handleEvaluate(c.id)} disabled={c.status === "PAUSED"}>
                              Evaluate
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* EVALUATION RESULTS BANNER */}
          {Object.keys(evaluations).map(campId => {
            const ev = evaluations[campId];
            const camp = campaigns.find(c => c.id === parseInt(campId));
            if (!camp) return null;
            return (
              <div 
                key={campId}
                className="card"
                style={{
                  border: "1px solid",
                  background: ev.recommendation === "SCALE" ? "var(--green-muted)" : ev.recommendation === "KILL" ? "var(--red-muted)" : "var(--amber-muted)",
                  borderColor: ev.recommendation === "SCALE" ? "rgba(34, 197, 94, 0.2)" : ev.recommendation === "KILL" ? "rgba(239, 68, 68, 0.2)" : "rgba(245, 158, 11, 0.2)"
                }}
              >
                <div className="flex-between">
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ fontSize: "1.25rem" }}>{ev.recommendation === "SCALE" ? "🏆" : ev.recommendation === "KILL" ? "🛑" : "⚙️"}</span>
                    <strong style={{ fontSize: "0.95rem" }}>Scaling Engine Recommendation: {camp.name}</strong>
                  </div>
                  <span className={`badge ${ev.recommendation === "SCALE" ? "badge-green" : ev.recommendation === "KILL" ? "badge-red" : "badge-amber"}`}>
                    {ev.recommendation}
                  </span>
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--text)", lineHeight: "1.4" }}>
                  <strong>Decision Rationale:</strong> {ev.reason}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
