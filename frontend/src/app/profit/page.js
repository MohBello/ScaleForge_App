"use client";

import { useState, useEffect } from "react";

export default function ProfitPage() {
  const [retailPrice, setRetailPrice] = useState(29.99);
  const [cogs, setCogs] = useState(8.00);
  const [shipping, setShipping] = useState(4.99);
  const [cpa, setCpa] = useState(15.00);

  // Simulation parameters
  const [simSpend, setSimSpend] = useState(100.0);
  
  // Dynamic metrics from API
  const [metrics, setMetrics] = useState({
    total_cog: 12.99,
    break_even_cpa: 17.00,
    gross_margin: 17.00,
    gross_margin_pct: 56.7,
    cpa_status: "HEALTHY",
    cpa_alert_message: "Margin is healthy. Scalable."
  });

  const [recommendations, setRecommendations] = useState({});

  useEffect(() => {
    fetchMetrics();
  }, [retailPrice, cogs, shipping, cpa]);

  async function fetchMetrics() {
    try {
      const res = await fetch(
        `http://localhost:8000/api/profit/calculate?retail_price=${retailPrice}&cost_of_goods=${cogs}&shipping_cost=${shipping}&cpa=${cpa}`
      );
      const data = await res.json();
      setMetrics(data);

      const recRes = await fetch(
        `http://localhost:8000/api/profit/recommend?cost_of_goods=${cogs}&shipping_cost=${shipping}`
      );
      const recData = await recRes.json();
      setRecommendations(recData);
    } catch (err) {
      // Fallback local calculations if API is offline
      const total_cog = cogs + shipping;
      const break_even_cpa = Math.max(0.0, retailPrice - total_cog);
      const gross_margin = retailPrice - total_cog;
      const gross_margin_pct = retailPrice > 0 ? (gross_margin / retailPrice) * 100 : 0.0;
      
      let cpa_status = "HEALTHY";
      let cpa_alert_message = "Margin is healthy. Scalable.";
      if (cpa > 0) {
        const ratio = cpa / break_even_cpa;
        if (ratio >= 1.0) {
          cpa_status = "CRITICAL";
          cpa_alert_message = `CRITICAL: Unprofitable. CPA ($${cpa.toFixed(2)}) exceeds break-even CPA ($${break_even_cpa.toFixed(2)}).`;
        } else if (ratio >= 0.85) {
          cpa_status = "CRITICAL";
          cpa_alert_message = `WARNING (CRITICAL): Margin compressed. CPA ($${cpa.toFixed(2)}) is ${(ratio*100).toFixed(0)}% of break-even CPA.`;
        } else if (ratio >= 0.70) {
          cpa_status = "WARNING";
          cpa_alert_message = `WARNING: CPA ($${cpa.toFixed(2)}) is approaching break-even CPA ($${break_even_cpa.toFixed(2)}). Adjust creatives.`;
        }
      }

      setMetrics({
        total_cog,
        break_even_cpa,
        gross_margin,
        gross_margin_pct,
        cpa_status,
        cpa_alert_message
      });

      // Mock recommendations
      setRecommendations({
        standard_3x: {
          strategy: "Standard 3x Markup (Balanced)",
          retail_price: Math.round(total_cog * 3.0) - 0.01,
          break_even_cpa: (Math.round(total_cog * 3.0) - 0.01) - total_cog,
          gross_margin: (Math.round(total_cog * 3.0) - 0.01) - total_cog,
          margin_pct: 66.7
        },
        premium_4x: {
          strategy: "Premium 4x Markup (Recommended for high perceived value)",
          retail_price: Math.round(total_cog * 4.0) - 0.01,
          break_even_cpa: (Math.round(total_cog * 4.0) - 0.01) - total_cog,
          gross_margin: (Math.round(total_cog * 4.0) - 0.01) - total_cog,
          margin_pct: 75.0
        },
        perceived_value_markup: {
          strategy: "Conservative 2.5x Markup (Volume Testing)",
          retail_price: Math.round(total_cog * 2.5) - 0.01,
          break_even_cpa: (Math.round(total_cog * 2.5) - 0.01) - total_cog,
          gross_margin: (Math.round(total_cog * 2.5) - 0.01) - total_cog,
          margin_pct: 60.0
        }
      });
    }
  }

  // Derived Simulation Metrics
  const simSales = cpa > 0 ? Math.floor(simSpend / cpa) : 0;
  const simRevenue = simSales * retailPrice;
  const simProductCosts = simSales * metrics.total_cog;
  const simNetProfit = simRevenue - simSpend - simProductCosts;
  const simMarginPct = simRevenue > 0 ? (simNetProfit / simRevenue) * 100 : 0.0;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profit Intelligence System</h1>
          <p className="page-subtitle">Calculate unit margins, break-even thresholds, and map ad spend scaling projections.</p>
        </div>
      </div>

      <div className="grid-2">
        {/* UNIT MARGIN CALCULATOR */}
        <div className="card">
          <h2 className="card-title">💵 Unit Margin & Break-even Calculator</h2>
          <p className="card-subtitle">Define price margins and identify the exact Customer Acquisition Cost (CPA) limit.</p>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">Retail Selling Price ($)</label>
                <input 
                  type="number" step="0.01" className="form-input"
                  value={retailPrice} onChange={(e) => setRetailPrice(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Product Cost of Goods ($)</label>
                <input 
                  type="number" step="0.01" className="form-input"
                  value={cogs} onChange={(e) => setCogs(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Supplier Shipping Cost ($)</label>
                <input 
                  type="number" step="0.01" className="form-input"
                  value={shipping} onChange={(e) => setShipping(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Actual Customer Acquisition Cost (CPA) ($)</label>
              <input 
                type="number" step="0.01" className="form-input"
                value={cpa} onChange={(e) => setCpa(parseFloat(e.target.value) || 0)}
                placeholder="Live CPA from ad manager"
              />
            </div>

            {/* MARGIN ALERTS */}
            <div 
              style={{ 
                padding: "1rem", 
                borderRadius: "var(--radius)",
                background: metrics.cpa_status === "CRITICAL" ? "var(--red-muted)" : metrics.cpa_status === "WARNING" ? "var(--amber-muted)" : "var(--green-muted)",
                border: "1px solid",
                borderColor: metrics.cpa_status === "CRITICAL" ? "rgba(239,68,68,0.2)" : metrics.cpa_status === "WARNING" ? "rgba(245,158,11,0.2)" : "rgba(34,197,94,0.2)",
                fontSize: "0.85rem",
                fontWeight: "600",
                color: metrics.cpa_status === "CRITICAL" ? "var(--red)" : metrics.cpa_status === "WARNING" ? "var(--amber)" : "var(--green)"
              }}
            >
              <strong>Status Alert:</strong> {metrics.cpa_alert_message}
            </div>

            {/* CALCULATED OUTPUTS */}
            <div className="grid-3" style={{ marginTop: "0.5rem" }}>
              <div style={{ padding: "0.75rem", background: "var(--border-subtle)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>TOTAL COGS</div>
                <div style={{ fontSize: "1.25rem", fontWeight: "700" }}>${metrics.total_cog.toFixed(2)}</div>
              </div>
              <div style={{ padding: "0.75rem", background: "var(--border-subtle)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>GROSS MARGIN</div>
                <div style={{ fontSize: "1.25rem", fontWeight: "700" }}>${metrics.gross_margin.toFixed(2)} ({metrics.gross_margin_pct}%)</div>
              </div>
              <div style={{ padding: "0.75rem", background: "var(--border-subtle)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>BREAK-EVEN CPA</div>
                <div style={{ fontSize: "1.25rem", fontWeight: "700", color: "var(--accent)" }}>${metrics.break_even_cpa.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* AD SPEND & PROFIT SIMULATOR */}
        <div className="card">
          <h2 className="card-title">📈 Net Profit Scaling Projections</h2>
          <p className="card-subtitle">Model profit outcomes as ad budgets scale, assuming current CPA and pricing holds.</p>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="form-group">
              <label className="form-label">Projected Daily Ad Spend ($): {simSpend}</label>
              <input 
                type="range" min="10" max="1000" step="10" className="form-input"
                value={simSpend} onChange={(e) => setSimSpend(parseInt(e.target.value))}
              />
            </div>

            <div className="grid-2">
              <div style={{ padding: "1rem", background: "var(--border-subtle)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>PROJECTED DAILY SALES</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>{simSales} orders</div>
              </div>
              <div style={{ padding: "1rem", background: "var(--border-subtle)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>PROJECTED REVENUE</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>${simRevenue.toFixed(2)}</div>
              </div>
              <div style={{ padding: "1rem", background: "var(--border-subtle)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div style={{ fontSize: "0.725rem", color: "var(--text-muted)" }}>PRODUCT SOURCING FEES</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "700" }}>${simProductCosts.toFixed(2)}</div>
              </div>
              <div style={{ 
                padding: "1rem", 
                background: simNetProfit >= 0 ? "var(--green-muted)" : "var(--red-muted)", 
                borderRadius: "var(--radius)", 
                border: "1px solid",
                borderColor: simNetProfit >= 0 ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)"
              }}>
                <div style={{ fontSize: "0.725rem", color: simNetProfit >= 0 ? "var(--green)" : "var(--red)" }}>
                  PROJECTED DAILY NET PROFIT
                </div>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: simNetProfit >= 0 ? "var(--green)" : "var(--red)" }}>
                  ${simNetProfit.toFixed(2)} ({simMarginPct.toFixed(1)}%)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DYNAMIC PRICING STRATEGIES PANEL */}
      <div className="card">
        <h2 className="card-title">💡 Dynamic Pricing Advisor</h2>
        <p className="card-subtitle">Recommended retail prices built on standard markups in dropshipping commerce.</p>
        
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Strategy Name</th>
                <th>Suggested Retail Price</th>
                <th>Estimated COGS + Ship</th>
                <th>Gross Margin ($)</th>
                <th>Gross Margin (%)</th>
                <th>Target Max CPA</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(recommendations).map((key) => {
                const rec = recommendations[key];
                return (
                  <tr key={key}>
                    <td style={{ fontWeight: "600" }}>{rec.strategy}</td>
                    <td style={{ color: "var(--green)", fontWeight: "700" }}>${rec.retail_price.toFixed(2)}</td>
                    <td>${metrics.total_cog.toFixed(2)}</td>
                    <td>${rec.gross_margin.toFixed(2)}</td>
                    <td>{rec.margin_pct}%</td>
                    <td style={{ color: "var(--accent)", fontWeight: "600" }}>${(rec.break_even_cpa * 0.70).toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
