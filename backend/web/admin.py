from django.contrib import admin
from .models import *

admin.site.site_header = admin.site.site_title = "Admin Website SMP Muhammadiyah 2 Masaran"

@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ["nama", "jenis", "telepon", "email"]
    def has_add_permission(self, request): return not Profil.objects.exists()
    def has_delete_permission(self, request, obj=None): return False

@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ["nama", "jabatan", "periode", "urutan"]
    search_fields = ["nama", "jabatan"]

@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ["nama", "ringkasan", "urutan"]
    search_fields = ["nama"]
    prepopulated_fields = {"slug": ["nama"]}

@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ["judul", "status", "tanggal_terbit"]
    list_filter, search_fields = ["status"], ["judul", "isi"]
    prepopulated_fields = {"slug": ["judul"]}
    date_hierarchy = "tanggal_terbit"

@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ["nama", "waktu_mulai", "tempat"]
    search_fields, list_filter = ["nama"], ["waktu_mulai"]

@admin.register(Pesan)
class PesanAdmin(admin.ModelAdmin):
    list_display = ["subjek", "nama", "email", "waktu_kirim", "dibaca"]
    list_filter, search_fields = ["dibaca"], ["subjek", "nama"]
    def has_add_permission(self, request): return False
    def has_change_permission(self, request, obj=None): return False

@admin.register(Tautan)
class TautanAdmin(admin.ModelAdmin):
    list_display = ["nama", "url", "urutan"]
