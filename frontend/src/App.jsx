import React, { useEffect, useState } from "react";
import "./App.css";  
import { Line } from "react-chartjs-2";
import { Chart, registerables } from "chart.js";
Chart.register(...registerables);
import axios from "axios";


function App() {
    const [startYear, setStartYear] = useState(2010);
    const [endYear, setEndYear] = useState(2020);
    const [climateData, setClimateData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setClimateData(null);

        try {
            const response = await axios.get("http://localhost:8000/api/historical", {
                params: {  // Esto envía los parámetros como ?start_year=2010&end_year=2020
                    start_year: startYear,
                    end_year: endYear
                }
            });
            setClimateData(response.data.daily);
        } catch (error) {
            setError(`❌ Error: ${error.response?.data?.detail || error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    // Configuración del gráfico (solo si hay datos)
    const chartData = climateData ? {
        labels: climateData.time?.map(date => date.split("-")[0]) || [],
        datasets: [
            {
                label: "Temperatura Media (°C)",
                data: climateData.temperature_2m_mean || [],
                borderColor: "#ff6384",
                backgroundColor: "rgba(255, 99, 132, 0.2)",
                yAxisID: 'y',
            },
            {
                label: "Precipitación Anual (mm)",
                data: climateData.precipitation_sum || [],
                borderColor: "#36a2eb",
                backgroundColor: "rgba(54, 162, 235, 0.2)",
                yAxisID: 'y1',
            },
        ]
    } : null;

    const [maxYear, setMaxYear] = useState(new Date().getFullYear());  // Año actual por defecto

    // Obtener el año máximo del backend al cargar el componente
    useEffect(() => {
        axios.get("http://localhost:8000/api/historical/max_year")
            .then(response => setMaxYear(response.data.max_year))
            .catch(() => setMaxYear(new Date().getFullYear()));  // Fallback al año actual
    }, []);

    return (
        <div className="container">
            <h1>Visualizador de clima histórico El Mante</h1>

            {/* Formulario */}
            <form onSubmit={handleSubmit} style={{ margin: "20px 0", textAlign: "center" }}>
                <input 
                    type="number" 
                    min="1940" 
                    max={maxYear-1} 
                    value={startYear}
                    onChange={(e) => setStartYear(parseInt(e.target.value))}
                    style={{ padding: "8px", marginRight: "10px" }}
                /> 
                <input 
                    type="number"
                    min={startYear}
                    max={maxYear}
                    value={endYear}
                    onChange={(e) => setEndYear(Math.min(parseInt(e.target.value), maxYear))}
                    style={{ padding: "8px", marginRight: "10px" }}
                />
                <button 
                    type="submit" 
                    disabled={isLoading}
                    style={{ 
                        padding: "8px 16px",
                        background: isLoading ? "#ccc" : "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer"
                    }}
                >
                    {isLoading ? "Cargando..." : "Visualizar Datos"}
                </button>
            </form>

            {/* Mensaje de error */}
            {error && (
                <div style={{ 
                    backgroundColor: "#ffebee",
                    color: "#d32f2f",
                    padding: "10px",
                    borderRadius: "4px",
                    marginBottom: "20px",
                    textAlign: "center"
                }}>
                    {error}
                </div>
            )}

            {/* Gráfico (solo si hay datos) */}
            {climateData && (
                <div style={{ height: "400px" }}>
                    <Line 
                        data={chartData}
                        options={{
                            responsive: true,
                            scales: {
                                y: {
                                    title: { display: true, text: 'Temperatura (°C)' }
                                },
                                y1: {
                                    position: 'right',
                                    title: { display: true, text: 'Precipitación (mm)' },
                                    grid: { drawOnChartArea: false }
                                }
                            }
                        }}
                    />
                </div>
            )}
        </div>
    );
}

export default App;