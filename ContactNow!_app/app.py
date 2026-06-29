from flask import Flask, render_template, request, redirect, url_for, session, jsonify
import openpyxl
from openpyxl.styles import PatternFill as Estilo
import os
import re

# --- Globales
app = Flask(__name__)
app.secret_key = 'contactnow_secret_2026' # Huella de firma para el login/session

# Credenciales fijas para el login
USUARIO_VALIDO = 'admin'
CONTRASENA_VALIDA = '1234'

# Ruta del archivo Excel
EXCEL_PATH = os.path.join(os.path.dirname(__file__), 'contactos.xlsx')

# Categorías disponibles
CATEGORIAS = ['Familia', 'Trabajo', 'Amigos', 'Otro']

# --- Funciones
# Funcion que crea e inicializa el excel para que el flujo del proyecto no de problemas
def init_excel():
    # Crea el archivo Excel con encabezados y datos predeterminados (de prueba)
    if not os.path.exists(EXCEL_PATH): # Evalua si exite el archivo y de no existir lo crea (todo por medio de rutas de sistema, libreria 'os')
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = 'Contactos'
        ws.append(['Nombre', 'Apellido', 'Teléfono', 'Correo', 'Dirección', 'Categoría', 'Favorito'])
        
        # Estilos para el excel (una visualizacion agradable y facil de llevar)
        for i in ["A","B","C","D","E","F","G"]:
            ws.column_dimensions[f"{i}"].width = 25
        
        color_celeste = Estilo(start_color="b4cffa", end_color="b4cffa", fill_type="solid")
        for i in ["A1","B1","C1","D1","E1","F1","G1"]:
            ws[f"{i}"].fill = color_celeste
        
        # 5 contactos de prueba
        contactos_prueba = [
            ['María',   'González', '65415841', 'maria.gonzalez@email.com',      'San José Centro',    'Familia', 'Sí'],
            ['Carlos',  'Rodríguez','55884485', 'carlos.rodriguez@yahoo.com',    'Alajuela Norte',     'Trabajo', 'No'],
            ['Ana',     'Martínez', '18454874', 'ana.martinez@startup.io',       'Heredia Centro',     'Amigos',  'Sí'],
            ['Luis',    'Hernández','35469874', 'luis.hernandez@company.com',    'Cartago Occidental', 'Trabajo', 'No'],
            ['Patricia','López',    '16842468', 'patricia.lopez@design.studio',  'Liberia Guanacaste', 'Amigos',  'Sí'],
        ]
        for fila in contactos_prueba:
            ws.append(fila)

        wb.save(EXCEL_PATH)

# Funcion para leer los contactos existentes para mas adelante usarlo en la interfaz web
def leer_contactos():
    #Lee todos los contactos del Excel y los retorna como lista de diccionarios
    init_excel()
    wb = openpyxl.load_workbook(EXCEL_PATH)
    ws = wb.active
    contactos = []

    for i, fila in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
        # Ignorar filas completamente vacías
        if not fila[0]:
            continue
        contactos.append({
            'fila':      i,
            'nombre':    str(fila[0] or ''),
            'apellido':  str(fila[1] or ''),
            'telefono':  str(fila[2] or ''),
            'correo':    str(fila[3] or ''),
            'direccion': str(fila[4] or ''),
            'categoria': str(fila[5] or 'Otro'),
            'favorito':  str(fila[6] or 'No'),
        })

    return contactos

# Funcion para agregar y guardar un nuevo contacto 
def guardar_contacto(datos):
    #Agrega un nuevo contacto al final del Excel
    wb = openpyxl.load_workbook(EXCEL_PATH)
    ws = wb.active
    ws.append([
        datos['nombre'],
        datos['apellido'],
        datos['telefono'],
        datos['correo'],
        datos['direccion'],
        datos['categoria'],
        datos['favorito'],
    ])
    wb.save(EXCEL_PATH)

# Funcion para reescribir/actualizar la lista de contactos del sistema
def actualizar_contacto(num_fila, datos):
    #Actualiza los datos de un contacto existente por número de fila
    wb = openpyxl.load_workbook(EXCEL_PATH)
    ws = wb.active
    ws.cell(num_fila, 1, datos['nombre'])
    ws.cell(num_fila, 2, datos['apellido'])
    ws.cell(num_fila, 3, datos['telefono'])
    ws.cell(num_fila, 4, datos['correo'])
    ws.cell(num_fila, 5, datos['direccion'])
    ws.cell(num_fila, 6, datos['categoria'])
    ws.cell(num_fila, 7, datos['favorito'])
    wb.save(EXCEL_PATH)

# Funcion para eliminar los datos de un contacto (la fila)
def eliminar_contacto(num_fila):
    #Elimina la fila de un contacto del Excel
    wb = openpyxl.load_workbook(EXCEL_PATH)
    ws = wb.active
    ws.delete_rows(num_fila)
    wb.save(EXCEL_PATH)

# Funcion para validar si los datos son correctos (formato) y si los campos estan completos
def validar_contacto(nombre, telefono, correo):
    #Valida los campos obligatorios.
    #Retorna una lista de errores (vacía si todo está bien)
    errores = []

    if not nombre.strip():
        errores.append('El nombre es obligatorio.')

    if not telefono.strip():
        errores.append('El teléfono es obligatorio.')
    elif not re.fullmatch(r'\d{8}', telefono.strip()):
        errores.append('El teléfono debe tener exactamente 8 dígitos.')

    if not correo.strip():
        errores.append('El correo es obligatorio.')
    elif not re.match(r'^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$', correo.strip()):
        errores.append('El correo no tiene un formato válido (ej: usuario@dominio.com).')

    return errores


# --- Codigo main de ejecucion
# --- Se invocan funcion y codigo necesario
@app.route('/', methods=['GET', 'POST'])
# Funcion de login en caso de tener una sesion en curso o en caso de inicio
def login():
    #Pantalla de inicio de sesión
    # Si ya hay sesión activa, ir directo al principal
    if 'usuario' in session:
        return redirect(url_for('principal'))

    error = None

    if request.method == 'POST':
        usuario   = request.form.get('usuario', '')
        contrasena = request.form.get('contrasena', '')

        if usuario == USUARIO_VALIDO and contrasena == CONTRASENA_VALIDA:
            session['usuario'] = usuario
            return redirect(url_for('principal'))
        else:
            error = 'Usuario o contraseña incorrectos.'

    return render_template('login.html', error=error)

@app.route('/logout')
# Funcion para cerrar y limpiar la sesion cuando el usuario lo desee
def logout():
    #Cierra la sesión del usuario
    session.clear()
    return redirect(url_for('login'))

@app.route('/principal')
# Funcion para verificar que el usuario si tenga permiso para acceder a la pagina principal (de no ser asi, retornar al login)
def principal():
    #Pantalla principal con la tabla de contactos
    if 'usuario' not in session:
        return redirect(url_for('login'))
    return render_template('principal.html')

@app.route('/reporte')
# Funcion para verificar que el usuario si tenga permiso para acceder a la pagina de reportes (de no ser asi, retornar al login)
def reporte():
    #Pantalla de reporte general
    if 'usuario' not in session:
        return redirect(url_for('login'))

    contactos = leer_contactos()
    total     = len(contactos)
    favoritos = sum(1 for c in contactos if c['favorito'] == 'Sí')
    regulares = total - favoritos
    porcentaje_favoritos = round((favoritos / total * 100), 1) if total > 0 else 0

    return render_template('reporte.html',
        total=total,
        favoritos=favoritos,
        regulares=regulares,
        porcentaje_favoritos=porcentaje_favoritos
    )


# --- Rutas de contacto entre las paginas con Json ('APis')('Request')
# --- Se invocan funcion y codigo necesario
@app.route('/api/contactos')
# Funcion para buscar o filtrar contactos al gusto del usuario
def api_contactos():
    #Retorna todos los contactos como JSON. Soporta búsqueda y orden
    if 'usuario' not in session:
        return jsonify({'error': 'No autorizado'}), 401

    contactos = leer_contactos()

    # Filtro por búsqueda
    busqueda = request.args.get('busqueda', '').strip().lower()
    if busqueda:
        contactos = [
            c for c in contactos
            if busqueda in c['nombre'].lower() or busqueda in c['apellido'].lower()
        ]

    # Filtro por tipo (favoritos / regulares)
    filtro = request.args.get('filtro', '')
    if filtro == 'favoritos':
        contactos = [c for c in contactos if c['favorito'] == 'Sí']
    elif filtro == 'regulares':
        contactos = [c for c in contactos if c['favorito'] == 'No']

    # Ordenar alfabéticamente
    if request.args.get('orden') == 'az':
        contactos = sorted(contactos, key=lambda x: x['nombre'].lower())

    return jsonify(contactos)

@app.route('/api/contacto/<int:fila>')
# Funcion para ver detalles de datos de un usuario especifico
def api_contacto(fila):
    #Retorna los datos de un contacto específico por número de fila
    if 'usuario' not in session:
        return jsonify({'error': 'No autorizado'}), 401

    contactos = leer_contactos()
    contacto  = next((c for c in contactos if c['fila'] == fila), None)

    if not contacto:
        return jsonify({'error': 'Contacto no encontrado'}), 404

    return jsonify(contacto)

@app.route('/api/agregar', methods=['POST'])
# Funcion para guardar datos (contactos) desde los inputs (nuevo contacto)
def api_agregar():
    #Recibe los datos de un nuevo contacto y lo guarda en el Excel
    if 'usuario' not in session:
        return jsonify({'error': 'No autorizado'}), 401

    datos = {
        'nombre':    request.form.get('nombre', '').strip(),
        'apellido':  request.form.get('apellido', '').strip(),
        'telefono':  request.form.get('telefono', '').strip(),
        'correo':    request.form.get('correo', '').strip(),
        'direccion': request.form.get('direccion', '').strip(),
        'categoria': request.form.get('categoria', 'Otro'),
        'favorito':  'Sí' if request.form.get('favorito') == 'true' else 'No',
    }

    errores = validar_contacto(datos['nombre'], datos['telefono'], datos['correo'])
    if errores:
        return jsonify({'error': errores}), 400

    guardar_contacto(datos)
    return jsonify({'mensaje': 'Contacto agregado correctamente'})

@app.route('/api/editar/<int:fila>', methods=['POST'])
# Funcion para actualizar datos de un contacto ya creado (en el excel)
def api_editar(fila):
    #Actualiza los datos de un contacto existente
    if 'usuario' not in session:
        return jsonify({'error': 'No autorizado'}), 401

    datos = {
        'nombre':    request.form.get('nombre', '').strip(),
        'apellido':  request.form.get('apellido', '').strip(),
        'telefono':  request.form.get('telefono', '').strip(),
        'correo':    request.form.get('correo', '').strip(),
        'direccion': request.form.get('direccion', '').strip(),
        'categoria': request.form.get('categoria', 'Otro'),
        'favorito':  'Sí' if request.form.get('favorito') == 'true' else 'No',
    }

    errores = validar_contacto(datos['nombre'], datos['telefono'], datos['correo'])
    if errores:
        return jsonify({'error': errores}), 400

    actualizar_contacto(fila, datos)
    return jsonify({'mensaje': 'Contacto actualizado correctamente'})

@app.route('/api/eliminar/<int:fila>', methods=['POST'])
# Funcion para descartar/eliminar datos (contactos) segun lo desee el usuario (excel)
def api_eliminar(fila):
    #Elimina un contacto del Excel
    if 'usuario' not in session:
        return jsonify({'error': 'No autorizado'}), 401

    eliminar_contacto(fila)
    return jsonify({'mensaje': 'Contacto eliminado correctamente'})


# Punto de ejecucion del codigo, arranque del sistema desde python (trabaja con la logica previa)
if __name__ == '__main__':
    init_excel()
    app.run(debug=True)