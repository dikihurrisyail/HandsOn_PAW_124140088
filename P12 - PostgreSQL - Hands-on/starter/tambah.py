from sqlalchemy import select

from app.database import Session, engine
from app.models import Matkul

with Session(engine) as db:
    matkul = db.scalar(select(Matkul).where(Matkul.kode == "IF25-31023"))
    if matkul is None:
        db.add(Matkul(kode="IF25-31023", nama="Manajemen Proyek Teknologi Informasi", sks=3))
        db.commit()

    print("Mata kuliah tersimpan")