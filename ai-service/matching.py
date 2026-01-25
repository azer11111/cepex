from typing import List, Dict

def calculate_match_score(company_a: Dict, company_b: Dict) -> float:
    if company_a.get("type") == company_b.get("type"): return 0.0
    score = 0.0
    sector_a = company_a.get("sector", "").lower()
    sector_b = company_b.get("sector", "").lower()
    if sector_a == sector_b: score += 0.6
    elif sector_a in sector_b or sector_b in sector_a: score += 0.4
    loc_a = company_a.get("location", "").lower()
    loc_b = company_b.get("location", "").lower()
    eu_countries = ["france", "italy", "germany", "spain", "belgium"]
    if company_a.get("type") == "EXPORTER" and any(c in loc_b for c in eu_countries): score += 0.2
    return min(score, 1.0)

def rank_matches(target_company: Dict, candidates: List[Dict]) -> List[Dict]:
    ranked = []
    for candidate in candidates:
        score = calculate_match_score(target_company, candidate)
        if score > 0: ranked.append({"company_id": candidate["id"], "score": score})
    return sorted(ranked, key=lambda x: x["score"], reverse=True)
