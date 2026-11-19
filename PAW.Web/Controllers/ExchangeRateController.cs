using Microsoft.AspNetCore.Mvc;

namespace PAW.Web.Controllers;

// La acción solo entrega la página. site.js obtiene los datos y gestiona la caché.
public class ExchangeRateController : Controller
{
    public IActionResult Index() => View();
}
