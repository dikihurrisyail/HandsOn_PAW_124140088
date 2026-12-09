import os
from typing import Literal
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()
MODE = os.environ.get("LLM_MODE", "tiruan")
app = FastAPI(title="API Ringkas")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["*"], allow_headers=["*"])

class TeksIn(BaseModel):
    teks: str = Field(min_length=50, max_length=4800)

class Ringkasan(BaseModel):
    poin: list[str] = Field(min_length=1, max_length=3)
    kategori: Literal["Akademik", "Kemahasiswaan", "Administrasi", "Acara", "Lainnya"]


@app.post("/ringkas", response_model=Ringkasan)
async def ringkas(masukan: TeksIn):
    return Ringkasan(
        poin=["Contoh ringkasan pengumuman.", "Mode tiruan aktif."],
        kategori="Lainnya",
    )
