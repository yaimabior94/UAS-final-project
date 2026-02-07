const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;
    let errors = null;

    // Handle Zod Validation Errors
    if (err.name === 'ZodError' || (err.errors && Array.isArray(err.errors))) {
        statusCode = 400;
        message = "Validation Failed";
        errors = err.errors.map(e => ({
            path: e.path.join('.'),
            message: e.message
        }));
    }

    // Premium Logging for Developers
    if (process.env.NODE_ENV !== "production") {
        console.log(`\x1b[31m[ERROR] ${new Date().toISOString()}:\x1b[0m ${message}`);
        if (errors) console.table(errors);
        else console.error(err.stack);
    }

    res.status(statusCode).json({
        success: false,
        status: statusCode,
        message,
        errors,
        timestamp: new Date().toISOString(),
        stack: process.env.NODE_ENV === "production" ? null : err.stack,
    });
};

export { notFound, errorHandler };
