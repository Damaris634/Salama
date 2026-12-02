from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Report, MessageCheck


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "password"]
        extra_kwargs = {"password": {"write_only": True}}

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user


class ReportSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source="get_category_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    author_username = serializers.CharField(source="author.username", read_only=True)

    class Meta:
        model = Report
        fields = [
            "id",
            "title",
            "category",
            "category_display",
            "phone_or_till",
            "message_text",
            "status",
            "status_display",
            "created_at",
            "author",
            "author_username",
        ]
        read_only_fields = ["author", "author_username", "status", "status_display", "created_at"]


class MessageCheckSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageCheck
        fields = [
            "id",
            "message_text",
            "risk_score",
            "verdict",
            "category_label",
            "reasons",
            "advice",
            "created_at",
        ]
        read_only_fields = ["risk_score", "verdict", "category_label", "reasons", "advice", "created_at"]