from django.db import models
from django.utils import timezone
from django.utils.text import slugify

def slug_unik(obj, teks):
    dasar = slugify(teks)[:200] or "item"
    slug, n = dasar, 2
    while type(obj).objects.filter(slug=slug).exclude(pk=obj.pk).exists():
        slug, n = f"{dasar}-{n}", n + 1
    return slug

def teks(n=200):
    return models.CharField(max_length=n, blank=True)

class Profil(models.Model):
    JENIS = [(x, x) for x in ("PRM", "AUM pendidikan", "AUM kesehatan", "AUM sosial", "AUM ekonomi", "AUM lainnya")]
    nama = models.CharField(max_length=200)
    nama_singkat = teks(50)
    jenis = models.CharField(max_length=30, choices=JENIS, default="AUM pendidikan")
    organisasi_induk, tagline = teks(), teks()
    tentang, sejarah = models.TextField(blank=True), models.TextField(blank=True)
    visi, misi = models.TextField(blank=True), models.TextField(blank=True, help_text="Satu misi per baris")
    alamat, telepon, jam_layanan = teks(300), teks(30), teks()
    email = models.EmailField(blank=True)
    hero = models.ImageField(upload_to="profil/", blank=True)
    angka1_label, angka1_nilai = teks(50), teks(30)
    angka2_label, angka2_nilai = teks(50), teks(30)
    angka3_label, angka3_nilai = teks(50), teks(30)
    def save(self, *a, **kw):
        self.pk = 1
        super().save(*a, **kw)
    def __str__(self): return self.nama

class Pengurus(models.Model):
    nama, jabatan, periode = teks(), teks(), teks(30)
    foto = models.ImageField(upload_to="pengurus/", blank=True)
    urutan = models.PositiveIntegerField(default=0)
    class Meta: ordering = ["urutan", "id"]
    def __str__(self): return self.nama

class Layanan(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = teks(300)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(upload_to="layanan/", blank=True)
    urutan = models.PositiveIntegerField(default=0)
    class Meta: ordering = ["urutan", "id"]
    def save(self, *a, **kw):
        self.slug = slug_unik(self, self.slug or self.nama)
        super().save(*a, **kw)
    def __str__(self): return self.nama

class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        return self.filter(status="terbit", tanggal_terbit__lte=timezone.now())

class Berita(models.Model):
    judul = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = teks(300)
    isi = models.TextField()
    sampul = models.ImageField(upload_to="berita/", blank=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=10, default="draf", choices=[("draf", "Draf"), ("terbit", "Terbit")])
    objects = BeritaQuerySet.as_manager()
    class Meta: ordering = ["-tanggal_terbit"]
    def save(self, *a, **kw):
        self.slug = slug_unik(self, self.slug or self.judul)
        super().save(*a, **kw)
    def __str__(self): return self.judul

class Agenda(models.Model):
    nama = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = teks()
    keterangan = models.TextField(blank=True)
    def __str__(self): return self.nama

class Pesan(models.Model):
    nama = models.CharField(max_length=100)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField(max_length=3000)
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    dibaca = models.BooleanField(default=False)
    class Meta: ordering = ["-waktu_kirim"]
    def __str__(self): return self.subjek

class Tautan(models.Model):
    nama = models.CharField(max_length=100)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)
    class Meta: ordering = ["urutan", "id"]
    def __str__(self): return self.nama
