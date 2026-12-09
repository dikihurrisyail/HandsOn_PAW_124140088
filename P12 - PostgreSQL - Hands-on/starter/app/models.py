from sqlalchemy import BigInteger, CheckConstraint, ForeignKey, Identity, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from .database import Base
class Matkul(Base):
    __tablename__ = "matkul"
    __table_args__ = (CheckConstraint("sks BETWEEN 1 AND 6"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    kode: Mapped[str] = mapped_column(String(12), unique=True, nullable=False)
    nama: Mapped[str] = mapped_column(Text, nullable=False)
    sks: Mapped[int] = mapped_column(Integer, nullable=False)
    deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)

class Kategori(Base):
    __tablename__ = "kategori"
    __table_args__ = (CheckConstraint("btrim(nama) <> ''"),)

    id: Mapped[int] = mapped_column(BigInteger, Identity(always=True), primary_key=True)
    nama: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)

class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("btrim(nama) <> ''"),
        CheckConstraint("btrim(nama_latin) <> ''"),
        CheckConstraint("siram_kali_per_minggu > 0"),
        CheckConstraint("kebutuhan_cahaya IN ('Rendah', 'Sedang', 'Tinggi')"),
    )

    id: Mapped[int] = mapped_column(BigInteger, Identity(always=True), primary_key=True)
    kategori_id: Mapped[int] = mapped_column(
        BigInteger, ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False
    )
    nama: Mapped[str] = mapped_column(String(150), nullable=False)
    nama_latin: Mapped[str] = mapped_column(String(150), unique=True, nullable=False)
    siram_kali_per_minggu: Mapped[int] = mapped_column(Integer, nullable=False)
    kebutuhan_cahaya: Mapped[str] = mapped_column(String(20), nullable=False)