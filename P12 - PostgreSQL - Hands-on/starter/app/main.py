from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .database import get_db
from .models import Item, Kategori, Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None

class MatkulOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    kode: str
    nama: str
    sks: int

from typing import Literal
from pydantic import field_validator

class ItemIn(BaseModel):
    kategori_id: int = Field(gt=0)
    nama: str = Field(min_length=1, max_length=150)
    nama_latin: str = Field(min_length=1, max_length=150)
    siram_kali_per_minggu: int = Field(ge=1)
    kebutuhan_cahaya: Literal["Rendah", "Sedang", "Tinggi"]

    @field_validator("nama", "nama_latin")
    @classmethod
    def tidak_kosong(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Kolom tidak boleh kosong")
        return value

class ItemOut(ItemIn):
    model_config = ConfigDict(from_attributes=True)

    id: int

class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nama: str

@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(db: Session = Depends(get_db)):
    return db.scalars(select(Matkul).order_by(Matkul.nama)).all()

@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(matkul: MatkulIn, db: Session = Depends(get_db)):
    if db.scalar(select(Matkul.id).where(Matkul.kode == matkul.kode)):
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    data_baru = Matkul(**matkul.model_dump())
    db.add(data_baru)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    db.refresh(data_baru)
    return data_baru

@app.get("/item", response_model=list[ItemOut])
def daftar_item(db: Session = Depends(get_db)):
    return db.scalars(select(Item).order_by(Item.nama)).all()

@app.get("/item/{item_id}", response_model=ItemOut)
def detail_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(404, "Item tidak ditemukan")
    return item

@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: Session = Depends(get_db)):
    return db.scalars(select(Kategori).order_by(Kategori.nama)).all()

@app.post("/item", response_model=ItemOut, status_code=201)
def tambah_item(data: ItemIn, db: Session = Depends(get_db)):
    if not db.get(Kategori, data.kategori_id):
        raise HTTPException(404, "Kategori tidak ditemukan")
    if db.scalar(select(Item.id).where(Item.nama_latin == data.nama_latin)):
        raise HTTPException(409, "Nama latin sudah digunakan")

    item = Item(**data.model_dump())
    db.add(item)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Data item duplikat atau tidak valid")
    db.refresh(item)
    return item

@app.put("/item/{item_id}", response_model=ItemOut)
def ubah_item(item_id: int, data: ItemIn, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(404, "Item tidak ditemukan")
    if not db.get(Kategori, data.kategori_id):
        raise HTTPException(404, "Kategori tidak ditemukan")
    if db.scalar(select(Item.id).where(
        Item.nama_latin == data.nama_latin, Item.id != item_id
    )):
        raise HTTPException(409, "Nama latin sudah digunakan")

    for key, value in data.model_dump().items():
        setattr(item, key, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Data item duplikat atau tidak valid")
    db.refresh(item)
    return item

@app.delete("/item/{item_id}", status_code=204)
def hapus_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(404, "Item tidak ditemukan")
    db.delete(item)
    db.commit()
    return Response(status_code=204)