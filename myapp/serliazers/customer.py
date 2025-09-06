# serializers.py
from rest_framework import serializers
from ..models.customer import CustomerModel


class CustomerSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(read_only=True)

    class Meta:
        model = CustomerModel
        fields = "__all__"
        datatables_always_serialize = ("id", "name", "email")
