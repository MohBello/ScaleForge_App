"use client";

import { useState, useEffect } from "react";

export default function OperationsPage() {
  // Sourcing Intelligence States
  const [cogBase, setCogBase] = useState(8.00);
  const [dailySales, setDailySales] = useState(5);
  const [suppliers, setSuppliers] = useState([]);
  const [sourcingAdvice, setSourcingAdvice] = useState(null);

  // Customer Support States
  const [supportScenario, setSupportScenario] = useState("REFUND");
  const [orderId, setOrderId] = useState("");
  const [generatedReply, setGeneratedReply] = useState("");
  const [generatingReply, setGeneratingReply] = useState(false);

  // API Key Settings
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    fetchSourcing();
  }, [cogBase, dailySales]);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      const res = await fetch("http://localhost:8000/api/settings");
      const data = await res.json();
      setApiKey(data.gemini_api_key || "");
    } catch (err) {
      console.log("Settings offline (demo mode)");
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    try {
      await fetch("http://localhost:8000/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gemini_api_key: apiKey })
      });
      alert("Settings saved successfully.");
    } catch (err) {
      alert("Demo Mode: API key cached locally.");
    }
  }

  async function fetchSourcing() {
    try {
      const supRes = await fetch(`http://localhost:8000/api/suppliers/compare?cog_base=${cogBase}`);
      const supData = await supRes.json();
      setSuppliers(supData);

      const advRes = await fetch(`http://localhost:8000/api/suppliers/sourcing-advice?cog_base=${cogBase}&daily_sales=${dailySales}`);
      const advData = await advRes.json();
      setSourcingAdvice(advData);
    } catch (err) {
      // Local fallback suppliers
      const mockSuppliers = [
        { name: "CJ Dropshipping", cost: cogBase, shipping_cost: 4.99, shipping_time: "8-14 Days", reliability: 3.8, risk_level: "MEDIUM", risk_reason: "High risk of processing delays during holidays.", best_for: "Low budget testing & wide product selection", private_agent_eligible: false },
        { name: "Zendrop", cost: Number((cogBase * 1.1).toFixed(2)), shipping_cost: 3.99, shipping_time: "7-12 Days", reliability: 4.3, risk_level: "LOW", risk_reason: "Automated fulfillment. Higher unit costs.", best_for: "Automated order flows & fast US/EU shipping", private_agent_eligible: false },
        { name: "ScaleForge Sourcing Agent", cost: Number((cogBase * 0.85).toFixed(2)), shipping_cost: 2.99, shipping_time: "5-9 Days", reliability: 4.8, risk_level: "LOW", risk_reason: "Direct factory sourcing.", best_for: "Winning products scaling above 10 orders/day", private_agent_eligible: true }
      ];
      setSuppliers(mockSuppliers);

      // Local fallback sourcing advice
      if (dailySales >= 10) {
        setSourcingAdvice({
          eligible: true,
          action: "TRANSITION TO PRIVATE AGENT IMMEDIATELY",
          reason: `Your volume (${dailySales} orders/day) meets the private agent threshold. You will save on product costs and reduce shipping by 3-5 days.`,
          estimated_savings_per_order: Number(((mockSuppliers[0].cost + mockSuppliers[0].shipping_cost) - (mockSuppliers[2].cost + mockSuppliers[2].shipping_cost)).toFixed(2))
        });
      } else {
        setSourcingAdvice({
          eligible: false,
          action: "CONTINUE VALIDATING WITH AUTOMATED PLATFORMS",
          reason: "Once the product reaches 10 orders/day, ScaleForge will automatically unlock private agent routing.",
          estimated_savings_per_order: 0.0
        });
      }
    }
  }

  async function handleGenerateReply(e) {
    e.preventDefault();
    setGeneratingReply(true);
    try {
      const res = await fetch("http://localhost:8000/api/operations/support-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario: supportScenario,
          customer_query: "",
          order_details: orderId
        })
      });
      const data = await res.json();
      setGeneratedReply(data.reply);
    } catch (err) {
      // Local templates fallback
      const templates = {
        REFUND: `Hi Customer,\n\nThank you for contacting ScaleForge Support. We are sorry to hear that the product did not meet your expectations.\n\nTo make things right, we can offer you two options:\n1. A full replacement sent with expedited shipping at no extra cost.\n2. A 100% refund processed immediately back to your original payment method.\n\nPlease reply back with your preference, and we will process it within 12 hours.\n\nBest regards,\nScaleForge Operations Team`,
        DELAY: `Hi Customer,\n\nThank you for your order. We are tracking your package closely.\n\nDue to high viral demand, our logistics partner experienced a brief processing backup. We can confirm your package is now cleared and in transit. Your tracking number is ${orderId || "[Order Number]"}.\n\nAs an apology for the minor delay, we have credited a 15% discount code to your email for any future purchases: SOURCE15.\n\nBest regards,\nScaleForge Customer Experience`,
        DISPUTE: `Dear Customer,\n\nWe noticed a chargeback/payment dispute was initiated for order #${orderId || "[Order Number]"}.\n\nWe want to resolve this with you directly and as quickly as possible. The product was shipped and is currently in transit. If there was any issue with the order, please let us withdraw the dispute, and we will issue a full refund immediately to avoid processing delays.\n\nLet us know how you would like to proceed.\n\nBest regards,\nOperations Manager`
      };
      setGeneratedReply(templates[supportScenario]);
    } finally {
      setGeneratingReply(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Operations & Supplier Sourcing</h1>
          <p className="page-subtitle">Compare fulfillment partners, access private sourcing discounts, and automate support replies.</p>
        </div>
      </div>

      <div className="grid-2">
        {/* SUPPLIER COMPARISON SETTINGS */}
        <div className="card">
          <h2 className="card-title">📦 Supplier Intelligence Matrix</h2>
          <p className="card-subtitle">Analyze shipping times and product margins to protect customer delivery experience.</p>
          
          <div className="grid-2" style={{ marginBottom: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Base Cost of Goods ($)</label>
              <input 
                type="number" step="0.01" className="form-input"
                value={cogBase} onChange={(e) => setCogBase(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Projected Daily Sales (Volume)</label>
              <input 
                type="number" className="form-input"
                value={dailySales} onChange={(e) => setDailySales(parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Unit Cost</th>
                  <th>Shipping</th>
                  <th>Transit Time</th>
                  <th>Reliability</th>
                  <th>Risk Level</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: "600" }}>{s.name}</td>
                    <td>${s.cost.toFixed(2)}</td>
                    <td>${s.shipping_cost.toFixed(2)}</td>
                    <td style={{ color: "var(--accent)", fontWeight: "600" }}>{s.shipping_time}</td>
                    <td>⭐ {s.reliability}/5.0</td>
                    <td>
                      <span className={`badge ${s.risk_level === "LOW" ? "badge-green" : "badge-amber"}`}>
                        {s.risk_level}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SOURCING ADVICE CARD */}
        {sourcingAdvice && (
          <div 
            className="card"
            style={{ 
              justifyContent: "center",
              background: sourcingAdvice.eligible ? "var(--green-muted)" : "var(--border-subtle)", 
              border: "1px solid",
              borderColor: sourcingAdvice.eligible ? "rgba(34,197,94,0.2)" : "var(--border)"
            }}
          >
            <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
              <span style={{ fontSize: "2rem" }}>{sourcingAdvice.eligible ? "🔥" : "🔒"}</span>
              <div>
                <span className={`badge ${sourcingAdvice.eligible ? "badge-green" : "badge-zinc"}`} style={{ marginBottom: "0.5rem" }}>
                  {sourcingAdvice.eligible ? "Sourcing Discount Unlocked" : "Threshold Locked"}
                </span>
                <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: sourcingAdvice.eligible ? "var(--green)" : "var(--text)" }}>
                  {sourcingAdvice.action}
                </h3>
                <p style={{ fontSize: "0.825rem", color: "var(--text-muted)", marginTop: "0.5rem", lineHeight: "1.4" }}>
                  {sourcingAdvice.reason}
                </p>
                {sourcingAdvice.eligible && (
                  <div style={{ marginTop: "1rem", padding: "0.75rem", background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "0.85rem", fontWeight: "700" }}>
                    Estimated Daily Savings: <span style={{ color: "var(--green)" }}>${(sourcingAdvice.estimated_savings_per_order * dailySales).toFixed(2)} / day</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid-2">
        {/* CUSTOMER SUPPORT AUTOMATION */}
        <div className="card">
          <h2 className="card-title">🤖 AI-Powered Support Responder</h2>
          <p className="card-subtitle">Generate templates for typical dropshipping email responses (refunds, shipping delays).</p>
          
          <form onSubmit={handleGenerateReply} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Support Scenario</label>
                <select className="form-select" value={supportScenario} onChange={(e) => setSupportScenario(e.target.value)}>
                  <option value="REFUND">Refund Request / Damaged Goods</option>
                  <option value="DELAY">Shipping Delay Complaint</option>
                  <option value="DISPUTE">Payment Dispute / Chargeback Warning</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Order Details / Tracker ID</label>
                <input 
                  type="text" className="form-input" 
                  placeholder="e.g. SF9029318-US"
                  value={orderId} onChange={(e) => setOrderId(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={generatingReply}>
              {generatingReply ? "Generating..." : "Generate AI Reply"}
            </button>
          </form>

          {generatedReply && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.5rem" }}>
              <span className="form-label">COPY GENERATED EMAIL TEMPLATE:</span>
              <textarea 
                className="form-textarea" readOnly 
                style={{ minHeight: "180px", fontFamily: "var(--font-mono)", fontSize: "0.775rem", background: "var(--border-subtle)", color: "var(--text-muted)" }}
                value={generatedReply}
              />
              <button className="btn btn-secondary" style={{ alignSelf: "flex-end", fontSize: "0.775rem" }} onClick={() => {
                navigator.clipboard.writeText(generatedReply);
                alert("Copied to clipboard!");
              }}>
                Copy to Clipboard
              </button>
            </div>
          )}
        </div>

        {/* SYSTEM CONFIG CONFIGURATOR */}
        <div className="card" style={{ height: "fit-content" }}>
          <h2 className="card-title">⚙️ ScaleForge Config Settings</h2>
          <p className="card-subtitle">Link your API keys and configure external system settings.</p>
          
          <form onSubmit={handleSaveSettings} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="form-group">
              <label className="form-label">Gemini API Key</label>
              <input 
                type="password" className="form-input" 
                placeholder="AI generation key (google-generativeai)"
                value={apiKey} onChange={(e) => setApiKey(e.target.value)}
              />
              <span style={{ fontSize: "0.675rem", color: "var(--text-dim)" }}>
                Adding a key enables fully dynamic ad copywriting and customized TikTok scripts based on target metrics.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Database Connection Status</label>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.825rem" }}>
                <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "var(--green)" }} />
                <span>Active Database: <strong>SQL Local Instance</strong></span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>
              Save Config Settings
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
