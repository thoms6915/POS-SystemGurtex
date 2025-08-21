from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
from .models import Sale
from .serializers import SaleSerializer
from configuration.models import StoreConfiguration
from users.permissions import IsOwnerOrManager

class SaleViewSet(viewsets.ModelViewSet):
    queryset = Sale.objects.all().order_by('-timestamp')
    serializer_class = SaleSerializer

    def get_permissions(self):
        """
        Instantiates and returns the list of permissions that this view requires.
        """
        if self.action in ['update', 'partial_update', 'destroy']:
            self.permission_classes = [IsOwnerOrManager]
        else:
            # For list, retrieve, create
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        if hasattr(user, 'role') and user.role and user.role.id in [1, 2]:
             return Sale.objects.all().order_by('-timestamp')
        return Sale.objects.filter(cashier=user).order_by('-timestamp')

    def perform_create(self, serializer):
        serializer.save()

    @action(detail=True, methods=['post'], url_path='send-receipt')
    def send_receipt(self, request, pk=None):
        # ... (rest of the method is the same)
        sale = self.get_object()
        email_to = request.data.get('email')

        if not email_to:
            return Response({'error': 'Email address is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            config = StoreConfiguration.get_solo()
            context = {'sale': sale, 'config': config}
            html_message = render_to_string('receipts/email_receipt.html', context)
            from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@fusionpos.com')

            send_mail(
                subject=f'Your Receipt from {config.store_name} (Sale #{sale.id})',
                message='This is your receipt.',
                from_email=from_email,
                recipient_list=[email_to],
                html_message=html_message,
                fail_silently=False,
            )
            return Response({'status': 'Email sent successfully.'}, status=status.HTTP_200_OK)
        except Exception as e:
            print(f"Error sending email: {e}")
            return Response({'error': 'Failed to send email.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
