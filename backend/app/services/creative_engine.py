import os
from typing import Dict, Any, List
import google.generativeai as genai

class CreativeEngine:
    @staticmethod
    def generate_tiktok_scripts(
        product_name: str, 
        product_description: str, 
        niche: str, 
        api_key: str = None
    ) -> List[Dict[str, Any]]:
        """
        Generates 3 separate TikTok ad script creatives based on 3 distinct marketing angles.
        """
        # If API key is provided, try to generate via Gemini
        if api_key:
            try:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-1.5-flash')
                prompt = f"""
                You are an elite dropshipping ad creative strategist.
                Create 3 TikTok ad scripts (under 60 seconds) for this product:
                Product: {product_name}
                Description: {product_description}
                Niche: {niche}

                Generate exactly 3 scripts using these specific angles:
                1. Pain Point / Problem-focused Angle
                2. Status / Desire / Transformation-focused Angle
                3. Curiosity / Social Proof / How-it-works Angle

                Each script must contain:
                - Hook (First 3 seconds, high engagement)
                - Body (Fast-paced, demonstration, problem-solution)
                - Call to Action (Urgency, go to link)
                - Suggested Visuals & Text overlays (in brackets like [Visual: show product])

                Return a clean format.
                """
                response = model.generate_content(prompt)
                if response.text:
                    # Parse or return text
                    # For simplicity of integration, let's split or structure it.
                    # If it's unstructured, we return the parsed text. Let's provide a parser or a structured response.
                    # Since parsing raw LLM text can be fragile, let's fall back to templates if it fails,
                    # or structure the prompt to return JSON. Let's structure the prompt for JSON!
                    json_prompt = f"""
                    You are an elite dropshipping ad creative strategist.
                    Return a JSON array of exactly 3 objects. Do not include markdown code block formatting. Return raw JSON.
                    Each object represents a TikTok script and must contain these fields:
                    - "angle": "Problem" | "Desire" | "Curiosity"
                    - "title": "A short engaging script title"
                    - "hook": "The opening hook phrase (first 3 seconds)"
                    - "body": "The script body text, include [Visual descriptions]"
                    - "cta": "The Call to Action (offer + urgency)"

                    Product: {product_name}
                    Description: {product_description}
                    Niche: {niche}
                    """
                    response = model.generate_content(json_prompt)
                    # Try to strip markdown wrapper if model returns it
                    clean_text = response.text.replace("```json", "").replace("```", "").strip()
                    import json
                    return json.loads(clean_text)
            except Exception as e:
                print(f"Gemini API generation failed: {e}. Falling back to templates.")
        
        # High-converting Templates fallback (extremely detailed and realistic)
        return [
            {
                "angle": "Problem / Pain Point",
                "title": f"The Ultimate {product_name} Problem Solver",
                "hook": f"If you're still dealing with {product_description.split('.')[0].lower()}, stop scrolling right now.",
                "body": (
                    "[Visual: Split screen showing a person looking frustrated/struggling. Text on screen: 'THE OLD WAY ❌']\n"
                    f"Honestly, I was about to give up on finding a solution. Every other product in the {niche} niche I tried just wasted my money.\n"
                    f"[Visual: Close-up of {product_name} being unboxed. Soft lighting, modern aesthetic. Text: 'THEN I FOUND THIS... 😍']\n"
                    f"But this changes everything. It literally solves the issue in seconds. It's compact, high-quality, and actually does what it says."
                ),
                "cta": "Get yours today for 50% off. Link in bio, sale ends tonight!"
            },
            {
                "angle": "Desire / Status / Transformation",
                "title": f"Level Up Your Routine with {product_name}",
                "hook": "This one item completely transformed my daily routine and I'm not gatekeeping.",
                "body": (
                    "[Visual: Beautiful lifestyle shots. Calm music. Person using the product seamlessly. Text: 'Aesthetic + Functional ✨']\n"
                    f"If you want to feel put-together, organized, and save hours of frustration, you need {product_name}.\n"
                    "[Visual: Before/After comparison side by side. Showing the instant positive result.]\n"
                    "Everyone who comes over asks me where I got it. It's the ultimate cheat code."
                ),
                "cta": "Click 'Shop Now' to lock in your bundle discount before we sell out again."
            },
            {
                "angle": "Curiosity / How It Works",
                "title": "Why is everyone talking about this?",
                "hook": "TikTok made me buy it, and for once, the hype is actually 100% real.",
                "body": (
                    "[Visual: Unboxing, pointing to cool features. Dynamic ASMR sounds. Text: 'TikTok Made Me Buy It 💸']\n"
                    f"Here is why this viral {product_name} keeps selling out. It uses a unique design to handle {product_description.split('.')[0].lower()}.\n"
                    "[Visual: Demonstrating the product working in real-time. Zoom in on details.]\n"
                    "Look at how easy that is. I've been using it for a week and I honestly can't live without it."
                ),
                "cta": "Tap the link below to check if it's still in stock in your region."
            }
        ]

    @staticmethod
    def generate_store_copy(product_name: str, product_description: str, niche: str, api_key: str = None) -> Dict[str, Any]:
        """
        Generates high-converting copywriting sections for a branded landing page:
        Problem, Solution, Key Benefits, Urgency hook, and Trust indicators.
        """
        if api_key:
            try:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-1.5-flash')
                json_prompt = f"""
                You are an elite ecommerce conversion copywriter.
                Return a JSON object (raw JSON, no markdown code block) with these exact fields:
                - "headline": "A bold attention-grabbing benefit-driven headline"
                - "subheadline": "A supporting subheadline explaining what it is and who it is for"
                - "problem_section": "Emotional description of the core problem the customer faces"
                - "solution_section": "How the product solves this problem elegantly"
                - "benefits": ["Benefit 1 with emoji", "Benefit 2 with emoji", "Benefit 3 with emoji"]
                - "scarcity_phrase": "A high-conversion urgency callout"
                - "guarantee": "A 30-day risk-free trust guarantee phrase"

                Product: {product_name}
                Description: {product_description}
                Niche: {niche}
                """
                response = model.generate_content(json_prompt)
                clean_text = response.text.replace("```json", "").replace("```", "").strip()
                import json
                return json.loads(clean_text)
            except Exception as e:
                print(f"Gemini Copy generation failed: {e}. Falling back to templates.")

        # Fallback Template
        return {
            "headline": f"Say Goodbye to Inefficiency: Meet the All-New {product_name}",
            "subheadline": f"The ultimate solution for {niche} enthusiasts looking to save time, reduce stress, and get professional results at home.",
            "problem_section": f"Let's be honest. Conventional methods for handling daily tasks are slow, frustrating, and expensive. You waste hours trying to get things right, only to end up with sub-par results and wasted effort.",
            "solution_section": f"That's where {product_name} comes in. Engineered with premium materials and ergonomic design, it automates the hard work so you can achieve perfect results in under 5 minutes. No hassle, no headache.",
            "benefits": [
                "⏱️ Saves up to 80% of your time compared to standard alternatives",
                "💪 Military-grade build quality designed to last for years",
                "🔥 Simple plug-and-play design - zero learning curve required"
            ],
            "scarcity_phrase": "⚠️ Due to high viral demand, we are running extremely low on stock. Limit 3 per customer.",
            "guarantee": "🔒 Try it 100% Risk-Free for 30 Days. If you don't love it, we'll refund every single penny."
        }

    @staticmethod
    def evaluate_ad_fatigue(ctr: float, frequency: float, days_running: int) -> Dict[str, Any]:
        """
        Evaluates creative fatigue levels and outputs corrective actions.
        """
        fatigue_score = 0.0
        # Frequency contribution (higher frequency = higher fatigue)
        if frequency > 2.5:
            fatigue_score += 40
        elif frequency > 1.8:
            fatigue_score += 20
        
        # CTR contribution (low CTR relative to benchmark is a warning)
        if ctr < 1.0:
            fatigue_score += 40
        elif ctr < 1.5:
            fatigue_score += 20
            
        # Age contribution
        if days_running > 14:
            fatigue_score += 20
        elif days_running > 7:
            fatigue_score += 10
            
        status = "HEALTHY"
        action = "Keep campaign active and monitor."
        if fatigue_score >= 70:
            status = "FATIGUED"
            action = "CRITICAL fatigue detected. Stop campaign and upload 3 new creatives immediately."
        elif fatigue_score >= 40:
            status = "WARNING"
            action = "Moderate fatigue. Plan a creative refresh within 48 hours to prevent CPA spike."
            
        return {
            "fatigue_score_pct": min(100.0, fatigue_score),
            "status": status,
            "action": action
        }
