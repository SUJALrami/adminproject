from django.shortcuts import render, redirect, get_object_or_404
from rest_framework import viewsets
from django.http import JsonResponse
from ..models.category import Category
from ..serliazers.category import CategorySerializer
from ..forms.category import ParentCategoryForm, SubCategoryFormSet
from rest_framework_datatables.pagination import DatatablesPageNumberPagination
from rest_framework_datatables.filters import DatatablesFilterBackend
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_protect
import json

class CategoryViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows parent categories to be viewed.
    """
    queryset = Category.objects.filter(parent__isnull=True).order_by("-id")
    serializer_class = CategorySerializer
    pagination_class = DatatablesPageNumberPagination
    filter_backends = (DatatablesFilterBackend,)


@login_required
def category_list(request):
    """Renders the page with the list of parent categories."""
    return render(request, "categories/index.html")

@login_required
def create_category(request):
    """ Handles the creation of a new parent category and its subcategories. """
    if request.method == 'POST':
        form = ParentCategoryForm(request.POST)
        
        # ✨ FIX: Validate the parent form first.
        if form.is_valid():
            # Save the parent category to the database immediately. This gives it an ID.
            parent_category = form.save()
            
            # Now, instantiate the formset with the POST data and the SAVED parent instance.
            formset = SubCategoryFormSet(request.POST, instance=parent_category)
            
            if formset.is_valid():
                # If the subcategories are also valid, save them.
                formset.save()
                messages.success(request, "Category and options created successfully!")
                return redirect('category_list')
            else:
                # If formset is invalid, we should delete the parent we just created to avoid leaving orphaned data.
                parent_category.delete()
                # Fall through to render the form with formset errors.
        
        # If the parent form was invalid, create an empty formset to render the template correctly.
        else:
            formset = SubCategoryFormSet(request.POST, instance=Category())

    else: # GET request
        form = ParentCategoryForm()
        formset = SubCategoryFormSet(instance=Category())

    context = {
        'form': form,
        'formset': formset
    }
    return render(request, 'categories/form.html', context)

@login_required
def update_category(request, id):
    """Handles updating an existing parent category and its subcategories."""
    parent = get_object_or_404(Category, pk=id, parent__isnull=True)
    
    if request.method == 'POST':
        form = ParentCategoryForm(request.POST, instance=parent)
        formset = SubCategoryFormSet(request.POST, instance=parent)
        
        if form.is_valid() and formset.is_valid():
            form.save()
            formset.save()
            messages.success(request, "Category updated successfully!")
            return redirect('category_list')
    else:
        form = ParentCategoryForm(instance=parent)
        formset = SubCategoryFormSet(instance=parent)
        
    context = {
        'form': form,
        'formset': formset,
        'category': parent
    }
    return render(request, 'categories/form.html', context)

@csrf_protect
@require_POST
@login_required
def delete_subcategory(request, id):
    """
    Handles the deletion of a single subcategory via an AJAX request.
    """
    try:
        # Find the subcategory by its ID and ensure it is a subcategory
        subcategory = get_object_or_404(Category, pk=id, parent__isnull=False)
        subcategory.delete()
        return JsonResponse({'success': True, 'message': 'Option deleted successfully.'})
    except Category.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'Option not found.'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)
    
@login_required
def delete_category(request, id):
    """Deletes a parent category. The CASCADE setting in the model will also delete its subcategories."""
    category = get_object_or_404(Category, pk=id)
    if request.method == "POST":
        category.delete()
        messages.success(request, "Category deleted successfully!")
        return redirect("category_list")
    return redirect("category_list")

@csrf_protect
@require_POST
@login_required
def bulk_delete_categories(request):
    """
    Handles the bulk deletion of multiple categories via an AJAX request.
    """
    try:
        data = json.loads(request.body)
        ids = data.get("ids", [])
        if not ids:
            return JsonResponse({'success': False, 'message': 'No category IDs provided.'}, status=400)
        
        # Delete all categories with the provided IDs
        Category.objects.filter(id__in=ids, parent__isnull=True).delete()
        
        return JsonResponse({"success": True, "message": "Selected categories have been deleted."})
    except json.JSONDecodeError:
        return JsonResponse({'success': False, 'message': 'Invalid JSON.'}, status=400)
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)

@csrf_protect
@require_POST
@login_required
def bulk_delete_subcategories(request):
    """
    Handles the bulk deletion of multiple subcategories via an AJAX request from the edit form.
    """
    try:
        data = json.loads(request.body)
        ids = data.get("ids", [])
        if not ids:
            return JsonResponse({'success': False, 'message': 'No option IDs provided.'}, status=400)
        
        # Ensure we only delete subcategories (options) and not parent categories
        Category.objects.filter(id__in=ids, parent__isnull=False).delete()
        
        return JsonResponse({"success": True, "message": "Selected options have been deleted."})
    except json.JSONDecodeError:
        return JsonResponse({'success': False, 'message': 'Invalid JSON.'}, status=400)
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)}, status=500)

def check_category_name(request):
    """
    Checks if a category name already exists in the database.
    This is used for the FormValidation remote validator.
    """
    name = request.GET.get('name', None)
    category_id = request.GET.get('id', None)

    if name is None:
        # The library expects a 'valid' key in the response
        return JsonResponse({'valid': False, 'message': 'Name not provided.'})

    # Base query to find categories with the same name (case-insensitive)
    query = Category.objects.filter(name__iexact=name)

    # If we are UPDATING an existing category, we must exclude it from the check
    # so it doesn't find itself and report that it already exists.
    if category_id:
        query = query.exclude(pk=category_id)

    # The FormValidation remote validator expects a JSON response with a 'valid' key.
    # If the query finds an existing category, `query.exists()` is True, so it is NOT valid.
    is_valid = not query.exists()

    return JsonResponse({'valid': is_valid})