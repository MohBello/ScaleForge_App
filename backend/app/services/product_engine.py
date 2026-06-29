import random
from typing import Dict, Any, List

class ProductEngine:
    @staticmethod
    def calculate_wps(virality: float, problem: float, margin: float, competition: float) -> float:
        """
        Calculate the Winning Probability Score (WPS) out of 100%.
        Weights:
        - Virality (30%)
        - Problem-solving strength (30%)
        - Margin Potential (20%)
        - Competition Level (20%) - Note: Higher rating here means lower/healthier competition
        """
        # Ensure ratings are scaled 0-10
        wps = (virality * 0.3) + (problem * 0.3) + (margin * 0.2) + (competition * 0.2)
        # Convert to percentage
        return round(wps * 10.0, 1)

    @staticmethod
    def scrape_discovered_products(keyword: str = "", niche: str = "All") -> List[Dict[str, Any]]:
        """
        Simulate scraping TikTok and FB Ads library based on search filters.
        Returns product suggestions with metadata and scoring suggestions.
        """
        niche_products = {
            "Beauty": [
                {"name": "Ultra-Sonic Facial Scrubber", "desc": "Removes blackheads and dead skin via ultrasonic micro-vibrations.", "virality": 8.5, "problem": 9.0, "margin": 7.5, "competition": 6.0},
                {"name": "Ice-Globe Massager Roller", "desc": "Facial cooling globes that reduce puffiness and stimulate blood circulation.", "virality": 9.2, "problem": 6.5, "margin": 8.0, "competition": 5.0},
            ],
            "Home & Kitchen": [
                {"name": "Self-Stirring Heated Mug", "desc": "Automatic magnetic stirring coffee cup with thermal insulation.", "virality": 7.8, "problem": 7.0, "margin": 7.0, "competition": 6.8},
                {"name": "USB Mini Bag Resealer", "desc": "Handheld heat sealer for keeping snacks fresh, rechargeable via USB.", "virality": 8.1, "problem": 8.5, "margin": 9.0, "competition": 5.5},
            ],
            "Tech & Gadgets": [
                {"name": "3-in-1 Foldable Charging Station", "desc": "Magnetic wireless charger dock for iPhone, Apple Watch, and AirPods.", "virality": 8.9, "problem": 8.0, "margin": 7.5, "competition": 4.5},
                {"name": "Portable Neck Cooling Fan", "desc": "Hands-free leafless neckband fan with rechargeable battery.", "virality": 9.5, "problem": 8.8, "margin": 7.0, "competition": 5.2},
            ],
            "Pets": [
                {"name": "Laser-Chasing Auto Cat Toy", "desc": "Interactive automatic laser light toy for kittens with schedules.", "virality": 8.7, "problem": 7.5, "margin": 8.0, "competition": 5.8},
                {"name": "Dematting Grooming Undercoat Rake", "desc": "Dual-sided professional grooming brush for shedding and mats.", "virality": 7.9, "problem": 9.2, "margin": 8.5, "competition": 6.5},
            ]
        }

        results = []
        target_niches = [niche] if niche != "All" else list(niche_products.keys())

        for n in target_niches:
            for p in niche_products.get(n, []):
                # Calculate mock WPS
                p["wps"] = ProductEngine.calculate_wps(p["virality"], p["problem"], p["margin"], p["competition"])
                p["niche"] = n
                p["retail_price_est"] = round(p["margin"] * 5.0 + 19.99, 2)
                p["cog_est"] = round(p["retail_price_est"] * 0.25, 2)
                p["shipping_est"] = 4.99
                
                # Filter by keyword if provided
                if keyword.lower() in p["name"].lower() or keyword.lower() in p["desc"].lower() or not keyword:
                    results.append(p)

        # Shuffle list slightly for dynamic feel
        random.shuffle(results)
        return results
