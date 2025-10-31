# from rest_framework import serializers
# from ..models.category import Category

# class CategorySerializer(serializers.ModelSerializer):
#     """
#     Serializer for the Category model, used by the API to feed the DataTable.
#     """
#     # This field will return a list of subcategory names.
#     subcategories = serializers.StringRelatedField(many=True, read_only=True)
    
#     class Meta:
#         model = Category
#         fields = ['id', 'name', 'subcategories']
#         # This tells the DRF-Datatables package which fields to always include.
#         datatables_always_serialize = ("id", "name", "subcategories")
from rest_framework import serializers
from ..models.category import Category

class CategorySerializer(serializers.ModelSerializer):
    """
    This serializer prepares the Category data for the DataTable API.
    """
    # ✨ ADDED: This new field will be populated by the `get_options` method below.
    # It will contain a list of all subcategories for each parent category.
    options = serializers.SerializerMethodField()

    class Meta:
        model = Category
        # We need to provide the 'id', 'name', and our new 'options' field to the API.
        fields = ['id', 'name', 'options']
        datatables_always_serialize = ('id', 'name', 'options')

    def get_options(self, obj):
        """
        This method is called for each parent category object (`obj`).
        It retrieves all of its children (subcategories) and formats them as HTML badges.
        The `obj.subcategories.all()` query works because of the `related_name='subcategories'`
        we set in the Category model.
        """
        subcategories = obj.subcategories.all().order_by('name')
        
        if not subcategories.exists():
            return "<i>No options added</i>"
            
        # Create a styled HTML badge for each subcategory name.
        # This HTML will be rendered directly in the DataTable.
        options_html = "".join([
            f'<span class="badge badge-light-info fs-7 m-1">{sub.name}</span>'
            for sub in subcategories
        ])
        
        return options_html

