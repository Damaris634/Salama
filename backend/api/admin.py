from django.contrib import admin
from .models import Report, MessageCheck


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "title",
        "category",
        "phone_or_till",
        "status",
        "author",
        "created_at",
    )
    list_filter = ("status", "category", "created_at")
    search_fields = ("title", "message_text", "phone_or_till", "author__username")
    ordering = ("-created_at",)
    list_editable = ("status",)  # Allows quick verification/rejection right from the list view


@admin.register(MessageCheck)
class MessageCheckAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "verdict",
        "risk_score",
        "category_label",
        "user",
        "created_at",
    )
    list_filter = ("verdict", "category_label", "created_at")
    search_fields = ("message_text", "category_label", "user__username")
    readonly_fields = (
        "user",
        "message_text",
        "risk_score",
        "verdict",
        "category_label",
        "reasons",
        "advice",
        "created_at",
    )
    ordering = ("-created_at",)