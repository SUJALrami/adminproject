from django.shortcuts import render
from rest_framework.decorators import api_view
from rest_framework.response import Response
from ..models.customer import CustomerModel
from ..serliazers.customer import CustomerSerializer
from rest_framework import viewsets
from django.contrib.auth.decorators import login_required
from rest_framework_datatables.pagination import DatatablesPageNumberPagination
from rest_framework_datatables.filters import DatatablesFilterBackend


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = CustomerModel.objects.all()
    serializer_class = CustomerSerializer()
    pagination_class = DatatablesPageNumberPagination
    print(pagination_class)
    filter_backends = (DatatablesFilterBackend,)


@api_view(["POST"])
def add_customer(request):
    serializer = CustomerSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"success": True})
    return Response({"success": False, "errors": serializer.errors})


@login_required
def dashboard_view(request):
    return render(request, "dashboard.html")


@login_required
def customer_view(request):
    return render(request, "customers/index.html")
