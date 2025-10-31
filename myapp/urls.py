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
# ✨ 1. IMPORT THE NEW CATEGORY VIEWS
from .views.category import (
    CategoryViewSet,
    category_list,
    create_category,
    update_category,
    delete_category,
    delete_subcategory,
    bulk_delete_categories,
    bulk_delete_subcategories,
    check_category_name,
)
from .forms.auth import CustomAuthenticationForm

router = routers.DefaultRouter()
router.register(r"customers", CustomerViewSet)
router.register(r"categories", CategoryViewSet)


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

    #category
    path("categories/", category_list, name="category_list"),
    path("categories/create/", create_category, name="add_category"),
    path("categories/<int:id>/update/", update_category, name="update_category"),
    path("categories/<int:id>/delete/", delete_category, name="delete_category"),
    path("categories/subcategory/<int:id>/delete/", delete_subcategory, name="delete_subcategory"),
    path("categories/subcategories/bulk-delete/", bulk_delete_subcategories, name="bulk_delete_subcategories"),
    path("categories/bulk-delete/", bulk_delete_categories, name="bulk_delete_categories"),
    path("categories/check-name/", check_category_name, name="check_category_name"), 


    path("logout/", auth_views.LogoutView.as_view(next_page="login"), name="logout"),
]
