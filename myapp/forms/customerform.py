# forms.py
from django import forms
from ..models.customer import Customers


class CustomerForm(forms.ModelForm):
    class Meta:
        model = Customers
        fields = "__all__"
        widgets = {
            "gender": forms.Select(attrs={"class": "form-select"}),
            "status": forms.Select(attrs={"class": "form-select"}),
        }
