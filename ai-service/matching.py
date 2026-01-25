from typing import List, Dict

def calculate_match_score(
    company_a: Dict, 
    company_b: Dict, 
    past_deals_a: int = 0, 
    past_deals_b: int = 0
) -> float:
    """
    Calculate match score with weights:
    - Sector: 60%
    - Location: 20%
    - Verification Status: 10%
    - Past Deals Performance: 10%
    """
    if company_a.get("type") == company_b.get("type"): 
        return 0.0
    
    score = 0.0
    
    # Sector: 60%
    sector_a = company_a.get("sector", "").lower()
    sector_b = company_b.get("sector", "").lower()
    if sector_a == sector_b:
        score += 0.6
    elif sector_a in sector_b or sector_b in sector_a:
        score += 0.3  # Partial match gets 30% instead of 40%
    
    # Location: 20%
    loc_a = company_a.get("location", "").lower()
    loc_b = company_b.get("location", "").lower()
    eu_countries = ["france", "italy", "germany", "spain", "belgium", "netherlands", "portugal", "greece", "austria"]
    
    # Exporter to EU importer gets location bonus
    if company_a.get("type") == "EXPORTER" and any(c in loc_b for c in eu_countries):
        score += 0.2
    elif company_b.get("type") == "EXPORTER" and any(c in loc_a for c in eu_countries):
        score += 0.2
    
    # Verification Status: 10%
    verification_a = company_a.get("verificationStatus", "PENDING")
    verification_b = company_b.get("verificationStatus", "PENDING")
    if verification_a == "VERIFIED" and verification_b == "VERIFIED":
        score += 0.1
    elif verification_a == "VERIFIED" or verification_b == "VERIFIED":
        score += 0.05  # One verified gets half points
    
    # Past Deals Performance: 10% (normalized)
    # Cold start handling: If both have 0 deals, give 5% base score
    total_deals = past_deals_a + past_deals_b
    if total_deals == 0:
        score += 0.05  # Cold start bonus - ensures new companies still get matches
    else:
        # Normalize: more deals = higher score (capped at 10%)
        # Formula: min(total_deals / 10.0, 1.0) * 0.1
        # So 10+ deals = max 10% bonus
        normalized = min(total_deals / 10.0, 1.0)
        score += 0.1 * normalized
    
    return min(score, 1.0)

def rank_matches(target_company: Dict, candidates: List[Dict]) -> List[Dict]:
    """
    Rank matches based on calculated scores.
    Handles cold start (0 deals) gracefully.
    """
    ranked = []
    target_past_deals = target_company.get("pastDealsCount", 0)
    
    for candidate in candidates:
        candidate_past_deals = candidate.get("pastDealsCount", 0)
        score = calculate_match_score(
            target_company, 
            candidate,
            target_past_deals,
            candidate_past_deals
        )
        if score > 0: 
            ranked.append({
                "company_id": candidate["id"], 
                "score": round(score, 4)  # Round to 4 decimal places
            })
    return sorted(ranked, key=lambda x: x["score"], reverse=True)
