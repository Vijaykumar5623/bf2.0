from django.urls import path
from .views import issue_document, verify_document

urlpatterns = [
    path("issue", issue_document, name="issue-document"),
    path("verify", verify_document, name="verify-document"),
]
