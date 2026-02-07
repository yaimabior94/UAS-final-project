const validate = (schema) => (req, res, next) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    } catch (e) {
        // Pass Zod error to the next middleware (errorHandler)
        next(e);
    }
};

export default validate;
