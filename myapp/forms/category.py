from django import forms
from django.forms import inlineformset_factory
from ..models.category import Category

class ParentCategoryForm(forms.ModelForm):
    """Form for the main parent category."""
    class Meta:
        model = Category
        fields = ['name']
        widgets = {
            'name': forms.TextInput(attrs={
                'class': 'form-control form-control-solid',
                'placeholder': 'Enter category name (e.g., Cars)'
            })
        }

    def is_valid(self):
        """
        ✨ Override the default is_valid method to add the 'is-invalid' class
        to fields with errors after validation has occurred.
        """
        # Run the default validation first.
        valid = super().is_valid()
        
        # If the form is not valid, iterate through the fields that have errors.
        if not valid:
            for field_name in self.errors:
                field = self.fields.get(field_name)
                if field:
                    # Get the existing classes and append 'is-invalid'.
                    classes = field.widget.attrs.get('class', '')
                    field.widget.attrs['class'] = f'{classes} is-invalid'
        
        return valid

class SubCategoryForm(forms.ModelForm):
    """Form for each subcategory (option) inside the formset."""
    class Meta:
        model = Category
        fields = ['name']
        widgets = {
            'name': forms.TextInput(attrs={
                'class': 'form-control form-control-solid',
                'placeholder': 'Enter option name'
            })
        }

    def is_valid(self):
        """
        ✨ Override the default is_valid method for the same reason as the parent form.
        """
        valid = super().is_valid()
        if not valid:
            for field_name in self.errors:
                field = self.fields.get(field_name)
                if field:
                    classes = field.widget.attrs.get('class', '')
                    field.widget.attrs['class'] = f'{classes} is-invalid'
        return valid

# Factory that generates a set of subcategory forms.
SubCategoryFormSet = inlineformset_factory(
    Category,
    Category,
    form=SubCategoryForm,
    fk_name='parent',
    extra=0, # We control adding new forms with JavaScript
    can_delete=True,
    min_num=0 # Allow creating a category with zero initial options
)
