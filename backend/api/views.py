import re
from django.conf import settings
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from .models import MessageCheck, Report
from .serializers import MessageCheckSerializer, ReportSerializer, UserSerializer


@api_view(["POST"])
@permission_classes([AllowAny])
def request_password_reset(request):
    email = (request.data.get("email") or "").strip().lower()
    if not email:
        return Response({"email": ["Please enter your email address."]}, status=status.HTTP_400_BAD_REQUEST)

    generic_msg = {
        "detail": "If an account with that email exists, a password reset link has been sent."
    }

    user = User.objects.filter(email__iexact=email, is_active=True).first()
    if user and user.has_usable_password():
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:5173").rstrip("/")
        reset_link = f"{frontend_url}/reset-password/{uid}/{token}"

        send_mail(
            subject="Reset your Salama Shield password",
            message=(
                f"Hi {user.username},\n\n"
                f"Use the link below to reset your Salama Shield password:\n{reset_link}\n\n"
                f"If you did not request this, you can safely ignore this email."
            ),
            from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@salamashield.local"),
            recipient_list=[user.email],
            fail_silently=False,
        )

    return Response(generic_msg, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([AllowAny])
def confirm_password_reset(request):
    uid = (request.data.get("uid") or "").strip()
    token = (request.data.get("token") or "").strip()
    new_password = request.data.get("new_password") or ""

    if not uid or not token or not new_password:
        return Response(
            {"detail": "uid, token, and new_password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(new_password) < 8:
        return Response(
            {"new_password": ["Password must be at least 8 characters long."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        user_id = urlsafe_base64_decode(uid).decode()
        user = User.objects.get(pk=user_id, is_active=True)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response({"detail": "Invalid or expired reset link."}, status=status.HTTP_400_BAD_REQUEST)

    if not default_token_generator.check_token(user, token):
        return Response({"detail": "Invalid or expired reset link."}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save()
    return Response({"detail": "Password has been reset successfully."}, status=status.HTTP_200_OK)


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

    raw_score = raw.get("risk_score", raw.get("score"))
    try:
        score = int(round(float(raw_score)))
        has_valid_score = True
    except (TypeError, ValueError):
        score = 0
        has_valid_score = False
    score = max(0, min(100, score))

    normalized_verdict = (
        str(raw.get("verdict") or "")
        .strip()
        .lower()
        .replace("-", "_")
        .replace(" ", "_")
    )
    verdict_map = {
        "safe": MessageCheck.Verdict.SAFE,
        "legit": MessageCheck.Verdict.SAFE,
        "legitimate": MessageCheck.Verdict.SAFE,
        "benign": MessageCheck.Verdict.SAFE,
        "low_risk": MessageCheck.Verdict.SAFE,
        "suspicious": MessageCheck.Verdict.SUSPICIOUS,
        "medium_risk": MessageCheck.Verdict.SUSPICIOUS,
        "caution": MessageCheck.Verdict.SUSPICIOUS,
        "scam": MessageCheck.Verdict.SCAM,
        "high_risk": MessageCheck.Verdict.SCAM,
        "fraud": MessageCheck.Verdict.SCAM,
        "phishing": MessageCheck.Verdict.SCAM,
    }

    if normalized_verdict in verdict_map:
        verdict = verdict_map[normalized_verdict]
    elif has_valid_score:
        if score >= 60:
            verdict = MessageCheck.Verdict.SCAM
        elif score >= 30:
            verdict = MessageCheck.Verdict.SUSPICIOUS
        else:
            verdict = MessageCheck.Verdict.SAFE
    else:
        verdict = MessageCheck.Verdict.SUSPICIOUS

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
        if verdict == MessageCheck.Verdict.SCAM:
            advice = "Do not send money, share your PIN/OTP, or click suspicious links without verifying."
        elif verdict == MessageCheck.Verdict.SUSPICIOUS:
            advice = "Treat with caution. Double-check the sender and confirm any request before taking action."
        else:
            advice = "Looks routine, but always protect your PIN and OTP and verify unfamiliar requests."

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