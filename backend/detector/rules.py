"""Rule definitions for the Salama scam detector.

Each rule is a regex with a weight. Weights are additive evidence of a scam.
Negative weights are evidence of a genuine message, but they are ignored when
a "strong" rule (weight >= STRONG) fires, because scammers copy real templates.

To support a new kind of scam, add rules here with a new `category`,
add a label and advice in CATEGORY_INFO, and add examples to data/dataset.csv.
"""
import re
from dataclasses import dataclass

STRONG = 35


@dataclass(frozen=True)
class Rule:
    id: str
    category: str
    weight: int
    pattern: re.Pattern
    reason: str


def _r(id, category, weight, pattern, reason, flags=re.I | re.S):
    return Rule(id, category, weight, re.compile(pattern, flags), reason)


CATEGORY_INFO = {
    "mpesa_reversal": {
        "label": "Fake M-Pesa reversal",
        "advice": "Never 'send back' money because someone says it was a mistake. "
                  "Check your M-Pesa balance and SMS; if no money arrived, nothing needs reversing. "
                  "Real reversals go through Safaricom (dial *334#), not a personal number.",
    },
    "landlord_impersonation": {
        "label": "Landlord / rent impersonation",
        "advice": "Confirm any change of rent paybill, till or account by calling your landlord "
                  "on the number you already have, or visit the plot. Do not pay to new details sent by SMS.",
    },
    "loan_fee": {
        "label": "Advance-fee loan scam",
        "advice": "Genuine lenders deduct fees from the loan; they do not ask you to send money first. "
                  "Only use lenders licensed by the Central Bank of Kenya.",
    },
    "job_scam": {
        "label": "Fake job offer",
        "advice": "Real employers do not charge for interviews, training or registration. "
                  "Verify the company independently before sharing documents or paying.",
    },
    "prize_lottery": {
        "label": "Fake prize / lottery",
        "advice": "You cannot win a contest you did not enter. Never pay a 'release' or 'tax' fee to claim a prize.",
    },
    "authority_impersonation": {
        "label": "Impersonating a bank, KRA, Safaricom or government",
        "advice": "Organisations do not threaten you by SMS or ask you to verify details via a link. "
                  "Call the official number printed on their website or your card.",
    },
    "pin_phishing": {
        "label": "PIN / OTP phishing",
        "advice": "Never share your M-Pesa PIN, OTP, or passwords with anyone, including 'customer care'.",
    },
    "other": {
        "label": "Suspicious message",
        "advice": "Do not click links or send money. Verify with the sender through a number you trust.",
    },
}

# Phrases like "do not share your OTP" are warnings in genuine messages.
# They are stripped before rules run so they do not trigger the PIN rule.
NEGATION_PHRASES = re.compile(
    r"(do not|don'?t|never|usi\w*)\s+(share|give|disclose|tell|reveal|shiriki|mpe|toa)[^.!?\n]{0,60}",
    re.I,
)

RULES = [
    # ---- PIN / OTP phishing -------------------------------------------------
    _r("pin_request", "pin_phishing", 70,
       r"\b(pin|otp|password|nambari ya siri|verification code|secret code)\b.{0,40}\b(send|share|give|enter|provide|reply|tuma|toa|confirm)\b"
       r"|\b(send|share|give|enter|provide|reply|tuma|toa|confirm)\b.{0,40}\b(pin|otp|password|nambari ya siri|verification code|secret code)\b",
       "Asks you to share a PIN, OTP or password"),

    # ---- Fake M-Pesa reversal ----------------------------------------------
    _r("reversal_request", "mpesa_reversal", 45,
       r"(by mistake|wrong(ly)?\s+(number|person|transaction)|kwa makosa).{0,80}(send|return|reverse|rudisha|tuma|refund)"
       r"|(send|return|reverse|rudisha|tuma|refund).{0,40}(back|nyuma|the money|pesa|cash|the amount|hiyo pesa)"
       r"|(nimetuma|nilituma).{0,40}(makosa)",
       "Asks you to return money sent 'by mistake' (classic fake reversal)"),

    # ---- Landlord / rent impersonation -------------------------------------
    _r("landlord_mention", "landlord_impersonation", 15,
       r"\b(landlord|landlady|caretaker|property manager|mwenye nyumba|plot manager|estate agent|agent)\b",
       "Claims to be your landlord, caretaker or agent"),
    _r("rent_context", "landlord_impersonation", 10,
       r"\b(rent|kodi|rental|deposit|house|nyumba|arrears|tenancy)\b",
       "Talks about rent or your house"),
    _r("payment_detail_change", "landlord_impersonation", 35,
       r"(new|changed?|mpya|updated?|different|badilisha)\W+(?:\w+\W+){0,4}(paybill|till|number|account|namba|payment details|bank)"
       r"|(paybill|till|account|namba)\W+(?:\w+\W+){0,4}(changed|mpya|has changed|is now)",
       "Says payment details have changed"),
    _r("eviction_threat", "landlord_impersonation", 25,
       r"\b(evict\w*|locked? out|kufukuzwa|vacate|notice to leave)\b",
       "Threatens eviction or lock-out to pressure payment"),

    # ---- Advance-fee loans ---------------------------------------------------
    _r("advance_fee", "loan_fee", 55,
       r"(pay|send|tuma|lipa|deposit)\W+(?:\w+\W+){0,6}(fee|processing|insurance|registration|clearance|ada|tax)\W+(?:\w+\W+){0,10}(loan|release|receive|disburse|prize|reward|mkopo)"
       r"|(loan|mkopo)\W+(?:\w+\W+){0,8}(approved|imeidhinishwa)\W+(?:\w+\W+){0,14}(pay|send|tuma|lipa|fee|deposit)",
       "Asks for a fee before releasing a loan, prize or payment"),
    _r("loan_offer", "loan_fee", 15,
       r"\b(loan|mkopo|fuliza limit|credit limit)\b.{0,30}\b(approved|offer|ready|imeidhinishwa|increase\w*)\b",
       "Unsolicited loan offer"),

    # ---- Job scams ----------------------------------------------------------
    _r("job_offer", "job_scam", 10,
       r"\b(job|vacanc(y|ies)|recruit\w*|hiring|ajira|work from home)\b",
       "Mentions a job opportunity"),
    _r("job_fee", "job_scam", 50,
       r"(registration|interview|application|training|uniform|medical|vetting)\s*(fee|payment|ada)"
       r"|(pay|send|tuma|lipa)\W+(?:\w+\W+){0,6}(secure|confirm|guarantee|get)\W+(?:\w+\W+){0,3}(job|position|slot|interview)",
       "Asks you to pay for a job, interview or training"),
    _r("easy_money", "job_scam", 30,
       r"\b(earn|make|pata)\s*(ksh?\.?|kes)?\s*[\d,]{4,}\s*(daily|per day|weekly|a day|kila siku)"
       r"|\bguaranteed income\b|\bno experience (needed|required)\b",
       "Promises unrealistic easy income"),

    # ---- Prize / lottery ----------------------------------------------------
    _r("prize_claim", "prize_lottery", 45,
       r"(congratulations|hongera)\W+(?:\w+\W+){0,12}(won|win|prize|zawadi|jackpot|lottery|selected)"
       r"|(you have|umeshinda|you've)\W+(?:\w+\W+){0,3}(won|shinda)\W+(?:\w+\W+){0,6}(ksh|kes|prize|zawadi|\$|promo)",
       "Says you won a prize you did not enter"),

    # ---- Impersonating organisations ---------------------------------------
    _r("authority_name", "authority_impersonation", 10,
       r"\b(kra|safaricom|airtel|equity|kcb|co-?op(erative)? bank|ncba|stanbic|sha|nhif|nssf|huduma|ntsa|ecitizen|police|dci|cid|court|ministry)\b",
       "Names a bank, telco or government body"),
    _r("account_threat", "authority_impersonation", 30,
       r"(account|line|sim|pin|id|number|kyc|card)\W+(?:\w+\W+){0,6}(suspend\w*|block\w*|clos\w*|deactivat\w*|freez\w*|expire\w*|lock\w*)"
       r"|\b(arrest\w*|prosecut\w*|penalt\w*)\b",
       "Threatens to block, suspend or arrest to force action"),
    _r("verify_now", "authority_impersonation", 25,
       r"\b(verify|update|confirm|re-?register|thibitisha|renew)\b.{0,50}\b(account|details|kyc|id|sim|pin|line|info)\b",
       "Asks you to 'verify' or 'update' personal or account details"),

    # ---- Generic scam signals ----------------------------------------------
    _r("urgency", "generic", 20,
       r"\b(urgent\w*|immediately|asap|right now|within \d+\s?(hrs?|hours?|minutes?|mins?)|today only|last chance|haraka|sasa hivi|expires? (today|soon))\b",
       "Uses urgency to rush you"),
    _r("link", "generic", 15,
       r"https?://\S+|\bwww\.\S+|\b\S+\.(xyz|top|click|info|site|online|icu|live|club)\b",
       "Contains a link"),
    _r("shortener", "generic", 30,
       r"\b(bit\.ly|tinyurl|t\.co|goo\.gl|cutt\.ly|rb\.gy|shorturl)\S*",
       "Uses a shortened link that hides the real destination"),
    _r("call_number", "generic", 10,
       r"\b(call|whatsapp|piga simu|wasiliana)\b.{0,30}(\+?254|\b0[17])\d{7,8}",
       "Asks you to contact a personal number"),
    _r("secrecy", "generic", 20,
       r"\b(do not tell|don'?t tell|keep (this )?(secret|confidential)|usimwambie)\b",
       "Asks you to keep it secret"),
    _r("pay_amount", "generic", 15,
       r"\b(send|pay|tuma|lipa|deposit)\b.{0,25}\b(ksh|kes|sh)\.?\s?[\d,]+",
       "Asks you to send a specific amount of money"),

    # ---- Evidence of a genuine message (negative weights) --------------------
    _r("usual_payment_details", "safe", -15,
       r"\b(usual|same|as always|as usual|existing|kawaida|ile ile|ileile)\b\W+(?:\w+\W+){0,3}(paybill|till|account|namba|number)"
       r"|(paybill|till|account)\W+(?:\w+\W+){0,3}\b(ile ile|as always|as usual)\b",
       "Refers to the usual payment details (nothing has changed)"),
    _r("genuine_mpesa_template", "safe", -30,
       r"\b(?=[A-Z0-9]*\d)[A-Z0-9]{10} Confirmed\b.{0,200}(New M-?PESA balance|Transaction cost|M-?PESA balance)",
       "Matches the official M-Pesa confirmation format", flags=re.S),
]

# Minimum final score when these fire, regardless of the ML model.
FLOOR_RULES = {"pin_request": 80, "advance_fee": 70}

# Words that suggest the sender claims to be an organisation.
ORG_CLAIM = re.compile(
    r"\b(safaricom|m-?pesa|kra|equity|kcb|co-?op|ncba|stanbic|sha|nhif|nssf|huduma|ntsa|ecitizen)\b", re.I
)
