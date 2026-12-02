import re
from django.contrib.auth.models import User
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from .serializers import UserSerializer, ReportSerializer, MessageCheckSerializer
from .models import Report, MessageCheck

try:
    from detector.engine import analyze as _salama_analyze
except Exception:
    _salama_analyze = None


def _starter_score_message(text: str):
    """Fallback scorer when the full detector package or ML dependencies aren't loaded."""
    lower = text.lower()
    score = 0
    reasons = []
    category_label = "General Message"

    rules = [
        (r"\b(pin|otp|secret|password|namba ya siri)\b", 40, "Asks for PIN, OTP, or secret credentials", "PIN / OTP Phishing"),
        (r"\b(reverse|wrong number|sent by mistake|rudisha|tuma tena)\b", 35, "Mentions accidental transfer or reversal request", "M-Pesa Reversal"),
        (r"\b(landlord|caretaker|rent|paybill|till|nyumba|kodi)\b", 30, "References rent, landlord, or payment channel details", "Landlord / Rent"),
        (r"\b(loan|fuliza|limit|processing fee|registration fee|mkopo)\b", 30, "Mentions loan approval, limit boost, or upfront fee", "Fake Loan / Fuliza"),
        (r"\b(job|hiring|interview|offer letter|kazi|ajira)\b", 25, "Contains job offer or hiring claims", "Fake Job Offer"),
        (r"\b(kcb|equity|coop|ncba|absa|kra|safaricom|m-pesa)\b", 15, "Mentions a bank, KRA, or mobile operator", "Bank / KRA / Safaricom"),
        (r"\b(urgent|immediately|within \d+\s*(hour|hr|min|minutes)|suspended|blocked|expire)\b", 20, "Uses urgency or account-threat language", "Urgent / Threat"),
        (r"(https?://|bit\.ly|tinyurl|goo\.gl)", 25, "Includes a web or shortened link", "Suspicious Link"),
    ]

    for pattern, points, reason, cat in rules:
        if re.search(pattern, lower):
            score += points
            reasons.append(reason)
            if category_label == "General Message":
                category_label = cat

    score = min(score, 100)

    if score >= 60:
        verdict = MessageCheck.Verdict.SCAM
        advice = "Do not send money, click links, or share your PIN/OTP. Verify independently using an official number."
    elif score >= 30:
        verdict = MessageCheck.Verdict.SUSPICIOUS
        advice = "Treat with caution. Double-check the sender and confirm any request before taking action."
    else:
        verdict = MessageCheck.Verdict.SAFE
        reasons = reasons or ["No high-risk scam keywords or urgent payment demands detected"]
        advice = "Looks routine, but always protect your PIN and OTP and verify unfamiliar requests."

    return {
        "risk_score": score,
        "verdict": verdict,
        "category_label": category_label,
        "reasons": reasons,
        "advice": advice,
    }


def _normalize_detector_output(raw, fallback_text: str):
    if not isinstance(raw, dict):
        return _starter_score_message(fallback_text)

    verdict = str(raw.get("verdict") or "suspicious").strip().lower()
    if verdict not in ("safe", "suspicious", "scam"):
        verdict = "suspicious"

    raw_score = raw.get("risk_score", raw.get("score", 0))
    try:
        score = int(round(float(raw_score)))
    except (TypeError, ValueError):
        score = 0
    score = max(0, min(100, score))

    category_label = (
        raw.get("category_label")
        or raw.get("category")
        or "General Message"
    )

    reasons = raw.get("reasons")
    if isinstance(reasons, str):
        reasons = [reasons] if reasons.strip() else []
    elif not isinstance(reasons, list):
        reasons = []
    if not reasons:
        reasons = ["Analyzed by Salama Shield detector"]

    advice = (raw.get("advice") or "").strip()
    if not advice:
        advice = "Do not send money, share your PIN/OTP, or click suspicious links without verifying."

    return {
        "risk_score": score,
        "verdict": verdict,
        "category_label": str(category_label),
        "reasons": [str(r) for r in reasons],
        "advice": advice,
    }


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def report_list_create(request):
    if request.method == "GET":
        reports = Report.objects.filter(author=request.user)
        category = request.query_params.get("category")
        query = request.query_params.get("q")

        if category and category != "all":
            reports = reports.filter(category=category)
        if query:
            reports = reports.filter(
                Q(title__icontains=query)
                | Q(message_text__icontains=query)
                | Q(phone_or_till__icontains=query)
            )

        serializer = ReportSerializer(reports, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    serializer = ReportSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(author=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET", "PUT", "PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def report_detail_update_delete(request, pk):
    report = get_object_or_404(Report, pk=pk, author=request.user)

    if request.method == "GET":
        return Response(ReportSerializer(report).data, status=status.HTTP_200_OK)

    if request.method in ("PUT", "PATCH"):
        partial = request.method == "PATCH"
        serializer = ReportSerializer(report, data=request.data, partial=partial)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    report.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def check_message(request):
    message_text = (request.data.get("message_text") or "").strip()
    sender = (request.data.get("sender") or "").strip()

    if not message_text:
        return Response(
            {"message_text": ["Please provide a message to check."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if _salama_analyze is not None:
        try:
            raw_result = _salama_analyze(message_text, sender=sender)
            scored = _normalize_detector_output(raw_result, message_text)
        except TypeError:
            try:
                raw_result = _salama_analyze(message_text)
                scored = _normalize_detector_output(raw_result, message_text)
            except Exception:
                scored = _starter_score_message(message_text)
        except Exception:
            scored = _starter_score_message(message_text)
    else:
        scored = _starter_score_message(message_text)

    record = MessageCheck.objects.create(
        user=request.user,
        message_text=message_text,
        risk_score=scored["risk_score"],
        verdict=scored["verdict"],
        category_label=scored["category_label"],
        reasons=scored["reasons"],
        advice=scored["advice"],
    )
    serializer = MessageCheckSerializer(record)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def lookup_number(request):
    q = (request.query_params.get("q") or "").strip()
    if not q:
        return Response({"query": "", "count": 0, "reports": []}, status=status.HTTP_200_OK)

    matches = Report.objects.filter(
        Q(phone_or_till__icontains=q) | Q(message_text__icontains=q) | Q(title__icontains=q)
    )
    return Response(
        {
            "query": q,
            "count": matches.count(),
            "reports": ReportSerializer(matches[:10], many=True).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_user_info(request):
    return Response({"username": request.user.username}, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([AllowAny])
def create_user(request):
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)