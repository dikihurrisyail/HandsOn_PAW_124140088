from sqlalchemy import select

from app.database import Session, engine
from app.models import Matkul

kode = "IF25-31023"

with Session(engine) as db:
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if matkul is None:
        db.add(Matkul(kode=kode, nama="Manajemen Proyek Teknologi Informasi", sks=3))
        db.commit()
        print(f"Mata kuliah {kode} ditambahkan dan disimpan.")
    else:
        print(f"Mata kuliah {kode} sudah ada di database.")
