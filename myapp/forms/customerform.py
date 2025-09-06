# forms.py
from django import forms
from ..models.customer import CustomerModel


class CustomerForm(forms.ModelForm):
    class Meta:
        model = CustomerModel
        fields = "__all__"
        widgets = {
            "name": forms.TextInput(
                attrs={
                    # "required": False,
                    "class": "form-control form-control-solid",
                    "name": "name",
                    "placeholder": "Enter Name",
                }
            ),
            "email": forms.EmailInput(
                attrs={
                    # "required": False,
                    "class": "my-email-class form-control form-control-solid",
                    "name": "email",
                    "placeholder": "Enter Email",
                }
            ),
            # "status": forms.CheckboxInput(attrs={"class": "form-check-input"}),
        }

    def clean_email(self):
        email = self.cleaned_data.get("email")
        instance = getattr(self, "instance", None)

        # Check if email exists in DB (excluding current record on update)
        qs = CustomerModel.objects.filter(email=email)
        if instance and instance.pk:
            qs = qs.exclude(pk=instance.pk)

        print("Checking email:", email, "Existing:", qs.exists())

        if qs.exists():
            raise forms.ValidationError(
                "This email is already in use. Please use another one."
            )
        return email

    # def __init__(self, *args, **kwargs):
    #     super().__init__(*args, **kwargs)
    #     # Remove HTML 'required' from all fields
    #     for field in self.fields.values():
    #         field.required = False
    #         field.widget.attrs.pop("required", None)

    # def clean(self):
    #     cleaned_data = super().clean()
    #     name = cleaned_data.get("name")
    #     email = cleaned_data.get("email")

    #     if not name and not email:
    #         # Add error messages
    #         self.add_error("name", "Please enter your name or email.")
    #         self.add_error("email", "Please enter your name or email.")
    #     for field_name in self.errors:
    #         css = self.fields[field_name].widget.attrs.get("class", "")
    #         self.fields[field_name].widget.attrs["class"] = f"{css} is-invalid".strip()

    #     return cleaned_data
