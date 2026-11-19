// Se guarda el resultado durante 15 minutos para no consultar la API en cada página.
const exchangeCacheKey = "paw.exchange-rate.v1";
const exchangeCacheDuration = 15 * 60 * 1000;
let exchangeRateRequest = null;

function readExchangeCache() {
    try {
        const cached = JSON.parse(localStorage.getItem(exchangeCacheKey));
        return cached && Number.isFinite(cached.savedAt) ? cached : null;
    } catch {
        return null; // El navegador puede bloquear localStorage.
    }
}

function saveExchangeCache(data) {
    const cached = { savedAt: Date.now(), data };
    try {
        localStorage.setItem(exchangeCacheKey, JSON.stringify(cached));
    } catch {
        // La pantalla sigue funcionando cuando no se permite guardar datos.
    }
    return cached;
}

function validExchangeRate(data) {
    return data && Number.isFinite(Number(data.dolar?.compra?.valor))
        && Number.isFinite(Number(data.dolar?.venta?.valor))
        && Number.isFinite(Number(data.euro?.colones))
        && Number.isFinite(Number(data.euro?.dolares));
}

async function getExchangeRate(force = false) {
    const cached = readExchangeCache();
    if (!force && cached && Date.now() - cached.savedAt < exchangeCacheDuration && validExchangeRate(cached.data)) {
        return { ...cached, fromCache: true };
    }

    if (exchangeRateRequest) return exchangeRateRequest;
    exchangeRateRequest = (async () => {
        const response = await fetch("/api/exchange-rate", { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error(`Error HTTP ${response.status}`);
        const data = await response.json();
        if (!validExchangeRate(data)) throw new Error("Respuesta del tipo de cambio incompleta");
        return { ...saveExchangeCache(data), fromCache: false };
    })();

    try {
        return await exchangeRateRequest;
    } finally {
        exchangeRateRequest = null;
    }
}

function displayExchangeRate(cached, stale = false) {
    const crc = new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC" });
    const usd = new Intl.NumberFormat("es-CR", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 });
    document.getElementById("rate-usd-buy").textContent = crc.format(cached.data.dolar.compra.valor);
    document.getElementById("rate-usd-sell").textContent = crc.format(cached.data.dolar.venta.valor);
    document.getElementById("rate-eur-crc").textContent = crc.format(cached.data.euro.colones);
    document.getElementById("rate-eur-usd").textContent = usd.format(cached.data.euro.dolares);
    document.getElementById("exchange-values").hidden = false;
    document.getElementById("exchange-status").textContent = stale
        ? "Sin conexión · mostrando último dato guardado"
        : cached.fromCache ? "Datos guardados recientemente" : "Datos consultados";
}

async function loadExchangeRate(force = false) {
    const status = document.getElementById("exchange-status");
    const button = document.getElementById("exchange-refresh");
    if (!status || !button) return;
    button.disabled = true;
    status.textContent = "Consultando valores…";
    try {
        displayExchangeRate(await getExchangeRate(force));
    } catch (error) {
        console.error("Tipo de cambio:", error);
        const cached = readExchangeCache();
        if (cached && validExchangeRate(cached.data)) displayExchangeRate(cached, true);
        else status.textContent = "No se pudo consultar el tipo de cambio. Intenta actualizar.";
    } finally {
        button.disabled = false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadExchangeRate();
    document.getElementById("exchange-refresh")?.addEventListener("click", () => loadExchangeRate(true));
});
