from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import filters, generics, mixins, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, BasePermission
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from . import serializers as s
from .models import *

class IsStaf(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)

class EnamPerHalaman(PageNumberPagination):
    page_size = 6

class Publik(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    authentication_classes = []

class ProfilView(generics.RetrieveAPIView):
    serializer_class = s.ProfilSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    def get_object(self): return get_object_or_404(Profil)

class PengurusViewSet(Publik):
    queryset, serializer_class = Pengurus.objects.all(), s.PengurusSerializer

class LayananViewSet(Publik):
    queryset, serializer_class = Layanan.objects.all(), s.LayananSerializer
    lookup_field = "slug"

class TautanViewSet(Publik):
    queryset, serializer_class = Tautan.objects.all(), s.TautanSerializer

class BeritaViewSet(Publik):
    serializer_class, lookup_field = s.BeritaSerializer, "slug"
    pagination_class = EnamPerHalaman
    filter_backends, search_fields = [filters.SearchFilter], ["judul", "isi"]
    def get_queryset(self): return Berita.objects.terbit()

class AgendaViewSet(Publik):
    queryset, serializer_class = Agenda.objects.all(), s.AgendaSerializer
    def get_queryset(self):
        qs, waktu = Agenda.objects.all(), self.request.query_params.get("waktu")
        if waktu == "selesai":
            return qs.filter(waktu_mulai__lt=timezone.now()).order_by("-waktu_mulai")
        if waktu == "akan-datang":
            qs = qs.filter(waktu_mulai__gte=timezone.now())
        return qs.order_by("waktu_mulai")

class PesanView(generics.CreateAPIView):
    serializer_class = s.PesanSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes, throttle_scope = [ScopedRateThrottle], "pesan"

class KelolaBerita(viewsets.ModelViewSet):
    queryset, serializer_class = Berita.objects.all(), s.BeritaSerializer
    permission_classes, pagination_class = [IsStaf], EnamPerHalaman

class KelolaPesan(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset, serializer_class = Pesan.objects.all(), s.PesanSerializer
    permission_classes = [IsStaf]
    @action(detail=True, methods=["post"])
    def dibaca(self, request, pk=None):
        obj = self.get_object()
        obj.dibaca = True
        obj.save(update_fields=["dibaca"])
        return Response(self.get_serializer(obj).data)
