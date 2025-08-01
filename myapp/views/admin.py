from django.urls import reverse_lazy
from django.views.generic import CreateView
from ..forms.registartion import CustomUserCreationForm
from django.contrib.auth.decorators import login_required
from django.shortcuts import render


class RegisterView(CreateView):
    form_class = CustomUserCreationForm
    template_name = "admin/register.html"
    success_url = reverse_lazy("login")


