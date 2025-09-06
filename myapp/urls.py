from django.contrib.auth import views as auth_views
from rest_framework import routers
from django.urls import path, include
from .views.customer import (
    dashboard_view,
    customer_view,
    create,
    update,
    delete_customer,
    CustomerViewSet,
    bulk_delete_customers,
    check_email,
)
from .views.admin import (
    RegisterView,
)
from .forms.auth import CustomAuthenticationForm

router = routers.DefaultRouter()
router.register(r"customers", CustomerViewSet)


urlpatterns = [
    path(
        "",
        auth_views.LoginView.as_view(
            template_name="admin/login.html",
            authentication_form=CustomAuthenticationForm,
            redirect_authenticated_user=True,
        ),
        name="login",
    ),
    path("api/", include(router.urls)),
    path("signup/", RegisterView.as_view(), name="signup"),
    path("dashboard/", dashboard_view, name="dashboard"),
    path("customers/", customer_view, name="customer"),
    path("customers/create/", create, name="add_customer"),
    path("customers/<int:id>/update/", update, name="update_customer"),
    path("customers/<int:id>/delete/", delete_customer, name="delete_customer"),
    path("customers/check-email/", check_email, name="check_email"),
    path("customers/bulk-delete/", bulk_delete_customers, name="bulk_delete_customers"),
    path("logout/", auth_views.LogoutView.as_view(next_page="login"), name="logout"),
]
