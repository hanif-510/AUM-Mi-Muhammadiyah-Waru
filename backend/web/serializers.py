from rest_framework import serializers
from .models import *

def buat(m, f="__all__", ro=()):
    meta = type("Meta", (), {"model": m, "fields": f, "read_only_fields": ro})
    return type(f"{m.__name__}Serializer", (serializers.ModelSerializer,), {"Meta": meta})

ProfilSerializer = buat(Profil)
PengurusSerializer = buat(Pengurus)
LayananSerializer = buat(Layanan)
BeritaSerializer = buat(Berita, ro=["slug"])
AgendaSerializer = buat(Agenda)
TautanSerializer = buat(Tautan)

class PesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = "__all__"
        read_only_fields = ["dibaca"]
    def validate_pesan(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError("Pesan minimal 20 karakter.")
        return value
