from typing import Dict, Any

class ProfitEngine:
    @staticmethod
    def calculate_metrics(retail_price: float, cost_of_goods: float, shipping_cost: float, cpa: float = 0.0) -> Dict[str, Any]:
        """
        Calculates break-even CPA and margins.
        """
        total_cog = cost_of_goods + shipping_cost
        break_even_cpa = max(0.0, retail_price - total_cog)
        gross_margin = retail_price - total_cog
        gross_margin_pct = (gross_margin / retail_price * 100) if retail_price > 0 else 0.0
        
        # Calculate status alert based on current CPA vs break-even CPA
        cpa_status = "HEALTHY"
        cpa_alert_message = "Margin is healthy. Scalable."
        
        if cpa > 0:
            if break_even_cpa == 0:
                cpa_status = "CRITICAL"
                cpa_alert_message = "No margin available! Break-even CPA is $0.00."
            else:
                ratio = cpa / break_even_cpa
                if ratio >= 1.0:
                    cpa_status = "CRITICAL"
                    cpa_alert_message = f"CRITICAL: Unprofitable. CPA (${cpa:.2f}) exceeds break-even CPA (${break_even_cpa:.2f})."
                elif ratio >= 0.85:
                    cpa_status = "CRITICAL"
                    cpa_alert_message = f"WARNING (CRITICAL): Margin compressed. CPA (${cpa:.2f}) is {ratio*100:.0f}% of break-even CPA."
                elif ratio >= 0.70:
                    cpa_status = "WARNING"
                    cpa_alert_message = f"WARNING: CPA (${cpa:.2f}) is approaching break-even CPA (${break_even_cpa:.2f}). Adjust creatives."
                else:
                    cpa_status = "HEALTHY"
                    cpa_alert_message = f"HEALTHY: CPA (${cpa:.2f}) is within target range ({ratio*100:.0f}% of break-even)."

        return {
            "total_cog": round(total_cog, 2),
            "break_even_cpa": round(break_even_cpa, 2),
            "gross_margin": round(gross_margin, 2),
            "gross_margin_pct": round(gross_margin_pct, 1),
            "cpa_status": cpa_status,
            "cpa_alert_message": cpa_alert_message
        }

    @staticmethod
    def get_pricing_recommendations(cost_of_goods: float, shipping_cost: float) -> Dict[str, Any]:
        """
        Suggests Retail Prices based on standard pricing strategies:
        - 3x COGS Markup (Standard)
        - 4x COGS Markup (Aggressive / Premium Branding)
        - Low Ticket Volume ($19.99 - $29.99 range)
        - High Ticket Value (adds a premium branding premium)
        """
        total_cog = cost_of_goods + shipping_cost
        
        rules = {
            "standard_3x": {"multiplier": 3.0, "label": "Standard 3x Markup (Balanced)"},
            "premium_4x": {"multiplier": 4.0, "label": "Premium 4x Markup (Recommended for high perceived value)"},
            "perceived_value_markup": {"multiplier": 2.5, "label": "Conservative 2.5x Markup (Volume Testing)"}
        }
        
        recommendations = {}
        for key, config in rules.items():
            suggested_price = total_cog * config["multiplier"]
            # Round to .99 or .95
            suggested_price = round(suggested_price) - 0.01 if suggested_price > 5 else 9.99
            metrics = ProfitEngine.calculate_metrics(suggested_price, cost_of_goods, shipping_cost)
            
            recommendations[key] = {
                "strategy": config["label"],
                "retail_price": suggested_price,
                "break_even_cpa": metrics["break_even_cpa"],
                "gross_margin": metrics["gross_margin"],
                "margin_pct": metrics["gross_margin_pct"]
            }
            
        return recommendations
