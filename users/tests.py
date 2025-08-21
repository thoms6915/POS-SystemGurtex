from django.test import TestCase
from django.contrib.auth import get_user_model
from .models import Role

User = get_user_model()

class UserModelTest(TestCase):

    def test_create_user(self):
        """Test creating a new user is successful."""
        user = User.objects.create_user(
            username='testuser',
            password='password123',
            email='test@example.com'
        )
        self.assertEqual(user.username, 'testuser')
        self.assertEqual(user.email, 'test@example.com')
        self.assertTrue(user.check_password('password123'))
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_create_superuser(self):
        """Test creating a new superuser is successful."""
        admin_user = User.objects.create_superuser(
            username='admin',
            password='password123',
            email='admin@example.com'
        )
        self.assertEqual(admin_user.username, 'admin')
        self.assertTrue(admin_user.is_staff)
        self.assertTrue(admin_user.is_superuser)

    def test_user_role_assignment(self):
        """Test assigning a role to a user."""
        # The Role model uses specific IDs. We can create them for the test.
        owner_role = Role.objects.create(id=Role.OWNER)

        user = User.objects.create_user(username='testroleuser', password='password123')
        user.role = owner_role
        user.save()

        refetched_user = User.objects.get(username='testroleuser')
        self.assertIsNotNone(refetched_user.role)
        self.assertEqual(refetched_user.role.id, Role.OWNER)
        self.assertEqual(str(refetched_user.role), 'Owner')
