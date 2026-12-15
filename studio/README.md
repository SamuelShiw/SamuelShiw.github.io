# JMael 5.0

La raíz presenta el estudio. El portafolio personal en /portafolio.html conserva las dependencias de v3 y la secuencia original de la laptop. Las dos páginas comparten los archivos multimedia de v3/media y las capturas de assets/casos.

La agenda de Áurea es una simulación local, sin almacenamiento ni llamadas externas. El botón de WhatsApp abre una conversación y deja al visitante decidir si envía el texto.

## Monograma

Desde una carpeta temporal que contenga studio/logo.js, ejecuta

    npm install --no-save three@0.180.0 esbuild@0.28.2
    npx esbuild studio/logo.js --bundle --format=esm --minify --outfile=studio/logo.min.js

Solo se publica el contenido de studio. El archivo de producción incluye Three.js. La cuadrícula reproduce las veinte piezas del modelo Módulo 4.1. El sitio conserva la imagen estática con ahorro de datos, movimiento reducido o sin WebGL2.
