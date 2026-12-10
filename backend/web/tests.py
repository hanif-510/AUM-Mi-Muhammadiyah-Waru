from datetime import timedelta
from django.contrib.auth.models import User
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APITestCase
from .models import Berita, Pesan, Profil

class ApiTest(APITestCase):
    def setUp(self):
        cache.clear()
        Profil.objects.create(nama="Uji")
        self.data = {"nama": "A", "email": "a@b.com", "subjek": "Halo", "pesan": "x" * 25}

    def test_publik_200(self):
        for u in ("profil", "pengurus", "layanan", "berita", "agenda", "tautan"):
            self.assertEqual(self.client.get(f"/api/{u}/").status_code, 200, u)

    def test_draf_dan_masa_depan_tersembunyi(self):
        a = Berita.objects.create(judul="Sama", isi="x")
        b = Berita.objects.create(judul="Sama", isi="x", status="terbit",
                                  tanggal_terbit=timezone.now() + timedelta(days=1))
        self.assertNotEqual(a.slug, b.slug)
        self.assertEqual(self.client.get("/api/berita/").data["count"], 0)
        for x in (a, b):
            self.assertEqual(self.client.get(f"/api/berita/{x.slug}/").status_code, 404)

    def test_pesan_valid(self):
        self.assertEqual(self.client.post("/api/pesan/", self.data).status_code, 201)
        self.assertEqual(Pesan.objects.count(), 1)

    def test_pesan_tidak_valid(self):
        r = self.client.post("/api/pesan/", {**self.data, "pesan": "pendek"})
        self.assertEqual(r.status_code, 400)
        self.assertIn("pesan", r.data)

    def test_kelola_tanpa_token(self):
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 401)

    def test_staf_dan_non_staf(self):
        for nama, staf, kode in (("staf", True, 201), ("biasa", False, 403)):
            self.client.force_authenticate(User.objects.create_user(nama, is_staff=staf))
            r = self.client.post("/api/kelola/berita/", {"judul": "Baru", "isi": "Isi"})
            self.assertEqual(r.status_code, kode)
