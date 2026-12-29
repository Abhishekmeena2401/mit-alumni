/**
 * Validates req.body, req.query, or req.params using a Zod schema.
 * Rejects invalid input and strips unknown fields to prevent injection/mass assignment.
 */
function formatZodIssues(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0]?.message || 'Validation failed.',
        errors: formatZodIssues(result.error),
      });
    }
    req.body = result.data;
    next();
  };
}

export function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0]?.message || 'Invalid query parameters.',
        errors: formatZodIssues(result.error),
      });
    }
    req.query = result.data;
    next();
  };
}

export function validateParams(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0]?.message || 'Invalid URL parameter.',
        errors: formatZodIssues(result.error),
      });
    }
    req.params = result.data;
    next();
  };
}
