from typing import Dict, Any, List

class SupplierEngine:
    @staticmethod
    def compare_suppliers(cog_base: float, target_shipping_country: str = "US") -> List[Dict[str, Any]]:
        """
        Compare dropshipping fulfillment options based on a baseline cost of goods.
        """
        return [
            {
                "name": "CJ Dropshipping",
                "cost": round(cog_base, 2),
                "shipping_cost": 4.99,
                "shipping_time": "8-14 Days",
                "reliability": 3.8,
                "risk_level": "MEDIUM",
                "risk_reason": "High risk of processing delays during Chinese holidays. Tracking can sometimes lag.",
                "best_for": "Low budget testing & wide product selection",
                "private_agent_eligible": False
            },
            {
                "name": "Zendrop",
                "cost": round(cog_base * 1.1, 2), # 10% markup
                "shipping_cost": 3.99,
                "shipping_time": "7-12 Days",
                "reliability": 4.3,
                "risk_level": "LOW",
                "risk_reason": "Fulfillment is generally automated and fast. Slightly higher unit costs.",
                "best_for": "Automated order flows and fast US/EU shipping",
                "private_agent_eligible": False
            },
            {
                "name": "ScaleForge Private Sourcing Agent",
                "cost": round(cog_base * 0.85, 2), # 15% discount due to bulk
                "shipping_cost": 2.99,
                "shipping_time": "5-9 Days",
                "reliability": 4.8,
                "risk_level": "LOW",
                "risk_reason": "Direct factory sourcing. Requires minimum 10 orders per day to activate.",
                "best_for": "Winning products scaling above 10 orders/day",
                "private_agent_eligible": True
            }
        ]

    @staticmethod
    def get_sourcing_recommendation(daily_sales: int, suppliers: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Issue advice on when to transition suppliers based on daily sales.
        """
        if daily_sales >= 10:
            agent = [s for s in suppliers if s["private_agent_eligible"]]
            if agent:
                return {
                    "eligible": True,
                    "action": "TRANSITION TO PRIVATE AGENT IMMEDIATELY",
                    "reason": f"Your volume ({daily_sales} orders/day) meets the private agent minimum threshold. You will save on product costs and reduce shipping by 3-5 days.",
                    "estimated_savings_per_order": round((suppliers[0]["cost"] + suppliers[0]["shipping_cost"]) - (agent[0]["cost"] + agent[0]["shipping_cost"]), 2)
                }
        
        return {
            "eligible": False,
            "action": "CONTINUE VALIDATING WITH AUTOMATED PLATFORMS",
            "reason": "Once the product reaches 10 orders/day, ScaleForge will automatically unlock private agent routing.",
            "estimated_savings_per_order": 0.0
        }
