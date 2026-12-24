def filter_by_owner(user, queryset, field="owner"):
    if not user.is_authenticated:
        return queryset.none()
    return queryset.filter(**{field: user})
