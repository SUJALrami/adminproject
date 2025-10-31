# from django.db import models
# from django.core.exceptions import ValidationError

# class Category(models.Model):
#     """
#     This model represents a category, which can either be a parent category
#     or a subcategory (option) linked to a parent.
#     """
#     name = models.CharField(
#         max_length=100,
#         help_text="The name of the category or subcategory."
#     )
    
#     # This is the key field for the parent-child relationship.
#     # A Category can have another Category as its parent.
#     # If 'parent' is null, it's a top-level (parent) category.
#     # If 'parent' is not null, it's a subcategory.
#     parent = models.ForeignKey(
#         'self', 
#         on_delete=models.CASCADE, 
#         null=True, 
#         blank=True, 
#         related_name='subcategories',
#         help_text="Select a parent to make this a subcategory. Leave blank for a main category."
#     )

#     class Meta:
#         db_table = "categories"  # A more standard table name
#         verbose_name_plural = "Categories"
#         # This constraint ensures that no two subcategories under the same parent can have the same name.
#         # It also ensures that all top-level parent categories have unique names.
#         unique_together = ('parent', 'name')

#     def __str__(self):
#         """
#         Provides a clear, readable representation of the category in the Django admin,
#         e.g., "Cars -> SUV".
#         """
#         if self.parent:
#             return f"{self.parent.name} -> {self.name}"
#         return self.name

#     def clean(self):
#         """
#         Adds custom validation logic that runs before saving the model.
#         """
#         # Rule 1: A category cannot be its own parent.
#         # The `self.pk is not None` check ensures this only runs on existing objects being updated.
#         if self.pk is not None and self.parent and self.parent.pk == self.pk:
#             raise ValidationError("A category cannot be its own parent.")
            
#         # Rule 2: A top-level category cannot have the same name as an existing subcategory, and vice-versa.
#         # This prevents potential confusion.
#         if self.parent is None: # This is a parent category
#             if Category.objects.filter(name=self.name, parent__isnull=False).exists():
#                 raise ValidationError(f"A subcategory with the name '{self.name}' already exists.")
#         else: # This is a subcategory
#             if Category.objects.filter(name=self.name, parent__isnull=True).exists():
#                  raise ValidationError(f"A parent category with the name '{self.name}' already exists.")

#     # These are helper properties to make it easy to check the type of category in other parts of the code.
#     @property
#     def is_parent(self):
#         return self.parent is None

#     @property
#     def is_child(self):
#         return self.parent is not None

from django.db import models
from django.core.exceptions import ValidationError

class Category(models.Model):
    """
    This model represents a category, which can either be a parent category
    or a subcategory (option) linked to a parent.
    """
    name = models.CharField(
        max_length=100,
        help_text="The name of the category or subcategory."
    )
    
    parent = models.ForeignKey(
        'self', 
        on_delete=models.CASCADE, 
        null=True, 
        blank=True, 
        related_name='subcategories',
        help_text="Select a parent to make this a subcategory. Leave blank for a main category."
    )

    class Meta:
        db_table = "categories"
        verbose_name_plural = "Categories"
        unique_together = ('parent', 'name')

    def __str__(self):
        if self.parent:
            return f"{self.parent.name} -> {self.name}"
        return self.name

    def clean(self):
        """
        ✨ Adds custom validation to ensure names are unique at their level (parent or subcategory).
        This provides more user-friendly error messages than the database constraint alone.
        """
        super().clean()
        
        # Prepare a queryset to check for existing categories with the same name and parent.
        # `name__iexact` makes the check case-insensitive (e.g., "Cars" matches "cars").
        qs = Category.objects.filter(parent=self.parent, name__iexact=self.name)
        
        # If we are updating an existing category, we must exclude it from the check.
        if self.pk:
            qs = qs.exclude(pk=self.pk)
            
        # If any other category exists with this name and parent, raise a validation error.
        if qs.exists():
            if self.parent:
                # This is a subcategory (option)
                raise ValidationError(
                    {'name': f"The option '{self.name}' already exists in the '{self.parent.name}' category."}
                )
            else:
                # This is a parent category
                raise ValidationError(
                    {'name': f"The category '{self.name}' already exists."}
                )

    @property
    def is_parent(self):
        return self.parent is None

    @property
    def is_child(self):
        return self.parent is not None

