"""Hybrid detector: rules + ML model, with an explanation for every verdict."""
import re

from . import model as ml
from .rules import (CATEGORY_INFO, FLOOR_RULES, NEGATION_PHRASES, ORG_CLAIM,
                    RULES, STRONG)

SAFE_BELOW = 31
SCAM_FROM = 66

DISCLAIMER = ("Salama is a safety aid, not a guarantee. When in doubt, "
              "verify with the sender using a number you already trust.")


def _is_personal_number(sender: str) -> bool:
    return bool(re.fullmatch(r"\+?\d{9,13}", sender.replace(" ", "")))


def run_rules(text: str, sender: str | None = None):
    """Return (score 0-100, fired rules, category scores)."""
    cleaned = NEGATION_PHRASES.sub(" ", text)
    fired = []
    for rule in RULES:
        if rule.pattern.search(cleaned):
            fired.append({"id": rule.id, "reason": rule.reason,
                          "weight": rule.weight, "category": rule.category})

    # Sender-based evidence (optional field)
    if sender:
        sender = sender.strip()
        if _is_personal_number(sender) and ORG_CLAIM.search(text):
            fired.append({"id": "org_from_personal_number", "category": "authority_impersonation",
                          "weight": 25,
                          "reason": "Mentions an organisation but was sent from a personal phone number"})
        elif not _is_personal_number(sender) and sender.upper() in {"MPESA", "M-PESA", "SAFARICOM"}:
            fired.append({"id": "official_sender_id", "category": "safe", "weight": -10,
                          "reason": "Sent from an official sender ID"})

    positive = sum(r["weight"] for r in fired if r["weight"] > 0)
    negative = sum(r["weight"] for r in fired if r["weight"] < 0)
    has_strong = any(r["weight"] >= STRONG for r in fired)
    # Scammers copy real templates, so 'genuine' evidence is ignored next to strong scam rules.
    score = positive if has_strong else positive + negative
    score = max(0, min(100, score))

    for r in fired:
        if r["id"] in FLOOR_RULES:
            score = max(score, FLOOR_RULES[r["id"]])

    cat_scores = {}
    for r in fired:
        if r["weight"] > 0 and r["category"] not in ("generic", "safe"):
            cat_scores[r["category"]] = cat_scores.get(r["category"], 0) + r["weight"]
    return score, fired, cat_scores


def analyze(text: str, sender: str | None = None) -> dict:
    text = (text or "").strip()
    if not text:
        return {"verdict": "safe", "score": 0, "category": None, "category_label": None,
                "reasons": [], "advice": "", "ml": None, "disclaimer": DISCLAIMER}

    rule_score, fired, cat_scores = run_rules(text, sender)
    ml_result = ml.predict(text)

    if ml_result is None:
        score = rule_score
    else:
        ml_score = ml_result["scam_probability"] * 100
        hi, lo = max(rule_score, ml_score), min(rule_score, ml_score)
        score = 0.6 * hi + 0.4 * lo  # the stronger signal counts for more
        for r in fired:  # hard floors still apply
            if r["id"] in FLOOR_RULES:
                score = max(score, FLOOR_RULES[r["id"]])
    score = round(max(0, min(100, score)))

    verdict = "safe" if score < SAFE_BELOW else "suspicious" if score < SCAM_FROM else "scam"

    category = None
    if verdict != "safe":
        if cat_scores:
            category = max(cat_scores, key=cat_scores.get)
        elif ml_result:
            category = ml_result["category"]
        else:
            category = "other"

    reasons = [{"id": r["id"], "reason": r["reason"], "weight": r["weight"]}
               for r in sorted(fired, key=lambda r: -abs(r["weight"]))]
    if ml_result and ml_result["scam_probability"] >= 0.6:
        label = CATEGORY_INFO.get(ml_result["category"], CATEGORY_INFO["other"])["label"]
        reasons.append({"id": "ml_match",
                        "reason": f"Wording is similar to known scams: {label} "
                                  f"({round(ml_result['scam_probability'] * 100)}% model confidence)",
                        "weight": None})

    info = CATEGORY_INFO.get(category) if category else None
    return {
        "verdict": verdict,
        "score": score,
        "category": category,
        "category_label": info["label"] if info else None,
        "reasons": reasons,
        "advice": info["advice"] if info else "",
        "ml": ml_result,
        "disclaimer": DISCLAIMER,
    }
