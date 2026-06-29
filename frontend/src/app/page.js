"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Dashboard() {
  const [stats, setStats] = useState({
    discovered: 0,
    validating: 0,
    winning: 0,
    activeCampaigns: 0
  });
  const [decisions, setDecisions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const prodRes = await fetch("http://localhost:8000/api/products");
        const products = await prodRes.json();
        
        const campRes = await fetch("http://localhost:8000/api/campaigns");
        const campaigns = await campRes.json();
        
        const decRes = await fetch("http://localhost:8000/api/decisions");
        const decisionLogs = await decRes.json();

        // Calculate stats
        const discovered = products.length;
        const validating = products.filter(p => p.status === "VALIDATING").length;
        const winning = products.filter(p => p.status === "VALIDATED").length;
        const activeCampaigns = campaigns.filter(c => c.status === "ACTIVE").length;

        setStats({ discovered, validating, winning, activeCampaigns });
        setDecisions(decisionLogs.slice(-5).reverse()); // last 5 decisions

        // Generate dynamic risk alerts based on campaigns
        const riskAlerts = [];
        campaigns.forEach(c => {
          if (c.status === "ACTIVE" && c.cpa > 0) {
            // Find product to get break_even
            const prod = products.find(p => p.id === c.product_id);
            if (prod) {
              const breakEven = prod.retail_price - (prod.cost_of_goods + prod.shipping_cost);
              if (c.cpa >= breakEven) {
                riskAlerts.push({
                  id: `cpa-${c.id}`,
                  level: "CRITICAL",
                  message: `Campaign '${c.name}' has CPA ($${c.cpa.toFixed(2)}) exceeding Break-even ($${breakEven.toFixed(2)}).`,
                  action: "SCALEFORGE Engine recommends KILLing campaign immediately."
                });
              } else if (c.cpa >= breakEven * 0.75) {
                riskAlerts.push({
                  id: `cpa-${c.id}`,
                  level: "WARNING",
                  message: `Campaign '${c.name}' CPA ($${c.cpa.toFixed(2)}) is approaching Break-even limit.`,
                  action: "Plan creative refresh or landing page copy changes."
                });
              }
            }
          }
        });
        
        if (riskAlerts.length === 0) {
          riskAlerts.push({
            id: "system-healthy",
            level: "HEALTHY",
            message: "All ad accounts and fulfillment parameters are stable.",
            action: "System operating at maximum margin efficiency."
          });
        }
        setAlerts(riskAlerts);
      } catch (err) {
        console.log("Backend not running yet, using high-fidelity mock data");
        // FALLBACK MOCK DATA FOR DEMO/PREVIEW
        setStats({
          discovered: 12,
          validating: 4,
          winning: 2,
          activeCampaigns: 3
        });
        setDecisions([
          {
            id: 1,
            campaign_id: 101,
            recommendation: "SCALE",
            reason: "CPA ($12.50) is well below Break-even CPA ($28.00) with 6 sales. Scaling budget +35%.",
            executed_at: new Date().toISOString()
          },
          {
            id: 2,
            campaign_id: 102,
            recommendation: "KILL",
            reason: "No sales after spending $35.00 (Spend threshold: $30.00 limit reached).",
            executed_at: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
          },
          {
            id: 3,
            campaign_id: 103,
            recommendation: "OPTIMIZE",
            reason: "High CTR (2.8%) but 0 sales. Direct traffic is strong. Inspect Checkout flow.",
            executed_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
          }
        ]);
        setAlerts([
          {
            id: "alert-1",
            level: "CRITICAL",
            message: "Campaign 'Facial Scrubber - US Broad' has CPA ($29.50) exceeding Break-even ($25.00).",
            action: "SCALEFORGE Engine recommends KILLing campaign immediately."
          },
          {
            id: "alert-2",
            level: "WARNING",
            message: "Ad Creative 'Hook 1 - Ice Roller' frequency is 2.8 with CTR declining to 0.95%.",
            action: "Ad Creative Fatigue detected. Upload 3 new hooks to restore CTR."
          }
        ]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">ScaleForge Command Dashboard</h1>
          <p className="page-subtitle">Real-time dropshipping optimization & profit intelligence center.</p>
        </div>
        <div className="flex-row">
          <Link href="/validation" className="btn btn-primary">
            Validate Product
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="kpi-grid">
        <div className="metric-card">
          <span className="metric-label">Discovered Products</span>
          <span className="metric-value">{stats.discovered}</span>
          <span className="metric-delta delta-up">Total Found</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Products Validating</span>
          <span className="metric-value">{stats.validating}</span>
          <span className="metric-delta delta-warn">48-72h Test</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Winning Products</span>
          <span className="metric-value">{stats.winning}</span>
          <span className="metric-delta delta-up">Market Dominated</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Active Ad Campaigns</span>
          <span className="metric-value">{stats.activeCampaigns}</span>
          <span className="metric-delta delta-up">Tracking Live</span>
        </div>
      </div>

      <div className="grid-2">
        {/* RISK MANAGEMENT / ALERTS PANEL */}
        <div className="card">
          <h2 className="card-title">
            <span style={{ color: "var(--red)" }}>⚠️</span> Risk & Margin Protection System
          </h2>
          <p className="card-subtitle">Real-time alerts flagging supply chain delays, high CPA, or creative fatigue.</p>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {alerts.map(alert => (
              <div 
                key={alert.id} 
                style={{ 
                  padding: "1rem", 
                  borderRadius: "var(--radius)",
                  border: "1px solid",
                  background: alert.level === "CRITICAL" ? "var(--red-muted)" : alert.level === "WARNING" ? "var(--amber-muted)" : "var(--green-muted)",
                  borderColor: alert.level === "CRITICAL" ? "rgba(239, 68, 68, 0.2)" : alert.level === "WARNING" ? "rgba(245, 158, 11, 0.2)" : "rgba(34, 197, 94, 0.2)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className={`badge ${alert.level === "CRITICAL" ? "badge-red" : alert.level === "WARNING" ? "badge-amber" : "badge-green"}`}>
                    {alert.level}
                  </span>
                </div>
                <div style={{ fontSize: "0.85rem", fontWeight: "600", color: alert.level === "CRITICAL" ? "var(--red)" : alert.level === "WARNING" ? "var(--amber)" : "var(--green)", marginTop: "0.25rem" }}>
                  {alert.message}
                </div>
                <div style={{ fontSize: "0.775rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                  <strong>Suggested Action:</strong> {alert.action}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* DECISION ENGINE LOGS */}
        <div className="card">
          <h2 className="card-title">
            <span>🤖</span> Non-Emotional Decision Logs
          </h2>
          <p className="card-subtitle">Algorithmic KILL, OPTIMIZE, or SCALE executions for active campaigns.</p>
          
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Decision</th>
                  <th>Rationale</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {decisions.map(dec => (
                  <tr key={dec.id}>
                    <td>
                      <span className={`badge ${dec.recommendation === "SCALE" ? "badge-green" : dec.recommendation === "KILL" ? "badge-red" : "badge-amber"}`}>
                        {dec.recommendation}
                      </span>
                    </td>
                    <td style={{ maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={dec.reason}>
                      {dec.reason}
                    </td>
                    <td style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>
                      {new Date(dec.executed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ textAlign: "right" }}>
            <Link href="/scaling" style={{ fontSize: "0.775rem", color: "var(--accent)", fontWeight: "600" }}>
              Launch Scaling Engine &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* QUICK WORKFLOW STEPS */}
      <div className="card">
        <h2 className="card-title">ScaleForge Operating Process</h2>
        <div className="grid-4" style={{ marginTop: "0.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", padding: "1rem", background: "var(--border-subtle)", borderRadius: "var(--radius)" }}>
            <span style={{ fontSize: "1.25rem" }}>🔍</span>
            <strong style={{ fontSize: "0.85rem" }}>1. Discover</strong>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Search TikTok and Facebook Ads library for high viral metrics.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", padding: "1rem", background: "var(--border-subtle)", borderRadius: "var(--radius)" }}>
            <span style={{ fontSize: "1.25rem" }}>⚖️</span>
            <strong style={{ fontSize: "0.85rem" }}>2. Validate</strong>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Run 48–72h test checklists. Enforce spending limits.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", padding: "1rem", background: "var(--border-subtle)", borderRadius: "var(--radius)" }}>
            <span style={{ fontSize: "1.25rem" }}>✍️</span>
            <strong style={{ fontSize: "0.85rem" }}>3. Generate Assets</strong>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Write landing page copywriting and 3-5 script variations.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", padding: "1rem", background: "var(--border-subtle)", borderRadius: "var(--radius)" }}>
            <span style={{ fontSize: "1.25rem" }}>🚀</span>
            <strong style={{ fontSize: "0.85rem" }}>4. Scale Campaigns</strong>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Input live metrics. Let algorithms increase budgets non-emotionally.</span>
          </div>
        </div>
      </div>
    </>
  );
}
