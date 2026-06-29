# ContactNow! - Gestión de Contactos
**Proyecto Programación Web II Etapa - I Semestre 2026**  
Desarrollado por **PowerCode**

---

## Descripción
Aplicación web desarrollada con Python y Flask que permite gestionar una lista de contactos almacenada en un archivo Excel como base de datos.

---

## Requisitos previos
- Python 3.12 o superior
- pip (incluido con Python)

---

## Librerías a instalar
Abrir una terminal en la carpeta del proyecto y ejecutar:

```bash
pip install flask openpyxl
```

---

## Estructura del proyecto

```
ContactNow!_app/
  app.py                   → Archivo principal (backend en Flask)
  contactos.xlsx           → Base de datos en Excel
  README.md                → Este archivo
  templates/
    login.html             → Pantalla de inicio de sesión
    principal.html         → Pantalla principal con contactos
    reporte.html           → Pantalla de reporte general
  static/
    css/
      style.css            → Estilos de la aplicación
    js/
      main.js              → Lógica JavaScript
    img/
      logo.png             → Logo de la empresa
```

---

## ¿Cómo ejecuto el programa?

1. Abrir una terminal (VS Code) o PowerShell en la carpeta del proyecto

2. Instalar las dependencias:
```bash
pip install flask openpyxl
```

3. Correr la aplicación:
```bash
python app.py
```

4. Abrir el navegador y entrar a:
```
http://127.0.0.1:5000
```

---

## Credenciales de acceso

| Campo | Valor |
|-------|-------|
| Usuario | `admin` |
| Contraseña | `1234` |

---

## Funcionalidades

- Inicio de sesión con validación de credenciales
- Ver todos los contactos en una tabla
- Buscar contactos por nombre en tiempo real
- Ordenar contactos alfabéticamente (A-Z)
- Filtrar por favoritos o regulares
- Agregar nuevos contactos con validación de datos
- Editar contactos existentes con confirmación
- Eliminar contactos con confirmación
- Ver detalle completo de cada contacto
- Campo de categoría (Familia, Trabajo, Amigos, Otro)
- Marcar contactos como favoritos
- Reporte general con gráficos estadísticos

---

## Validaciones implementadas

- El nombre no puede estar vacío
- El teléfono debe tener exactamente 8 dígitos
- El correo debe tener formato válido `(usuario@dominio.com)`
- Confirmación antes de editar o eliminar un contacto

---

## ¿Cómo detengo la aplicación?

Presionar `Ctrl + C` en la terminal donde corre el proyecto.

---

## Contacto

Documentación oficial de **ContactNow!** desarrollado por **PowerCode**  
Especializado para **Fraiche Costa Rica**

rb.diaz.vivas@gmail.com  
+506 6440 5362

*Alimentado por el departamento de Desarrollo Informático de PowerCode*
