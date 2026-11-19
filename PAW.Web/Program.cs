using APW.Architecture;
using PAW.Web.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();
builder.Services.AddScoped<IRestProvider, RestProvider>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddHttpClient("Hacienda", client =>
{
    client.BaseAddress = new Uri("https://api.hacienda.go.cr/");
    client.Timeout = TimeSpan.FromSeconds(10);
    client.DefaultRequestHeaders.Accept.ParseAdd("application/json");
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();

// Same-origin endpoint so the browser can call Hacienda without a CORS dependency.
// The page fetches this endpoint from site.js; MVC controllers do not load the rate.
app.MapGet("/api/exchange-rate", async (IHttpClientFactory factory, HttpContext context,
    ILogger<Program> logger) =>
{
    context.Response.Headers.CacheControl = "no-store";
    try
    {
        var response = await factory.CreateClient("Hacienda")
            .GetAsync("indicadores/tc", context.RequestAborted);
        if (!response.IsSuccessStatusCode)
            return Results.Problem("No se pudo consultar el tipo de cambio.", statusCode: 502);

        var rate = await response.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>(
            cancellationToken: context.RequestAborted);
        return Results.Json(rate);
    }
    catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or System.Text.Json.JsonException)
    {
        logger.LogWarning(ex, "La consulta del tipo de cambio falló");
        return Results.Problem("El tipo de cambio no está disponible.", statusCode: 502);
    }
});

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();
