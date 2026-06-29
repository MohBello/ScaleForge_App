from typing import Dict, Any

class ScalingEngine:
    @staticmethod
    def evaluate_campaign(
        spend: float,
        sales: int,
        revenue: float,
        ctr: float,
        cpa: float,
        break_even_cpa: float,
        budget: float,
        clicks: int = 0
    ) -> Dict[str, Any]:
        """
        Evaluate ad campaign metrics using strict, logical rules.
        """
        recommendation = "OPTIMIZE"
        reason = ""
        suggested_action = ""
        next_budget = budget

        # 1. KILL RULES
        if spend >= 30.0 and sales == 0:
            recommendation = "KILL"
            reason = f"No sales recorded after spending ${spend:.2f} (Spend limit threshold is $30-$50)."
            suggested_action = "Turn off this campaign immediately. Recalibrate hooks and test a new product angle."
            next_budget = 0.0
            
        elif ctr < 1.0 and spend >= 15.0: # Very poor click through rate
            recommendation = "KILL"
            reason = f"CTR ({ctr:.2f}%) is extremely low (Benchmark: >1.5%). People are not interested in the creative."
            suggested_action = "Kill this ad set. Test 3 new hooks immediately to improve click interest."
            next_budget = 0.0
            
        elif sales > 0 and cpa > break_even_cpa * 1.25 and spend >= 40.0:
            recommendation = "KILL"
            reason = f"CPA (${cpa:.2f}) is significantly higher than Break-even CPA (${break_even_cpa:.2f}). Campaign is burning capital."
            suggested_action = "Kill the campaign. Re-evaluate pricing, margins, or supplier costs."
            next_budget = 0.0

        # 2. SCALE RULES
        elif sales >= 3 and cpa <= break_even_cpa * 0.75:
            recommendation = "SCALE"
            next_budget = round(budget * 1.35, 2) # Increase budget by 35%
            reason = f"Campaign is highly profitable. CPA (${cpa:.2f}) is well below Break-even CPA (${break_even_cpa:.2f}) with {sales} sales."
            suggested_action = f"SCALE BUDGET: Increase daily budget by 30-50% (New budget: ${next_budget:.2f}). Duplicate this winning ad set to expand audience reach."

        elif sales >= 2 and cpa <= break_even_cpa * 0.90:
            recommendation = "SCALE"
            next_budget = round(budget * 1.20, 2) # Increase budget by 20%
            reason = f"Campaign is profitable. CPA (${cpa:.2f}) is below Break-even (${break_even_cpa:.2f})."
            suggested_action = f"SCALE BUDGET: Increase daily budget by 20% (New budget: ${next_budget:.2f}). Monitor for 24 hours."

        # 3. OPTIMIZE RULES
        else:
            # Good engagement / CTR, but low sales
            if ctr >= 1.5 and sales == 0 and spend < 30.0:
                recommendation = "OPTIMIZE"
                reason = f"Excellent CTR ({ctr:.2f}%) but no conversions yet. High click interest. Product holds potential."
                suggested_action = "Hold. Let the budget run to $30. Inspect landing page speed, pricing, and ensure checkout flow is working."
            elif ctr >= 1.5 and sales > 0 and cpa > break_even_cpa:
                recommendation = "OPTIMIZE"
                reason = f"Good click interest (CTR: {ctr:.2f}%), but CPA (${cpa:.2f}) is slightly above Break-even (${break_even_cpa:.2f})."
                suggested_action = "Offer an upsell/bundle to increase Average Order Value (AOV), or optimize the landing page copywriting to boost conversion rate."
            else:
                recommendation = "OPTIMIZE"
                reason = "Campaign is in the middle ground. Data is not yet fully conclusive."
                suggested_action = "Let it spend up to $30 before making a final decision. Verify checkout is friction-free."

        roas = round(revenue / spend, 2) if spend > 0 else 0.0
        net_profit = round(revenue - spend - (sales * (break_even_cpa - (break_even_cpa))), 2) # simplified: revenue - spend - cost of products
        
        return {
            "recommendation": recommendation,
            "reason": reason,
            "suggested_action": suggested_action,
            "next_budget": next_budget,
            "roas": roas
        }
