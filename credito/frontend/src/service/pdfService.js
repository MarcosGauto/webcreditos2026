// services/pdfService.js
import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    getDocs
} from "firebase/firestore";

import {
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from "firebase/storage";

import { db, storage } from "@/service/firebase";

// SUBIR PDF
export const uploadPdfToFirebase = async (cuit, file) => {
    const storageRef = ref(storage, `pdfs/${cuit}/${file.name}`);

    // subir archivo
    await uploadBytes(storageRef, file);

    // obtener URL pública
    const url = await getDownloadURL(storageRef);

    // guardar en Firestore
    const pdfDoc = await addDoc(
        collection(db, `declarations/${cuit}/pdfs`),
        {
            name: file.name,
            url,
            createdAt: new Date(),
        }
    );

    return { id: pdfDoc.id, name: file.name, url };
};

// LEER EXISTENTES
export const getPdfsForCuit = async (cuit) => {
    const snapshot = await getDocs(
        collection(db, `declarations/${cuit}/pdfs`)
    );

    return snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
    }));
};

// ELIMINAR PDF
export const deletePdfFromFirebase = async (cuit, pdf) => {
    const storageRef = ref(storage, `pdfs/${cuit}/${pdf.name}`);

    // borrar storage
    await deleteObject(storageRef).catch(() => { });

    // borrar firestore
    await deleteDoc(
        doc(db, `declarations/${cuit}/pdfs/${pdf.id}`)
    );

    return true;
};
