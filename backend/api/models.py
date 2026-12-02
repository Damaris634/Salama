from django.db import models
from django.contrib.auth.models import User


class Report(models.Model):
    class Category(models.TextChoices):
        MPESA_REVERSAL = "mpesa_reversal", "M-Pesa Reversal"
        LANDLORD_RENT = "landlord_rent", "Landlord / Rent"
        FAKE_LOAN = "fake_loan", "Fake Loan / Fuliza"
        FAKE_JOB = "fake_job", "Fake Job Offer"
        IMPERSONATION = "impersonation", "Bank / KRA / Safaricom"
        PIN_OTP = "pin_otp", "PIN / OTP Phishing"
        OTHER = "other", "Other Scam"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        VERIFIED = "verified", "Verified"
        REJECTED = "rejected", "Rejected"

    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name="reports")
    title = models.CharField(max_length=140)
    category = models.CharField(
        max_length=32,
        choices=Category.choices,
        default=Category.MPESA_REVERSAL,
    )
    phone_or_till = models.CharField(max_length=60, blank=True, default="")
    message_text = models.TextField()
    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.get_category_display()} - {self.title}"


class MessageCheck(models.Model):
    class Verdict(models.TextChoices):
        SAFE = "safe", "Safe"
        SUSPICIOUS = "suspicious", "Suspicious"
        SCAM = "scam", "Scam"

    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="message_checks",
    )
    message_text = models.TextField()
    risk_score = models.PositiveSmallIntegerField(default=0)
    verdict = models.CharField(
        max_length=16,
        choices=Verdict.choices,
        default=Verdict.SAFE,
    )
    category_label = models.CharField(max_length=80, blank=True, default="General")
    reasons = models.JSONField(default=list)
    advice = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.verdict.upper()} ({self.risk_score}) - {self.message_text[:35]}"