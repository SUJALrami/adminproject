from django.contrib.auth import views as auth_views
from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views.customer import (
    dashboard_view,
    customer_view,
    add_customer,
    CustomerViewSet,
)
from .views.admin import (
    RegisterView,
)
from .forms.auth import CustomAuthenticationForm

router = DefaultRouter()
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
    path("add-customer/", add_customer, name="add_customer"),
    path("logout/", auth_views.LogoutView.as_view(next_page="login"), name="logout"),
]
urlpatterns += router.urls