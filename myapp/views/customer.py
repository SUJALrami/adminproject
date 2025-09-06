from django.shortcuts import render, redirect, get_object_or_404
from rest_framework.decorators import api_view
from rest_framework.response import Response
from ..models.customer import CustomerModel
from ..serliazers.customer import CustomerSerializer
from rest_framework import viewsets
from django.contrib.auth.decorators import login_required
from rest_framework_datatables.pagination import DatatablesPageNumberPagination
from rest_framework_datatables.filters import DatatablesFilterBackend
from ..forms.customerform import CustomerForm
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_protect
from django.db import DatabaseError
from django.contrib import messages
import json

class CustomerViewSet(viewsets.ModelViewSet):
    queryset = CustomerModel.objects.all().order_by("-id")
    serializer_class = CustomerSerializer
    pagination_class = DatatablesPageNumberPagination
    filter_backends = (DatatablesFilterBackend,)


@csrf_protect
def bulk_delete_customers(request):
    if request.method == "POST":
        data = json.loads(request.body)
        ids = data.get("ids", [])
        CustomerModel.objects.filter(id__in=ids).delete()
        return JsonResponse({"success": True})
    return JsonResponse({"success": False}, status=400)


def check_email(request):
    email = request.GET.get("email")
    customer_id = request.GET.get("id")

    qs = CustomerModel.objects.filter(email=email)
    if customer_id:  # ignore current customer on update
        qs = qs.exclude(id=customer_id)

    exists = qs.exists()

    return JsonResponse({"valid": not exists})


def create(request):
    try:
        if request.method == "POST":
            print("POST DATA:", request.POST)

            form = CustomerForm(request.POST)

            if form.is_valid():
                try:
                    # form.save()  # attempt DB save
                    customer = form.save(commit=False)  # don’t save yet
                    customer.status = request.POST.get("status", "inactive")
                    customer.save()
                    messages.success(request, "Customer added successfully!")
                    return redirect("customer")
                except DatabaseError as e:
                    form.add_error(None, f"Database error: {e}")
        else:
            form = CustomerForm()
    except Exception as e:
        form = CustomerForm()
        form.add_error(None, f"Unexpected error: {e}")
    return render(request, "customers/form.html", {"form": form})


def update(request, id):
    customer = get_object_or_404(CustomerModel, pk=id)

    if request.method == "POST":
        print("POST DATA:", request.POST)
        form = CustomerForm(request.POST, instance=customer)
        if form.is_valid():
            # form.save()
            customer = form.save(commit=False)
            customer.status = request.POST.get("status", "inactive")
            customer.save()
            messages.success(request, "Customer updated successfully!")
            return redirect("customer")
    else:
        form = CustomerForm(instance=customer)
    return render(request, "customers/form.html", {"form": form, "customer": customer})


def delete_customer(request, id):
    customer = get_object_or_404(CustomerModel, pk=id)
    if request.method == "POST":
        customer.delete()
        messages.success(request, "Customer deleted successfully!")
        return redirect("customer")  # Go back to list page
    return redirect("customer")


@login_required
def dashboard_view(request):
    return render(request, "dashboard.html")


@login_required
def customer_view(request):
    return render(request, "customers/index.html")
