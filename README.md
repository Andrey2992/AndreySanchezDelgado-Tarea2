# PAW – Tarea 2

Aplicación web desarrollada con ASP.NET Core MVC para consultar el tipo de cambio del dólar y el euro en Costa Rica, ahi se conservó el módulo de productos

La página de tipo de cambio obtiene los datos desde `site.js`, luego el navegador consulta un endpoint de la aplicación que se comunica con la API del Ministerio de Hacienda, el controller solo muestra la vista, asi mismo para evitar consultas repetidas, JavaScript guarda los valores durante 15 minutos en `localStorage`. La página permite actualizar los datos manualmente y muestra el último valor guardado si falla la consulta.

Asi mismo, profe ahi le agregue una interfaz un poco arreglada para que no quedara vacio 
