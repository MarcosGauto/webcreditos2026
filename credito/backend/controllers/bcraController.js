const axios = require("axios");

exports.getBcraByCuit = async (req, res) => {
    try {
        const { cuit } = req.params;

        // URL de ejemplo que vos usás en el ZIP
        const url = `https://api.bcra.gob.ar/datos/${cuit}`;

        const response = await axios.get(url);

        res.json({
            ok: true,
            data: response.data
        });

    } catch (error) {
        console.error("Error BCRA:", error.message);
        res.status(500).json({
            ok: false,
            error: "No se pudo obtener la información del BCRA"
        });
    }
};
