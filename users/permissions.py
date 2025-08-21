from rest_framework.permissions import BasePermission, SAFE_METHODS
from .models import Role

class IsOwner(BasePermission):
    """
    Custom permission to only allow owners of an object to edit it.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role and request.user.role.id == Role.OWNER)

class IsOwnerOrManager(BasePermission):
    """
    Custom permission to allow owners or managers.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role and request.user.role.id in [Role.OWNER, Role.MANAGER])

class IsCashier(BasePermission):
    """
    Custom permission for cashiers.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role and request.user.role.id == Role.CASHIER)

class IsAuthenticatedAndReadOnly(BasePermission):
    """
    Allows authenticated users for read-only actions.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.method in SAFE_METHODS)

class IsOwnerOrManagerForWrite(BasePermission):
    """
    Allows write access to Owners or Managers, and read access to any authenticated user.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in SAFE_METHODS:
            return True # Allow read-only for any authenticated user
        # Write permissions are only allowed for Owner or Manager.
        return request.user.role and request.user.role.id in [Role.OWNER, Role.MANAGER]
