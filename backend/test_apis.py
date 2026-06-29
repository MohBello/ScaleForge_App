import requests
import json

BASE_URL = "http://localhost:8000/api"

def run_tests():
    print("=== STARTING SCALEFORGE API TESTS ===")
    
    # 1. Health Check
    try:
        health = requests.get(f"{BASE_URL}/health").json()
        print(f"[SUCCESS] Health check active: {health['status']} at {health['timestamp']}")
    except Exception as e:
        print(f"[FAIL] Health check failed: {e}")
        return

    # 2. Discover Products
    try:
        discover = requests.get(f"{BASE_URL}/products/discover?niche=Beauty").json()
        print(f"[SUCCESS] Product scraper simulated. Discovered: {len(discover)} beauty products.")
        print(f"          First product: {discover[0]['name']} (WPS: {discover[0]['wps']}%)")
    except Exception as e:
        print(f"[FAIL] Product discovery failed: {e}")

    # 3. Create Product
    try:
        payload = {
            "name": "Self-Cleaning Pet Hair Brush",
            "niche": "Pets",
            "description": "Removes pet hair and self-cleans with a single button click.",
            "retail_price": 24.99,
            "cost_of_goods": 5.20,
            "shipping_cost": 4.99,
            "status": "DISCOVERED"
        }
        prod = requests.post(f"{BASE_URL}/products", json=payload).json()
        prod_id = prod["id"]
        print(f"[SUCCESS] Created Product '{prod['name']}' with ID {prod_id}.")
    except Exception as e:
        print(f"[FAIL] Product creation failed: {e}")
        return

    # 4. Create Validation & Calculate WPS
    try:
        val_payload = {
            "product_id": prod_id,
            "virality_score": 8.0,
            "problem_score": 9.0,
            "margin_score": 7.5,
            "competition_score": 6.5
        }
        val = requests.post(f"{BASE_URL}/validations", json=val_payload).json()
        print(f"[SUCCESS] Created Validation tracker. Calculated WPS Score: {val['wps_score']}% (Target expected: 79.0%)")
    except Exception as e:
        print(f"[FAIL] Validation creation failed: {e}")

    # 5. Update Checklist
    try:
        update_payload = {
            "checklist_progress": {
                "day1_lander": True,
                "day1_creatives": True
            }
        }
        updated_val = requests.put(f"{BASE_URL}/validations/{val['id']}", json=update_payload).json()
        print(f"[SUCCESS] Checklist Day 1 progress saved: {updated_val['checklist_progress']}")
    except Exception as e:
        print(f"[FAIL] Checklist update failed: {e}")

    # 6. Create Campaign and Evaluate Rules
    try:
        # Create campaign
        camp_payload = {
            "product_id": prod_id,
            "name": "Pet Brush - US Broad Interest",
            "budget": 30.00,
            "spend": 32.50,
            "sales": 0,
            "revenue": 0.00,
            "ctr": 1.25,
            "clicks": 45,
            "status": "ACTIVE"
        }
        camp = requests.post(f"{BASE_URL}/campaigns", json=camp_payload).json()
        print(f"[SUCCESS] Created Ad Campaign '{camp['name']}' with ID {camp['id']}.")

        # Evaluate rules (expect KILL because spend > $30 and sales == 0)
        dec = requests.post(f"{BASE_URL}/campaigns/{camp['id']}/evaluate").json()
        print(f"[SUCCESS] Scaling Engine Evaluated Campaign.")
        print(f"          Recommendation: {dec['recommendation']}")
        print(f"          Reason: {dec['reason']}")
    except Exception as e:
        print(f"[FAIL] Campaign creation or evaluation failed: {e}")

    print("=== TESTS COMPLETED ===")

if __name__ == "__main__":
    run_tests()
