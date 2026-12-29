const ApiError = require("../utils/ApiError");

const validateQuery = (schema) => {

    return (req, res, next) => {

        const result = schema.safeParse(req.query);

        if (!result.success) {

            const formattedErrors = result.error.issues.map(
                (issue) => ({
                    field: issue.path.join("."),
                    message: issue.message
                })
            );

            return next(
                new ApiError(
                    400,
                    "Query validation failed",
                    formattedErrors
                )
            );
        }

        req.validatedQuery = result.data;

        next();
    };
};

module.exports = validateQuery;