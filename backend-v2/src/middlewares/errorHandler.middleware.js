const AppException = require("../exceptions/AppException");
const ValidationException = require("../exceptions/ValidationException");
const prismaExceptionHandler = require("../utils/prismaExceptionHandler");

function errorHandler(error, req, res, next) {
    console.error(error);

    if (error.type === "entity.parse.failed") {
        error = new ValidationException("El cuerpo de la solicitud debe ser un objeto JSON válido.", [
            { field: "", message: "Revisa el formato JSON de los datos enviados." }
        ]);
    }

    if (error instanceof AppException) {
        return res.status(error.statusCode).json({
            error: {
                code: error.code,
                message: error.message,
                ...(error.details && {
                    details: error.details
                })
            }
        });
    }

    const prismaError = prismaExceptionHandler(error);

    if (prismaError) {
        return res.status(prismaError.statusCode).json({
            error: {
                code: prismaError.code,
                message: prismaError.message,
                ...(prismaError.details && {
                    details: prismaError.details
                })
            }
        });
    }

    return res.status(500).json({
        error: {
            code: "INTERNAL_ERROR",
            message: "Ha ocurrido un error inesperado en el servidor."
        }
    });
}

module.exports = errorHandler;
