import os
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import SimpleRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from web import views as v

r = SimpleRouter()
for nama, vs in [("pengurus", v.PengurusViewSet), ("layanan", v.LayananViewSet),
                 ("berita", v.BeritaViewSet), ("agenda", v.AgendaViewSet), ("tautan", v.TautanViewSet)]:
    r.register(nama, vs, basename=nama)
r.register("kelola/berita", v.KelolaBerita, basename="kelola-berita")
r.register("kelola/pesan", v.KelolaPesan, basename="kelola-pesan")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/profil/", v.ProfilView.as_view()),
    path("api/pesan/", v.PesanView.as_view()),
    path("api/auth/token/", TokenObtainPairView.as_view()),
    path("api/auth/token/refresh/", TokenRefreshView.as_view()),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema")),
    path("api/", include(r.urls)),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

if os.getenv("LOCAL_DOCKER"):
    from django.urls import re_path
    from django.views.static import serve
    urlpatterns += [re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT})]
