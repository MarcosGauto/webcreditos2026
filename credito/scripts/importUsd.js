import admin from "firebase-admin";



// 📜 Configuración del servicio
const serviceAccount = {
  project_id: "analisisdecredito-497a4",
  client_email: "firebase-adminsdk-fbsvc@analisisdecredito-497a4.iam.gserviceaccount.com",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCOZ0SPSmOFoNeq\n4dVILBUSbhJeFWESXY1BL09MMpEX94Sqkw8Mz3i7VmcYMfBCGteDpNfdL0mcySLW\nhybZ71zDhxCU8YBy7TR84J0aJ2tq5WCQbNo8e54fGowYmbdQMv7Qhrs2pkhkv5AE\nSWpq12EQRQ4G0ncyWlTMslVfceYNRJYzMMHPBxkOPG3+jcIfIsODtBeOFEYAcQ5W\nVDzCCyL28AY5j4A8nF3O7bdk3baOIdhq3DIxdLz4/hbuJnVgGQuqL3cqQ8sM93aF\nWQEy+t1ivhHyX55Kfsblpzz9xMkDj7jXZLjPqccBx4sI5dtbWRzXO2bp9auv6E1s\nMR1G/CEdAgMBAAECggEACVLABZyicu2CqTyzZNAECiqcN74xFo168c1Z5Px7jOTm\n8e8CYX2U4zkHM2mTmBRfT05j1qahrGrrxb1gAQ0/lsqZPpMoLH4UvWdMSdnSWdOO\nNK53xFV4lwM7MGIiAxVvovHrQGr3GueC05EF71xODc1jm3U8mhaZbjRvy/muTOh7\nZDu1Qa4/NCbzITBCBUD+izcppOOZv3xIfScgKre1wXlzv+nAEjeRG1FDhxpQY3+I\n0y38vxdIxctHfK0ib6SYCRkvpcQnL26QplR8qSO1oMpZCJaRBrGRVjsVKiGJgSaP\np+M53/wkVOZu44i6IxMJ+tHlUH46/DnuDTGAX77t8QKBgQDFQsKYOSoDe5RpaS5r\nDqxtRAWDqZND96hKEJ5hZicA0K0/iAD+7gX1Xt7aU9EfwtkN97O8jALuwe5sWV1I\nX8Kg6xquqU4BsFt3xBb+35JDs9lYVy1Ei5CEZaH3Ldn5WDeS3+lJ/gQ+jvnwjgif\nk1TTuIV4rqBtxNKKw+JR7eAocQKBgQC4zrbzwsoxXfbrrkYLmsK/bCnZrjnDCito\nDTt38IUEUl6Q2wXJql8FayiSnWbFQMuwBWsygWvJpWuPjnB6zO+Xd6p+ULv5zaBc\nUCh1d+KvZo2gkQDSwdVsUjQ74WLzMAQ6hhWWRgidX3EImvTCrUMfaKuwucG1/j3x\nILR8fQX5bQKBgArz/QgkzG9rEj+UJo6tPufGSiQYa2PvwXlzWMgBuxKxg50ueReu\nscgBH5Cx7L+9uv2qjmFeyN7nB80eXS6impUC2PVv0zQGzd1llv1J/r4ho2TjWlEf\nCsQ/PHIUKrFMs7FFG5gPMb8jgz9XM6VgseobqdWcpK3TqvknjU6NTdARAoGBAKH9\nJ6ZQ9nQBPh9lWaZwWAX8JE7XBXBtaJDDEH5YR+/610M3iEI1YSbZv+2LpHqACkpW\n5ZiWkslkgvyJSRSKr/RfgwVHdQ1IbSidZmlY1U0Tok686zDRkGZrQ7e9HsO1Me+u\nehuHdaOj9esqECLYRj6wu9WjbSU+HkNOfIWl/OedAoGBAK+TbdZDaZE8mGcba2Sc\nqjnk/YUdGKAuyUdcxO5NDHz14okxCf/kZ/TcIXGI9kDFJlYpO/Maj40kN0uNpyjH\nzcsanQUqhJxdQZx+VgkFqpRc7RLy4yQC5Ei9NcQJmnMDf0+oRdM4xb3/VF/5k7Nn\nEjUBW5UUMOuV4UWnpvjMINKZ\n-----END PRIVATE KEY-----\n",
};

// 🚀 Inicializar Firebase
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();
const XLSX = (await import("xlsx")).default;
const filePath = "C:/Users/Usuario/Desktop/historialusd.xlsx";

function excelDateToJSDate(serial) {
  // Convierte el número de fecha de Excel a un objeto Date
  const utc_days = Math.floor(serial - 25569);
  const utc_value = utc_days * 86400;
  const date_info = new Date(utc_value * 1000);

  const fractional_day = serial - Math.floor(serial) + 0.0000001;
  let total_seconds = Math.floor(86400 * fractional_day);

  // 🔧 Redondeamos todo correctamente a enteros
  const seconds = Math.floor(total_seconds % 60);
  total_seconds -= seconds;
  const hours = Math.floor(total_seconds / 3600);
  const minutes = Math.floor((total_seconds % 3600) / 60);

  date_info.setHours(hours);
  date_info.setMinutes(minutes);
  date_info.setSeconds(seconds);

  return date_info;
}


try {
  const workbook = XLSX.readFile(filePath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const filas = XLSX.utils.sheet_to_json(sheet);

  console.log(`✅ Archivo leído: ${filePath}`);
  console.log(`📊 Total de filas: ${filas.length}`);
  console.log("🟢 Ejemplo de fila:", filas[0]);

  const collectionRef = db.collection("historialUsd");

  for (const fila of filas) {
    const { fecha, hora, preciodolar } = fila;
    if (!fecha || !preciodolar) continue;

    // 🧮 Convertir las fechas numéricas de Excel
    const fechaReal = excelDateToJSDate(fecha + (hora || 0));
    const dia = String(fechaReal.getDate()).padStart(2, "0");
    const mes = String(fechaReal.getMonth() + 1).padStart(2, "0");
    const año = fechaReal.getFullYear();
    const horas = String(fechaReal.getHours()).padStart(2, "0");
    const minutos = String(fechaReal.getMinutes()).padStart(2, "0");
    const segundos = String(fechaReal.getSeconds()).padStart(2, "0");

    const fechaFormateada = `${dia}-${mes}-${año}`;
    const horario = `${horas}:${minutos}:${segundos}`;
    const precioNumerico = parseFloat(String(preciodolar).replace(",", "."));

    await collectionRef.add({
      fecha: fechaFormateada,
      horario,
      precioDolar: precioNumerico,
      timestamp: fechaReal,
      creado: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`✅ Subido: ${fechaFormateada} ${horario} → ${precioNumerico}`);
  }

  console.log("🚀 Carga completa en Firestore.");
} catch (error) {
  console.error("❌ Error al subir datos:", error.message);
}