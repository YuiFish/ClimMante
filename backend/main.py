from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import requests
from datetime import datetime

# Inicializa FastAPI
app = FastAPI()

# Configura CORS (¡esta línea debe estar DESPUÉS de crear 'app'!)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite todos los orígenes (ajusta en producción)
    allow_methods=["*"],
    allow_headers=["*"],
)

# Coordenadas
LATITUD = 22.743
LONGITUD = -98.9739

@app.get("/api/historical/max_year")
async def get_max_year():
    try:
        # Consulta a Open-Meteo para obtener el año máximo disponible
        current_year = datetime.now().year
        test_url = f"https://archive-api.open-meteo.com/v1/archive?latitude={LATITUD}&longitude={LONGITUD}&start_date={current_year}-01-01&end_date={current_year}-12-31"
        response = requests.get(test_url, timeout=5)
        
        return {
            "max_year": current_year if response.status_code == 200 else current_year - 1
        }
    except:
        return {"max_year": datetime.now().year - 1}  # Fallback conservador

@app.get("/api/historical")
async def get_historical_weather(
    start_year: int = Query(2010, description="Año inicial (ej: 1950)"), 
    end_year: int = Query(2020, description="Año final (ej: 2020)")
):
    try:
        url = f"https://archive-api.open-meteo.com/v1/archive?latitude={LATITUD}&longitude={LONGITUD}&start_date={start_year}-01-01&end_date={end_year}-12-31&daily=temperature_2m_mean,precipitation_sum&timezone=auto"
        response = requests.get(url)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Error al consultar Open-Meteo: {str(e)}")