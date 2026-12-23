from django.core.management.base import BaseCommand
from web.models import Profil, Tautan

class Command(BaseCommand):
    help = "Isi data awal. Lengkapi hanya dengan data riil yang bersumber."
    def handle(self, *args, **kwargs):
        kosong = "belum tersedia"
        Profil.objects.get_or_create(pk=1, defaults={
            "nama": "SMP Muhammadiyah 2 Masaran", "nama_singkat": "SMP Muh 2 Masaran",
            "tentang": kosong, "sejarah": kosong, "visi": kosong, "misi": kosong, "alamat": kosong})
        Tautan.objects.get_or_create(url="https://muhammadiyah.or.id",
                                     defaults={"nama": "PP Muhammadiyah"})
        self.stdout.write("Data awal dibuat.")
