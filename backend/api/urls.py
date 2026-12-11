from django.urls import path
from . import views

urlpatterns = [
    path("reports/", views.report_list_create, name="report-list-create"),
    path("reports/<int:pk>/", views.report_detail_update_delete, name="report-detail"),
    path("check/", views.check_message, name="check-message"),
    path("numbers/", views.lookup_number, name="lookup-number"),
    path("user/info/", views.get_user_info, name="user-info"),
    path("auth/password-reset/", views.request_password_reset, name="password_reset_request"),
    path("auth/password-reset/confirm/", views.confirm_password_reset, name="password_reset_confirm"),
]